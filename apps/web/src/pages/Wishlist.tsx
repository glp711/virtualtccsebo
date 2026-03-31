import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

export default function Wishlist() {
  const { user, token } = useAuth();
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');

  useEffect(() => {
    if (token) {
      api.getWishlist(token)
        .then(({ wishlist }) => setWishlist(wishlist))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [token]);

  if (!user) return <Navigate to="/login" />;

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !title.trim()) return;
    try {
      const { matchesFound } = await api.addToWishlist(token, { title: title.trim(), author: author.trim() || undefined });
      const { wishlist: updated } = await api.getWishlist(token);
      setWishlist(updated);
      setTitle('');
      setAuthor('');
      if (matchesFound > 0) {
        alert(`🎉 Boa notícia! Encontramos ${matchesFound} livro(s) correspondente(s) em sebos cadastrados!`);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleRemove = async (id: string) => {
    if (!token) return;
    await api.removeFromWishlist(token, id);
    setWishlist(wishlist.filter(w => w.id !== id));
  };

  return (
    <div className="wishlist-page">
      <h1>📋 Minha Lista de Desejos</h1>
      <p className="page-subtitle">Salve livros que você procura. Avisamos quando encontrarmos em algum sebo!</p>

      <form className="wishlist-form" onSubmit={handleAdd}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título do livro"
          required
        />
        <input
          type="text"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Autor (opcional)"
        />
        <button type="submit" className="btn btn-primary">Adicionar</button>
      </form>

      {loading ? (
        <div className="loading-spinner">Carregando...</div>
      ) : wishlist.length === 0 ? (
        <div className="empty-state">
          <p>Sua lista está vazia. Adicione livros que você procura!</p>
        </div>
      ) : (
        <div className="wishlist-list">
          {wishlist.map((item) => (
            <div key={item.id} className="wishlist-item">
              <div className="wishlist-item-info">
                <h3>{item.title}</h3>
                {item.author && <p className="wishlist-author">{item.author}</p>}
                {item.matches.length > 0 && (
                  <div className="wishlist-matches">
                    <span className="match-badge">🎉 Encontrado em {item.matches.length} sebo(s)!</span>
                    <div className="match-list">
                      {item.matches.map((match: any) => (
                        <Link key={match.id} to={`/loja/${match.book.store.slug}`} className="match-link">
                          {match.book.store.name} ({match.book.store.city}) — R$ {match.book.price?.toFixed(2)}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <button onClick={() => handleRemove(item.id)} className="btn btn-ghost btn-sm">✕</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
