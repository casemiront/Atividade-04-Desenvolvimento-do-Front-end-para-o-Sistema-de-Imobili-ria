import { NavLink, Outlet, useLocation, useNavigate } from 'react-router';
import {
  Building2,
  LayoutDashboard,
  Users,
  CalendarDays,
  Wallet,
  ShieldCheck,
  KeyRound,
  LogOut,
  Menu,
  X,
  ArrowUpRight,
} from 'lucide-react';
import { useState } from 'react';
import { permissions, useAuth } from '../auth/AuthContext';
import type { Recurso } from '../types';

const nav = [
  { path: '', label: 'Visão geral', icon: LayoutDashboard },
  { path: 'imoveis', label: 'Imóveis', icon: Building2 },
  { path: 'clientes', label: 'Clientes', icon: Users },
  { path: 'locacoes', label: 'Locações', icon: CalendarDays },
  { path: 'alugueis', label: 'Aluguéis', icon: Wallet },
  { path: 'usuarios', label: 'Usuários', icon: ShieldCheck },
  { path: 'perfis', label: 'Perfis de acesso', icon: KeyRound },
];
export function Layout() {
  const { user, logout } = useAuth();
  const p = permissions(user);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    navigate('/login', { replace: true, state: null });
  };
  const label = nav.find((n) => n.path === location.pathname.split('/')[1])?.label || 'Locação';
  return (
    <div className="app-shell">
      <aside className={'sidebar ' + (open ? 'is-open' : '')}>
        <NavLink
          className="brand"
          to="/"
          aria-label="Morada - início"
          onClick={() => setOpen(false)}
        >
          <div className="brand-icon">
            <Building2 size={25} />
          </div>
          <div>
            morada<span>GESTÃO IMOBILIÁRIA</span>
          </div>
        </NavLink>
        <button
          className="mobile-close icon-button"
          aria-label="Fechar menu"
          onClick={() => setOpen(false)}
        >
          <X />
        </button>
        <p className="nav-label">ESPAÇO DE TRABALHO</p>
        <nav aria-label="Navegação principal">
          {nav
            .filter((n) => !n.path || p.read(n.path as Recurso))
            .map((n) => (
              <NavLink
                key={n.path}
                to={'/' + n.path}
                end={!n.path}
                onClick={() => setOpen(false)}
                className={({ isActive }) => 'nav-item ' + (isActive ? 'active' : '')}
              >
                <n.icon size={19} />
                {n.label}
              </NavLink>
            ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <ArrowUpRight size={20} />
            <p>
              Uma gestão organizada.
              <br />
              <strong>Mais espaço para crescer.</strong>
            </p>
          </div>
          <span className="sidebar-version">MORADA / GESTÃO DE IMÓVEIS</span>
        </div>
      </aside>
      {open && (
        <button
          className="menu-scrim"
          aria-label="Fechar navegação"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="app-main">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button
              className="menu-toggle icon-button"
              aria-label="Abrir menu"
              onClick={() => setOpen(true)}
            >
              <Menu />
            </button>
            <span className="breadcrumb">
              Seu espaço <span>/</span> <b>{label}</b>
            </span>
          </div>
          <div className="user-area">
            <div className="avatar">{user?.nome.slice(0, 1).toUpperCase()}</div>
            <div className="user-copy">
              <strong>{user?.nome}</strong>
              <span>{user?.perfis.join(' · ')}</span>
            </div>
            <button
              className="logout"
              onClick={signOut}
              aria-label="Sair da conta"
              title="Sair da conta"
            >
              <LogOut size={17} />
              <span>Sair</span>
            </button>
          </div>
        </header>
        <main className="main-content">
          <Outlet />
        </main>
        <footer className="app-footer">
          <span>Morada · Sistema de imobiliária</span>
          <span>Organização em cada detalhe.</span>
        </footer>
      </div>
    </div>
  );
}
