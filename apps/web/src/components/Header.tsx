import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="header-logo">
          <span className="logo-text">Sebo <em>Virtual</em></span>
        </Link>

        <nav className="header-nav">
          <Link to="/busca" className="nav-link">Explorar</Link>
          <Link to="/#sebos" className="nav-link">Sebos</Link>
          <Link to="/#como-funciona" className="nav-link">Como funciona</Link>

          {!user ? (
            <div className="nav-auth">
              <Link to="/login" className="nav-link">Entrar</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Cadastre seu sebo</Link>
            </div>
          ) : (
            <div className="nav-auth">
              {user.role === 'CUSTOMER' && (
                <Link to="/wishlist" className="nav-link">Meus Desejos</Link>
              )}
              {user.role === 'STORE_OWNER' && (
                <Link to="/dashboard" className="nav-link">Meu Sebo</Link>
              )}
              {user.role === 'ADMIN' && (
                <Link to="/admin" className="nav-link">Admin</Link>
              )}
              <span className="nav-user">Olá, {user.name.split(' ')[0]}</span>
              <button onClick={handleLogout} className="btn btn-ghost btn-sm">Sair</button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
