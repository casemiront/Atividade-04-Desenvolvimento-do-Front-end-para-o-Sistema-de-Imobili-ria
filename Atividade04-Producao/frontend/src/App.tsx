import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation, Link } from 'react-router';
import { AuthProvider, useAuth } from './auth/AuthContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { ResourcePage } from './pages/ResourcePage';
import { LocacaoDetail } from './pages/LocacaoDetail';
import type { Recurso } from './types';
function Protected() {
  const { user } = useAuth();
  const location = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" state={{ from: location.pathname }} replace />;
}
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Protected />}>
            <Route element={<Layout />}>
              <Route index element={<Dashboard />} />
              {(
                ['imoveis', 'clientes', 'locacoes', 'alugueis', 'usuarios', 'perfis'] as Recurso[]
              ).map((r) => (
                <Route key={r} path={'/' + r} element={<ResourcePage key={r} resource={r} />} />
              ))}
              <Route path="/locacoes/:id" element={<LocacaoDetail />} />
              <Route
                path="*"
                element={
                  <>
                    <h1>Página não encontrada</h1>
                    <Link to="/">Voltar ao início</Link>
                  </>
                }
              />
            </Route>
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
