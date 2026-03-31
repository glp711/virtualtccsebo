import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Search from './pages/Search';
import StorePage from './pages/StorePage';
import Dashboard from './pages/dashboard/Dashboard';
import Wishlist from './pages/Wishlist';
import AdminDashboard from './pages/admin/AdminDashboard';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/busca" element={<Search />} />
            <Route path="/loja/:slug" element={<StorePage />} />
            <Route path="/dashboard/*" element={<Dashboard />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/admin/*" element={<AdminDashboard />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
