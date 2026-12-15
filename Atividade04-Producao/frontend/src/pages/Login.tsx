import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { ArrowRight, Building2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { ErrorBox } from '../components/ui';
export function Login() {
  const { user, login, expired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const from = (location.state as { from?: string } | null)?.from;
  const destination =
    from && from.startsWith('/') && !from.startsWith('//') && from !== '/login' ? from : '/';
  if (user) return <Navigate to={destination} replace />;
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(username.trim(), password);
      setPassword('');
      navigate(destination, { replace: true });
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-page">
      <section className="login-story">
        <div className="brand">
          <div className="brand-icon">
            <Building2 size={26} />
          </div>
          <div>
            morada<span>GESTÃO IMOBILIÁRIA</span>
          </div>
        </div>
        <div className="story-text">
          <span className="eyebrow">CADA IMÓVEL, UMA POSSIBILIDADE</span>
          <h1>
            Boas relações
            <br />
            começam com
            <br />
            <em>boa gestão.</em>
          </h1>
          <p>
            Imóveis, pessoas e contratos.
            <br />
            Tudo no seu devido lugar.
          </p>
        </div>
        <div className="building-art" aria-hidden="true">
          <div className="building one" />
          <div className="building two" />
          <div className="building three" />
          <div className="ground-line" />
        </div>
        <span className="story-foot">Seu próximo capítulo começa aqui.</span>
      </section>
      <section className="login-form-area">
        <form onSubmit={submit} className="login-form">
          <div className="login-badge">
            <ShieldCheck size={20} /> ACESSO AO SISTEMA
          </div>
          <h2>Bem-vindo de volta.</h2>
          <p className="muted">Entre na sua conta para cuidar do que vem a seguir.</p>
          {expired && (
            <div className="notice info" role="status">
              Seu acesso precisa ser renovado. Entre novamente.
            </div>
          )}
          <ErrorBox error={error} />
          <div className="field">
            <label htmlFor="login">Login</label>
            <input
              id="login"
              name="login"
              placeholder="Seu usuário"
              autoComplete="username"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={busy}
            />
          </div>
          <div className="field">
            <label htmlFor="senha">Senha</label>
            <div className="password-wrap">
              <input
                id="senha"
                name="senha"
                type={visible ? 'text' : 'password'}
                placeholder="Sua senha"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={busy}
              />
              <button
                type="button"
                className="icon-button"
                aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          <button type="submit" className="btn primary login-submit" disabled={busy}>
            {busy ? 'Entrando…' : 'Entrar no sistema'}
            <ArrowRight size={18} />
          </button>
          <p className="login-note">
            Precisa de acesso? Entre em contato com o administrador da imobiliária.
          </p>
        </form>
        <p className="login-footer">Morada · Gestão imobiliária</p>
      </section>
    </div>
  );
}
