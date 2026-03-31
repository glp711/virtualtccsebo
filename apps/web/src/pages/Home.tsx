import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

interface StorePreview {
  id: string;
  name: string;
  slug: string;
  description: string;
  city: string;
  state: string;
  photoUrl: string | null;
  avgRating: number | null;
  _count: { books: number; reviews: number };
}

const CATEGORIES = [
  { id: 'all', label: 'Todos', icon: '📚' },
  { id: 'literature', label: 'Literatura', icon: '📖' },
  { id: 'manga', label: 'Mangás & Anime', icon: '🎌' },
  { id: 'academic', label: 'Acadêmicos', icon: '🎓' },
  { id: 'infantil', label: 'Infantil', icon: '🧸' },
  { id: 'hq', label: 'HQs & Comics', icon: '💥' },
  { id: 'raro', label: 'Edições Raras', icon: '✨' },
];

export default function Home() {
  const [query, setQuery] = useState('');
  const [stores, setStores] = useState<StorePreview[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    api.listStores()
      .then(({ stores }) => setStores(stores))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      navigate(`/busca?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="home">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-tag">
            RJ <span>•</span> GRATUITO PRA LOJISTAS
          </div>
          <h1 className="hero-title">
            Encontre qualquer livro{'\n'}em sebos <em>perto de você</em>
          </h1>
          <p className="hero-subtitle">
            Conectamos você aos melhores sebos independentes do Rio de Janeiro. De Bangu à Zona Sul, de mangás a clássicos da literatura. Busque por título, autor ou ISBN.
          </p>
          <form className="hero-search" onSubmit={handleSearch}>
            <div className="search-input-wrapper">
              <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ex: Dom Casmurro, Machado de Assis, Naruto..."
                className="search-input"
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={query.trim().length < 2}>
              Buscar
            </button>
          </form>
        </div>
      </section>

      {/* Category Tabs */}
      <section className="category-tabs-section">
        <div className="category-tabs-bar">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              className={`category-tab ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <span className="category-tab-icon">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="stats-bar">
        <div className="stats-container">
          <div className="stat-item">
            <span className="stat-number">{stores.length}</span>
            <span className="stat-label">Sebos no RJ</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{stores.reduce((sum, s) => sum + s._count.books, 0)}</span>
            <span className="stat-label">Livros & Mangás</span>
          </div>
          <div className="stat-item">
            <span className="stat-number">{new Set(stores.map(s => s.city)).size || 'RJ'}</span>
            <span className="stat-label">Bairros</span>
          </div>
        </div>
      </section>

      {/* Stores */}
      <section className="stores-section" id="sebos">
        <div className="section-header">
          <h2>Sebos em Destaque no Rio</h2>
          <p>De Madureira a Copacabana — os melhores sebos independentes cariocas</p>
        </div>

        {loading ? (
          <div className="loading-spinner">Carregando...</div>
        ) : stores.length === 0 ? (
          <div className="empty-state">
            <p>Nenhum sebo cadastrado ainda. Seja o primeiro do seu bairro!</p>
          </div>
        ) : (
          <div className="stores-grid">
            {stores.map((store) => (
              <Link to={`/loja/${store.slug}`} key={store.id} className="store-card">
                <div className="store-card-image">
                  {store.photoUrl ? (
                    <img src={store.photoUrl} alt={store.name} />
                  ) : (
                    <div className="store-card-placeholder">📚</div>
                  )}
                </div>
                <div className="store-card-body">
                  <h3 className="store-card-name">{store.name}</h3>
                  <p className="store-card-location">{store.city}, {store.state}</p>
                  {store.description && (
                    <p className="store-card-desc">{store.description.slice(0, 100)}...</p>
                  )}
                  <div className="store-card-meta">
                    <span>{store._count.books} livros</span>
                    {store.avgRating && (
                      <span className="store-card-rating">⭐ {store.avgRating.toFixed(1)}</span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="cta-content">
          <h2>Tem um sebo no Rio? Cadastre-se grátis</h2>
          <p>Dê presença digital ao seu acervo. De Bangu a Botafogo — clientes encontram seus livros e mangás pela busca.</p>
          <Link to="/register" className="btn btn-primary btn-lg">Cadastrar Meu Sebo</Link>
        </div>
      </section>
    </div>
  );
}
