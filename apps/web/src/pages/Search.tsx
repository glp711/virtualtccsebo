import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api } from '../lib/api';

const CONDITIONS: Record<string, string> = {
  NEW: 'Novo',
  LIKE_NEW: 'Seminovo',
  GOOD: 'Bom',
  FAIR: 'Aceitável',
  POOR: 'Desgastado',
};

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [city, setCity] = useState('');
  const [condition, setCondition] = useState('');

  useEffect(() => {
    const q = searchParams.get('q');
    if (q && q.length >= 2) {
      setQuery(q);
      doSearch(q);
    }
  }, [searchParams]);

  const doSearch = async (q: string) => {
    setLoading(true);
    try {
      const filters: Record<string, string> = {};
      if (city) filters.city = city;
      if (condition) filters.condition = condition;
      const data = await api.search(q, filters);
      setResults(data.stores);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      setSearchParams({ q: query.trim() });
    }
  };

  return (
    <div className="search-page">
      <div className="search-header">
        <form className="search-form" onSubmit={handleSearch}>
          <div className="search-input-wrapper">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por título, autor ou ISBN..."
              className="search-input"
            />
          </div>
          <button type="submit" className="btn btn-primary">Buscar</button>
        </form>

        <div className="search-filters">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Filtrar por cidade..."
            className="filter-input"
          />
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="filter-select"
          >
            <option value="">Todas as condições</option>
            {Object.entries(CONDITIONS).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => doSearch(query)}
          >
            Aplicar Filtros
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-spinner">Buscando...</div>
      ) : results.length > 0 ? (
        <div className="search-results">
          <p className="results-count">{total} livro(s) encontrado(s) em {results.length} sebo(s)</p>
          {results.map((group) => (
            <div key={group.store.id} className="result-store-group">
              <div className="result-store-header">
                <Link to={`/loja/${group.store.slug}`} className="result-store-name">
                  {group.store.photoUrl && <img src={group.store.photoUrl} alt="" className="result-store-thumb" />}
                  <div>
                    <h3>{group.store.name}</h3>
                    <span className="result-store-location">{group.store.city}, {group.store.state}</span>
                  </div>
                </Link>
              </div>
              <div className="result-books-grid">
                {group.books.map((book: any) => (
                  <div key={book.id} className="book-card">
                    <div className="book-card-cover">
                      {book.coverUrl ? (
                        <img src={book.coverUrl} alt={book.title} />
                      ) : (
                        <div className="book-card-placeholder">📖</div>
                      )}
                    </div>
                    <div className="book-card-info">
                      <h4 className="book-card-title">{book.title}</h4>
                      <p className="book-card-author">{book.author}</p>
                      <div className="book-card-meta">
                        <span className={`condition-badge condition-${book.condition.toLowerCase()}`}>
                          {CONDITIONS[book.condition]}
                        </span>
                        <span className="book-card-price">R$ {book.price.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : searchParams.get('q') ? (
        <div className="empty-state">
          <p>Nenhum resultado para "{searchParams.get('q')}"</p>
          <p>Tente outro título ou autor.</p>
        </div>
      ) : (
        <div className="empty-state">
          <h2>🔍 Busca Agregada</h2>
          <p>Digite o título de um livro e descubra em quais sebos ele está disponível.</p>
        </div>
      )}
    </div>
  );
}
