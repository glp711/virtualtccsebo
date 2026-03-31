import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '../lib/api';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'STORE_OWNER' | 'ADMIN';
  avatarUrl?: string;
  store?: { id: string; name: string; slug: string; approved: boolean };
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('ldg_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      api.me(token)
        .then(({ user }) => setUser(user))
        .catch(() => {
          setToken(null);
          localStorage.removeItem('ldg_token');
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email: string, password: string) => {
    const res = await api.login({ email, password });
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('ldg_token', res.token);
  };

  const register = async (name: string, email: string, password: string, role: string) => {
    const res = await api.register({ name, email, password, role });
    setToken(res.token);
    setUser(res.user);
    localStorage.setItem('ldg_token', res.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('ldg_token');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
