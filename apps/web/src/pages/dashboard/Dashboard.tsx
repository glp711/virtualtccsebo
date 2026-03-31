import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

const CONDITIONS: Record<string, string> = {
  NEW: 'Novo', LIKE_NEW: 'Seminovo', GOOD: 'Bom', FAIR: 'Aceitável', POOR: 'Desgastado',
};

export default function Dashboard() {
  const { user, token } = useAuth();
  const [store, setStore] = useState<any>(null);
  const [books, setBooks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'store' | 'books'>('store');

  // Store form
  const [storeForm, setStoreForm] = useState({
    name: '', description: '', address: '', city: '', state: '', zipCode: '', phone: '', openingHours: '',
  });

  // Book form
  const [bookForm, setBookForm] = useState({
    title: '', author: '', isbn: '', condition: 'GOOD', price: '', quantity: '1',
  });
  const [editingBook, setEditingBook] = useState<string | null>(null);
  const [showBookForm, setShowBookForm] = useState(false);

  useEffect(() => {
    if (!token || !user) return;
    api.me(token).then(({ user: userData }) => {
      if (userData.store) {
        setStore(userData.store);
        setStoreForm({
          name: userData.store.name || '', description: '', address: '', city: '', state: '',
          zipCode: '', phone: '', openingHours: '',
        });
        return api.listBooks(userData.store.id);
      }
      return null;
    }).then((data) => {
      if (data) setBooks(data.books);
    }).catch(console.error).finally(() => setLoading(false));
  }, [token, user]);

  if (!user || user.role !== 'STORE_OWNER') return <Navigate to="/" />;

  const handleStoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    try {
      if (store) {
        const { store: updated } = await api.updateStore(token, store.id, storeForm);
        setStore(updated);
        alert('Loja atualizada!');
      } else {
        const { store: created } = await api.createStore(token, storeForm);
        setStore(created);
        alert('Loja criada! Aguardando aprovação do administrador.');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !store) return;
    const data = {
      ...bookForm,
      price: parseFloat(bookForm.price),
      quantity: parseInt(bookForm.quantity),
    };
    try {
      if (editingBook) {
        await api.updateBook(token, editingBook, data);
      } else {
        await api.createBook(token, store.id, data);
      }
      const { books: updated } = await api.listBooks(store.id);
      setBooks(updated);
      setBookForm({ title: '', author: '', isbn: '', condition: 'GOOD', price: '', quantity: '1' });
      setEditingBook(null);
      setShowBookForm(false);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDeleteBook = async (id: string) => {
    if (!token || !confirm('Remover este livro?')) return;
    await api.deleteBook(token, id);
    setBooks(books.filter(b => b.id !== id));
  };

  const startEdit = (book: any) => {
    setBookForm({
      title: book.title, author: book.author, isbn: book.isbn || '',
      condition: book.condition, price: book.price.toString(), quantity: book.quantity.toString(),
    });
    setEditingBook(book.id);
    setShowBookForm(true);
  };

  if (loading) return <div className="loading-spinner">Carregando...</div>;

  return (
    <div className="dashboard">
      <h1>🏪 Painel do Lojista</h1>

      <div className="dashboard-tabs">
        <button className={`tab ${tab === 'store' ? 'active' : ''}`} onClick={() => setTab('store')}>
          Minha Loja
        </button>
        <button className={`tab ${tab === 'books' ? 'active' : ''}`} onClick={() => setTab('books')} disabled={!store}>
          Estoque ({books.length})
        </button>
      </div>

      {tab === 'store' && (
        <form className="dashboard-form" onSubmit={handleStoreSubmit}>
          {store && !store.approved && (
            <div className="alert alert-warning">⏳ Sua loja está pendente de aprovação pelo administrador.</div>
          )}
          <div className="form-row">
            <div className="form-group"><label>Nome do Sebo</label><input value={storeForm.name} onChange={(e) => setStoreForm({...storeForm, name: e.target.value})} required /></div>
            <div className="form-group"><label>Telefone</label><input value={storeForm.phone} onChange={(e) => setStoreForm({...storeForm, phone: e.target.value})} required /></div>
          </div>
          <div className="form-group"><label>Descrição</label><textarea value={storeForm.description} onChange={(e) => setStoreForm({...storeForm, description: e.target.value})} /></div>
          <div className="form-group"><label>Endereço</label><input value={storeForm.address} onChange={(e) => setStoreForm({...storeForm, address: e.target.value})} required /></div>
          <div className="form-row">
            <div className="form-group"><label>Cidade</label><input value={storeForm.city} onChange={(e) => setStoreForm({...storeForm, city: e.target.value})} required /></div>
            <div className="form-group"><label>Estado</label><input value={storeForm.state} onChange={(e) => setStoreForm({...storeForm, state: e.target.value})} maxLength={2} required /></div>
            <div className="form-group"><label>CEP</label><input value={storeForm.zipCode} onChange={(e) => setStoreForm({...storeForm, zipCode: e.target.value})} required /></div>
          </div>
          <div className="form-group"><label>Horário de Funcionamento</label><input value={storeForm.openingHours} onChange={(e) => setStoreForm({...storeForm, openingHours: e.target.value})} placeholder="Ex: Seg-Sex 9h-18h" /></div>
          <button type="submit" className="btn btn-primary">{store ? 'Salvar Alterações' : 'Criar Loja'}</button>
        </form>
      )}

      {tab === 'books' && store && (
        <div className="books-manager">
          <div className="books-header">
            <button className="btn btn-primary" onClick={() => { setShowBookForm(!showBookForm); setEditingBook(null); setBookForm({ title: '', author: '', isbn: '', condition: 'GOOD', price: '', quantity: '1' }); }}>
              {showBookForm ? 'Cancelar' : '+ Adicionar Livro'}
            </button>
          </div>

          {showBookForm && (
            <form className="dashboard-form book-form" onSubmit={handleBookSubmit}>
              <h3>{editingBook ? 'Editar Livro' : 'Novo Livro'}</h3>
              <div className="form-row">
                <div className="form-group"><label>Título</label><input value={bookForm.title} onChange={(e) => setBookForm({...bookForm, title: e.target.value})} required /></div>
                <div className="form-group"><label>Autor</label><input value={bookForm.author} onChange={(e) => setBookForm({...bookForm, author: e.target.value})} required /></div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>ISBN</label><input value={bookForm.isbn} onChange={(e) => setBookForm({...bookForm, isbn: e.target.value})} /></div>
                <div className="form-group"><label>Condição</label>
                  <select value={bookForm.condition} onChange={(e) => setBookForm({...bookForm, condition: e.target.value})}>
                    {Object.entries(CONDITIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group"><label>Preço (R$)</label><input type="number" step="0.01" min="0" value={bookForm.price} onChange={(e) => setBookForm({...bookForm, price: e.target.value})} required /></div>
                <div className="form-group"><label>Quantidade</label><input type="number" min="0" value={bookForm.quantity} onChange={(e) => setBookForm({...bookForm, quantity: e.target.value})} required /></div>
              </div>
              <button type="submit" className="btn btn-primary">{editingBook ? 'Salvar' : 'Cadastrar'}</button>
            </form>
          )}

          <div className="books-table-wrapper">
            <table className="books-table">
              <thead>
                <tr><th>Título</th><th>Autor</th><th>Condição</th><th>Preço</th><th>Qtd</th><th>Ações</th></tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book.id}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td><span className={`condition-badge condition-${book.condition.toLowerCase()}`}>{CONDITIONS[book.condition]}</span></td>
                    <td>R$ {book.price.toFixed(2)}</td>
                    <td>{book.quantity}</td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => startEdit(book)}>✏️</button>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleDeleteBook(book.id)}>🗑️</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {books.length === 0 && <div className="empty-state"><p>Nenhum livro cadastrado. Clique em "+ Adicionar Livro" para começar.</p></div>}
          </div>
        </div>
      )}
    </div>
  );
}
