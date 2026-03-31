import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';

const CONDITIONS: Record<string, string> = {
  NEW: 'Novo', LIKE_NEW: 'Seminovo', GOOD: 'Bom', FAIR: 'Aceitável', POOR: 'Desgastado',
};

export default function StorePage() {
  const { slug } = useParams<{ slug: string }>();
  const { user, token } = useAuth();
  const [store, setStore] = useState<any>(null);
  const [books, setBooks] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [avgRating, setAvgRating] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [tab, setTab] = useState<'books' | 'reviews' | 'info'>('books');

  useEffect(() => {
    if (!slug) return;
    Promise.all([
      api.getStore(slug),
      api.getReviews(''), // placeholder, will fix after getting store
    ]).catch(console.error);

    api.getStore(slug).then(({ store }) => {
      setStore(store);
      return Promise.all([
        api.listBooks(store.id),
        api.getReviews(store.id),
      ]);
    }).then(([booksData, reviewsData]) => {
      setBooks(booksData.books);
      setReviews(reviewsData.reviews);
      setAvgRating(reviewsData.avgRating);
    }).catch(console.error).finally(() => setLoading(false));
  }, [slug]);

  const handleReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !store) return;
    try {
      await api.createReview(token, store.id, reviewForm);
      const data = await api.getReviews(store.id);
      setReviews(data.reviews);
      setAvgRating(data.avgRating);
      setReviewForm({ rating: 5, comment: '' });
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) return <div className="loading-spinner">Carregando...</div>;
  if (!store) return <div className="empty-state"><p>Loja não encontrada</p><Link to="/">Voltar</Link></div>;

  return (
    <div className="store-page">
      {/* Store Header */}
      <div className="store-hero">
        <div className="store-hero-content">
          {store.photoUrl ? (
            <img src={store.photoUrl} alt={store.name} className="store-hero-image" />
          ) : (
            <div className="store-hero-placeholder">📚</div>
          )}
          <div className="store-hero-info">
            <h1>{store.name}</h1>
            <p className="store-location">📍 {store.address}, {store.city} - {store.state}</p>
            {store.phone && <p className="store-contact">📞 {store.phone}</p>}
            {store.openingHours && <p className="store-hours">🕐 {store.openingHours}</p>}
            <div className="store-meta">
              <span>{store._count.books} livros</span>
              {avgRating && <span>⭐ {avgRating.toFixed(1)} ({store._count.reviews})</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="store-tabs">
        <button className={`tab ${tab === 'books' ? 'active' : ''}`} onClick={() => setTab('books')}>
          📖 Catálogo ({books.length})
        </button>
        <button className={`tab ${tab === 'reviews' ? 'active' : ''}`} onClick={() => setTab('reviews')}>
          ⭐ Avaliações ({reviews.length})
        </button>
        <button className={`tab ${tab === 'info' ? 'active' : ''}`} onClick={() => setTab('info')}>
          ℹ️ Informações
        </button>
      </div>

      {/* Tab Content */}
      <div className="store-tab-content">
        {tab === 'books' && (
          <div className="catalog-grid">
            {books.length === 0 ? (
              <div className="empty-state"><p>Nenhum livro cadastrado ainda.</p></div>
            ) : books.map((book) => (
              <div key={book.id} className="book-card">
                <div className="book-card-cover">
                  {book.coverUrl ? <img src={book.coverUrl} alt={book.title} /> : <div className="book-card-placeholder">📖</div>}
                </div>
                <div className="book-card-info">
                  <h4 className="book-card-title">{book.title}</h4>
                  <p className="book-card-author">{book.author}</p>
                  {book.isbn && <p className="book-card-isbn">ISBN: {book.isbn}</p>}
                  <div className="book-card-meta">
                    <span className={`condition-badge condition-${book.condition.toLowerCase()}`}>
                      {CONDITIONS[book.condition]}
                    </span>
                    <span className="book-card-price">R$ {book.price.toFixed(2)}</span>
                  </div>
                  <p className="book-card-qty">{book.quantity} disponível(is)</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'reviews' && (
          <div className="reviews-section">
            {user && user.role === 'CUSTOMER' && (
              <form className="review-form" onSubmit={handleReview}>
                <h3>Deixe sua avaliação</h3>
                <div className="rating-selector">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`star-btn ${reviewForm.rating >= star ? 'active' : ''}`}
                      onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                    >★</button>
                  ))}
                </div>
                <textarea
                  placeholder="Conte sua experiência (opcional)"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                />
                <button type="submit" className="btn btn-primary">Enviar Avaliação</button>
              </form>
            )}

            {reviews.length === 0 ? (
              <div className="empty-state"><p>Nenhuma avaliação ainda. Seja o primeiro!</p></div>
            ) : reviews.map((review) => (
              <div key={review.id} className="review-card">
                <div className="review-header">
                  <strong>{review.user.name}</strong>
                  <span className="review-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                </div>
                {review.comment && <p>{review.comment}</p>}
                <span className="review-date">{new Date(review.createdAt).toLocaleDateString('pt-BR')}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'info' && (
          <div className="store-info-section">
            {store.description && (
              <div className="info-block">
                <h3>Sobre</h3>
                <p>{store.description}</p>
              </div>
            )}
            <div className="info-block">
              <h3>Localização</h3>
              <p>{store.address}, {store.city} - {store.state}, {store.zipCode}</p>
              {store.latitude && store.longitude && (
                <div className="map-container" id="store-map">
                  <p className="map-placeholder">🗺️ Mapa será exibido aqui (Leaflet)</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
