import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { api, basic, setAuth, setUnauthorizedHandler } from '../services/api';
import type { Usuario, Recurso } from '../types';

interface Auth {
  user: Usuario | null;
  expired: boolean;
  login: (login: string, senha: string) => Promise<void>;
  logout: () => void;
}
const Context = createContext<Auth | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Usuario | null>(null);
  const [expired, setExpired] = useState(false);
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAuth('');
      setUser(null);
      setExpired(true);
    });
    return () => setUnauthorizedHandler(() => {});
  }, []);
  const login = async (login: string, senha: string) => {
    const header = basic(login, senha);
    const current = await api<Usuario>('/usuarios/me', { auth: header });
    setAuth(header);
    setUser(current);
    setExpired(false);
  };
  const logout = () => {
    setAuth('');
    setUser(null);
    setExpired(false);
  };
  return <Context.Provider value={{ user, expired, login, logout }}>{children}</Context.Provider>;
}
export function useAuth() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('AuthProvider ausente');
  return ctx;
}
export function permissions(user: Usuario | null) {
  const admin = !!user?.perfis.includes('ADMIN');
  const equipe = admin || !!user?.perfis.includes('ATENDENTE');
  const cliente = !!user?.perfis.includes('CLIENTE');
  return {
    admin,
    equipe,
    cliente,
    read: (r: Recurso) =>
      r === 'usuarios' || r === 'perfis' ? admin : r === 'clientes' ? equipe : equipe || cliente,
    write: (r: Recurso) =>
      r === 'usuarios' || r === 'perfis' ? admin : r === 'locacoes' ? equipe || cliente : equipe,
  };
}
