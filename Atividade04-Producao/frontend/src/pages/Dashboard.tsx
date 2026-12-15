import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  ArrowUpRight,
  Building2,
  CalendarDays,
  Users,
  Wallet,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { useAuth, permissions } from '../auth/AuthContext';
import { api } from '../services/api';
import type { Aluguel, Cliente, Imovel, Locacao } from '../types';
import { Heading, Loading, ErrorBox, Empty } from '../components/ui';
import { date, money, today } from '../utils/format';

export function Dashboard() {
  const { user } = useAuth();
  const p = permissions(user);
  const [retry, setRetry] = useState(0);
  const [data, setData] = useState<{
    imoveis: Imovel[];
    clientes: Cliente[];
    locacoes: Locacao[];
    alugueis: Aluguel[];
  } | null>(null);
  const [error, setError] = useState<unknown>(null);
  useEffect(() => {
    const c = new AbortController();
    setError(null);
    setData(null);
    if (!p.read('imoveis')) return;
    Promise.all([
      api<Imovel[]>('/imoveis', { signal: c.signal }),
      p.equipe ? api<Cliente[]>('/clientes', { signal: c.signal }) : Promise.resolve([]),
      api<Locacao[]>('/locacoes', { signal: c.signal }),
      api<Aluguel[]>('/alugueis', { signal: c.signal }),
    ])
      .then(([imoveis, clientes, locacoes, alugueis]) =>
        setData({ imoveis, clientes, locacoes, alugueis }),
      )
      .catch((e) => {
        if (!c.signal.aborted) setError(e);
      });
    return () => c.abort();
  }, [user, retry]); // dados recarregados quando muda a identidade
  if (!p.read('imoveis'))
    return (
      <Heading
        title="Bem-vindo à Morada"
        description="Sua conta ainda não possui um perfil operacional. Solicite a liberação ao administrador."
      />
    );
  const active = data?.locacoes.filter((l) => l.ativo && l.dataFim > today()) || [];
  return (
    <>
      <Heading
        eyebrow="PAINEL DE CONTROLE"
        title="Visão geral"
        description={
          p.equipe
            ? 'Um olhar sobre os imóveis, clientes e contratos da sua imobiliária.'
            : 'Seus contratos e pagamentos, reunidos em um só lugar.'
        }
      />
      <section className="welcome">
        <div>
          <p className="eyebrow">TUDO PRONTO PARA UM NOVO DIA</p>
          <h2>
            Olá, {user?.nome.split(' ')[0]}.<br />
            Vamos encontrar novas possibilidades?
          </h2>
          <p>
            {p.equipe
              ? 'Acesse os cadastros e acompanhe cada etapa da locação.'
              : 'Explore os imóveis e organize sua próxima estadia.'}
          </p>
          <Link to="/imoveis" className="btn light">
            Explorar imóveis <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <div className="arch">
            <Building2 size={95} strokeWidth={0.8} />
          </div>
          <span>MORADA</span>
        </div>
      </section>
      {error ? (
        <>
          <ErrorBox error={error} />
          <button className="btn secondary mt-3" onClick={() => setRetry(retry + 1)}>
            Tentar novamente
          </button>
        </>
      ) : !data ? (
        <Loading />
      ) : (
        <>
          <section className="stats-grid" aria-label="Indicadores">
            <Stat
              icon={Building2}
              label="Imóveis cadastrados"
              value={String(data.imoveis.length)}
              detail="No portfólio da imobiliária"
            />
            <Stat
              icon={CalendarDays}
              label={p.equipe ? 'Locações em andamento' : 'Suas locações em andamento'}
              value={String(active.length)}
              detail="Confirmadas, atuais ou futuras"
            />
            <Stat
              icon={p.equipe ? Users : CalendarDays}
              label={p.equipe ? 'Clientes cadastrados' : 'Suas locações'}
              value={String(p.equipe ? data.clientes.length : data.locacoes.length)}
              detail={
                p.equipe ? 'Relacionamentos em nossa base' : 'Incluindo histórico e canceladas'
              }
            />
            <Stat
              icon={Wallet}
              label={p.equipe ? 'Pagamentos registrados' : 'Seus pagamentos registrados'}
              value={money(data.alugueis.reduce((n, a) => n + a.valorPago, 0))}
              detail="Soma dos valores pagos cadastrados"
            />
          </section>
          <div className="dashboard-grid">
            <section className="panel">
              <div className="panel-title">
                <div>
                  <h2>Locações em andamento</h2>
                  <p>Confirmadas, com saída posterior a hoje</p>
                </div>
                <Link to="/locacoes" className="text-link">
                  Ver todas <ArrowRight size={15} />
                </Link>
              </div>
              {!active.length ? (
                <Empty text="Nenhuma locação em andamento." />
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Imóvel</th>
                        <th>Período</th>
                        <th>Total</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {active
                        .sort((a, b) => a.dataInicio.localeCompare(b.dataInicio))
                        .slice(0, 5)
                        .map((l) => (
                          <tr key={l.id}>
                            <td>
                              <strong>
                                {data.imoveis.find((i) => i.id === l.idImovel)?.endereco ||
                                  `Imóvel #${l.idImovel}`}
                              </strong>
                              <small>Locação #{l.id}</small>
                            </td>
                            <td>
                              {date(l.dataInicio)}
                              <small>até {date(l.dataFim)}</small>
                            </td>
                            <td>{money(l.valorAluguel)}</td>
                            <td>
                              <Link
                                aria-label={`Ver locação ${l.id}`}
                                className="icon-button"
                                to={'/locacoes/' + l.id}
                              >
                                <ArrowUpRight size={18} />
                              </Link>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <section className="panel quick-panel">
              <div className="panel-title">
                <div>
                  <h2>Acesso rápido</h2>
                  <p>Seu próximo passo</p>
                </div>
              </div>
              <Link to="/locacoes" className="quick-link">
                <div className="quick-icon">
                  <CalendarDays size={21} />
                </div>
                <div>
                  <strong>Organizar locações</strong>
                  <span>Reservas e contratos</span>
                </div>
                <ArrowUpRight size={17} />
              </Link>
              <Link to={p.equipe ? '/clientes' : '/imoveis'} className="quick-link">
                <div className="quick-icon">
                  <Plus size={21} />
                </div>
                <div>
                  <strong>{p.equipe ? 'Cuidar dos clientes' : 'Encontrar um imóvel'}</strong>
                  <span>{p.equipe ? 'Cadastros e contatos' : 'Pesquise por cidade e tipo'}</span>
                </div>
                <ArrowUpRight size={17} />
              </Link>
              <div className="tip">
                <span>LEMBRETE</span>
                <p>
                  O período de uma locação vai da entrada até a saída. A data de saída não conta
                  como diária.
                </p>
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}
function Stat({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: typeof Building2;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <article className="stat">
      <div>
        <span>{label}</span>
        <Icon size={21} />
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}
