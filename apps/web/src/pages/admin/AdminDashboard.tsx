import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';

export default function AdminDashboard() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [pending, setPending] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    Promise.all([
      api.getStats(token),
      api.getPendingStores(token),
    ]).then(([statsData, pendingData]) => {
      setStats(statsData.stats);
      setPending(pendingData.stores);
    }).catch(console.error).finally(() => setLoading(false));
  }, [token]);

  if (!user || user.role !== 'ADMIN') return <Navigate to="/" />;

  const handleApprove = async (id: string) => {
    if (!token) return;
    await api.approveStore(token, id);
    setPending(pending.filter(s => s.id !== id));
    if (stats) setStats({ ...stats, pendingStores: stats.pendingStores - 1, totalStores: stats.totalStores + 1 });
  };

  const handleReject = async (id: string) => {
    if (!token || !confirm('Rejeitar e remover esta loja?')) return;
    await api.deleteStore(token, id);
    setPending(pending.filter(s => s.id !== id));
    if (stats) setStats({ ...stats, pendingStores: stats.pendingStores - 1 });
  };

  if (loading) return <div className="loading-spinner">Carregando...</div>;

  return (
    <div className="admin-dashboard">
      <h1>⚙️ Painel Administrativo</h1>

      {/* Stats */}
      {stats && (
        <div className="admin-stats">
          <div className="admin-stat-card">
            <span className="admin-stat-number">{stats.totalUsers}</span>
            <span className="admin-stat-label">Usuários</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-number">{stats.totalStores}</span>
            <span className="admin-stat-label">Sebos Ativos</span>
          </div>
          <div className="admin-stat-card highlight">
            <span className="admin-stat-number">{stats.pendingStores}</span>
            <span className="admin-stat-label">Pendentes</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-number">{stats.totalBooks}</span>
            <span className="admin-stat-label">Livros</span>
          </div>
          <div className="admin-stat-card">
            <span className="admin-stat-number">{stats.totalReviews}</span>
            <span className="admin-stat-label">Avaliações</span>
          </div>
        </div>
      )}

      {/* Pending Stores */}
      <section className="admin-section">
        <h2>Lojas Pendentes de Aprovação</h2>
        {pending.length === 0 ? (
          <div className="empty-state"><p>Nenhuma loja pendente.</p></div>
        ) : (
          <div className="pending-list">
            {pending.map((store) => (
              <div key={store.id} className="pending-card">
                <div className="pending-info">
                  <h3>{store.name}</h3>
                  <p>{store.address}, {store.city} - {store.state}</p>
                  <p className="pending-owner">Dono: {store.owner.name} ({store.owner.email})</p>
                  <p className="pending-date">Cadastrado em: {new Date(store.createdAt).toLocaleDateString('pt-BR')}</p>
                </div>
                <div className="pending-actions">
                  <button className="btn btn-primary btn-sm" onClick={() => handleApprove(store.id)}>✅ Aprovar</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleReject(store.id)}>❌ Rejeitar</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
