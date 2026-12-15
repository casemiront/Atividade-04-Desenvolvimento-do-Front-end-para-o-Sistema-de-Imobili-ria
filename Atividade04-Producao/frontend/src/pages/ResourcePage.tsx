import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import {
  Plus,
  Search,
  SlidersHorizontal,
  Pencil,
  Trash2,
  Eye,
  KeyRound,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from 'lucide-react';
import { api } from '../services/api';
import { permissions, useAuth } from '../auth/AuthContext';
import type { Cliente, Imovel, Locacao, Perfil, Recurso, Registro, Pagina } from '../types';
import { titles, labels, columns } from './config';
import type { Choices } from './config';
import { RecordForm } from '../components/RecordForm';
import { Heading, ErrorBox, Success, Loading, Empty, Modal, SaveButton } from '../components/ui';
import { date, money } from '../utils/format';

export function ResourcePage({ resource }: { resource: Recurso }) {
  const { user, logout } = useAuth();
  const perm = permissions(user);
  const t = titles[resource];
  const [rows, setRows] = useState<Registro[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<unknown>(null);
  const [message, setMessage] = useState('');
  const [page, setPage] = useState(0);
  const [pages, setPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ tipo: '', cidade: '', quartos: '', order: 'id:asc' });
  const [applied, setApplied] = useState(filters);
  const [refresh, setRefresh] = useState(0);
  const [form, setForm] = useState<{ row: Registro | null } | null>(null);
  const [view, setView] = useState<Registro | null>(null);
  const [remove, setRemove] = useState<Registro | null>(null);
  const [password, setPassword] = useState<Registro | null>(null);
  const [busy, setBusy] = useState(false);
  const [modalError, setModalError] = useState<unknown>(null);
  const [newPassword, setNewPassword] = useState('');
  const [imoveis, setImoveis] = useState<Imovel[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [perfis, setPerfis] = useState<Perfil[]>([]);
  const canRead = perm.read(resource);
  useEffect(() => {
    if (!canRead) {
      setLoading(false);
      return;
    }
    const c = new AbortController();
    setLoading(true);
    setError(null);
    const qs = new URLSearchParams({
      page: String(page),
      size: '6',
      tipo: applied.tipo,
      cidade: applied.cidade,
      quartos: applied.quartos,
      ordenar: applied.order.split(':')[0],
      direcao: applied.order.split(':')[1],
    });
    if (!applied.quartos) qs.delete('quartos');
    const load =
      resource === 'imoveis'
        ? api<Pagina<Registro>>('/imoveis/pesquisa?' + qs, { signal: c.signal }).then((p) => {
            setRows(p.content);
            setPages(p.totalPages);
            setTotal(p.totalElements);
          })
        : api<Registro[]>('/' + resource, { signal: c.signal }).then(setRows);
    const aux = async () => {
      if (resource === 'locacoes') {
        setImoveis(await api<Imovel[]>('/imoveis', { signal: c.signal }));
        if (perm.equipe) setClientes(await api<Cliente[]>('/clientes', { signal: c.signal }));
      }
      if (resource === 'alugueis')
        setLocacoes(await api<Locacao[]>('/locacoes', { signal: c.signal }));
      if (resource === 'usuarios') {
        setClientes(await api<Cliente[]>('/clientes', { signal: c.signal }));
        setPerfis(await api<Perfil[]>('/perfis', { signal: c.signal }));
      }
    };
    Promise.all([load, aux()])
      .catch((e) => {
        if (!c.signal.aborted) setError(e);
      })
      .finally(() => {
        if (!c.signal.aborted) setLoading(false);
      });
    return () => c.abort();
  }, [resource, page, applied, refresh, canRead, perm.equipe]);
  const choices: Choices = {
    imoveis: imoveis.map((i) => ({
      value: String(i.id),
      label: `#${i.id} · ${i.tipoImovel} · ${i.endereco} · ${money(i.valorDiaria)}/dia`,
    })),
    clientes: perm.equipe
      ? clientes.map((c) => ({ value: String(c.id), label: c.nomeCliente }))
      : user?.idCliente
        ? [{ value: String(user.idCliente), label: user.nome + ' (você)' }]
        : [],
    locacoes: locacoes.map((l) => ({
      value: String(l.id),
      label: `Locação #${l.id} · ${date(l.dataInicio)} a ${date(l.dataFim)}`,
    })),
    perfis: perfis.map((p) => ({ value: p.nome, label: p.nome })),
  };
  const display = useCallback(
    (key: string, value: unknown): string => {
      if (value === null || value === undefined || value === '') return '—';
      if (key.startsWith('valor')) return money(value);
      if (key.startsWith('data') || key === 'dtVencimento') return date(value);
      if (key === 'idImovel')
        return imoveis.find((i) => i.id === value)?.endereco || `Imóvel #${value}`;
      if (key === 'idInquilino')
        return (
          clientes.find((c) => c.id === value)?.nomeCliente ||
          (user?.idCliente === value ? user.nome : `Cliente #${value}`)
        );
      if (key === 'idLocacao') return `Locação #${value}`;
      if (key === 'ativo')
        return resource === 'locacoes'
          ? value
            ? 'Confirmada'
            : 'Cancelada'
          : value
            ? 'Ativo'
            : 'Inativo';
      return Array.isArray(value) ? value.join(' · ') : String(value);
    },
    [imoveis, clientes, user, resource],
  );
  if (!canRead)
    return (
      <>
        <Heading
          title="Acesso restrito"
          description="Seu perfil não possui permissão para acessar este cadastro."
        />
        <Link className="btn secondary" to="/">
          Voltar ao início
        </Link>
      </>
    );
  const visible =
    resource === 'imoveis'
      ? rows
      : rows.filter((r) =>
          Object.entries(r).some(([k, v]) =>
            display(k, v).toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR')),
          ),
        );
  async function edit(row: Registro) {
    setError(null);
    try {
      const data = await api<Registro>(
        '/' + resource + '/' + row.id + (resource === 'clientes' ? '/edicao' : ''),
      );
      setForm({ row: data });
    } catch (e) {
      setError(e);
    }
  }
  async function detail(row: Registro) {
    setError(null);
    try {
      setView(await api<Registro>('/' + resource + '/' + row.id));
    } catch (e) {
      setError(e);
    }
  }
  function reload() {
    setRefresh((x) => x + 1);
  }
  async function confirmDelete() {
    if (!remove) return;
    setBusy(true);
    setModalError(null);
    try {
      await api('/' + resource + '/' + remove.id, { method: 'DELETE' });
      setRemove(null);
      setMessage('Registro excluído com sucesso.');
      if (page > 0 && rows.length === 1) setPage(page - 1);
      else reload();
    } catch (e) {
      setModalError(e);
    } finally {
      setBusy(false);
    }
  }
  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (!password) return;
    setBusy(true);
    setModalError(null);
    try {
      await api('/usuarios/' + password.id + '/senha', {
        method: 'PUT',
        body: { senha: newPassword },
      });
      const self = password.id === user?.id;
      setPassword(null);
      setNewPassword('');
      if (self) logout();
      else setMessage('Senha alterada com sucesso.');
    } catch (e) {
      setModalError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Heading
        eyebrow={
          resource === 'usuarios' || resource === 'perfis' ? 'ADMINISTRAÇÃO' : 'SEU PORTFÓLIO'
        }
        title={t.title}
        description={
          !perm.equipe && resource === 'locacoes'
            ? 'Somente as locações vinculadas à sua conta.'
            : t.description
        }
        action={
          perm.write(resource) && (
            <button
              className="btn primary"
              onClick={() => {
                setMessage('');
                setForm({ row: null });
              }}
            >
              <Plus size={18} />
              Cadastrar {t.singular}
            </button>
          )
        }
      />
      <Success message={message} />
      <ErrorBox error={error} />
      <section className="panel resource-panel">
        {resource === 'imoveis' ? (
          <form
            className="filters"
            onSubmit={(e) => {
              e.preventDefault();
              setPage(0);
              setApplied({ ...filters });
            }}
          >
            <div className="filter-title">
              <SlidersHorizontal size={17} />
              Encontre um imóvel
            </div>
            <div className="filter-grid">
              <label>
                Tipo
                <input
                  aria-label="Filtrar por tipo"
                  placeholder="Casa, apartamento…"
                  value={filters.tipo}
                  onChange={(e) => setFilters({ ...filters, tipo: e.target.value })}
                />
              </label>
              <label>
                Cidade
                <input
                  aria-label="Filtrar por cidade"
                  placeholder="Em qual cidade?"
                  value={filters.cidade}
                  onChange={(e) => setFilters({ ...filters, cidade: e.target.value })}
                />
              </label>
              <label>
                Quartos
                <input
                  aria-label="Filtrar por quartos"
                  type="number"
                  min="0"
                  step="1"
                  placeholder="Todos"
                  value={filters.quartos}
                  onChange={(e) => setFilters({ ...filters, quartos: e.target.value })}
                />
              </label>
              <label>
                Ordenar
                <select
                  aria-label="Ordenar imóveis"
                  value={filters.order}
                  onChange={(e) => setFilters({ ...filters, order: e.target.value })}
                >
                  <option value="id:asc">Código crescente</option>
                  <option value="valorDiaria:asc">Menor diária</option>
                  <option value="valorDiaria:desc">Maior diária</option>
                  <option value="cidade:asc">Cidade A–Z</option>
                </select>
              </label>
              <button className="btn primary" type="submit">
                <Search size={17} />
                Filtrar
              </button>
              <button
                className="btn secondary"
                type="button"
                onClick={() => {
                  const clean = { tipo: '', cidade: '', quartos: '', order: 'id:asc' };
                  setFilters(clean);
                  setApplied(clean);
                  setPage(0);
                }}
              >
                Limpar
              </button>
            </div>
          </form>
        ) : (
          <div className="list-toolbar">
            <div className="search-box">
              <Search size={18} />
              <input
                aria-label={`Buscar em ${t.title}`}
                placeholder="Buscar nos registros…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <span className="muted">
              {visible.length} registro{visible.length !== 1 ? 's' : ''}
            </span>
          </div>
        )}
        <div className="table-caption">
          <span>{resource === 'imoveis' ? `${total} imóveis encontrados` : t.title}</span>
          <button type="button" className="text-link" onClick={reload} disabled={loading}>
            <RefreshCw size={14} />
            Atualizar
          </button>
        </div>
        {loading ? (
          <Loading />
        ) : error ? (
          <div className="empty">
            <p>Os dados não puderam ser carregados.</p>
            <button className="btn secondary" onClick={reload}>
              Tentar novamente
            </button>
          </div>
        ) : !visible.length ? (
          <Empty />
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Código</th>
                  {columns[resource].map((k) => (
                    <th key={k}>{labels[k]}</th>
                  ))}
                  <th className="actions-column">Ações</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.id}>
                    <td className="code">#{row.id}</td>
                    {columns[resource].map((k, i) => (
                      <td key={k}>
                        {k === 'ativo' ? (
                          <span className={'badge ' + (row[k] ? 'positive' : 'neutral')}>
                            {display(k, row[k])}
                          </span>
                        ) : i === 0 ? (
                          <strong>{display(k, row[k])}</strong>
                        ) : (
                          display(k, row[k])
                        )}
                      </td>
                    ))}
                    <td>
                      <div className="row-actions">
                        {resource === 'locacoes' ? (
                          <Link
                            className="icon-button"
                            aria-label={`Ver locação ${row.id}`}
                            to={'/locacoes/' + row.id}
                          >
                            <Eye size={17} />
                          </Link>
                        ) : (
                          <button
                            className="icon-button"
                            aria-label={`Ver registro ${row.id}`}
                            onClick={() => detail(row)}
                          >
                            <Eye size={17} />
                          </button>
                        )}
                        {perm.write(resource) && (
                          <button
                            className="icon-button"
                            aria-label={`Editar registro ${row.id}`}
                            onClick={() => edit(row)}
                          >
                            <Pencil size={16} />
                          </button>
                        )}
                        {resource === 'usuarios' && (
                          <button
                            className="icon-button"
                            aria-label={`Alterar senha do usuário ${row.id}`}
                            onClick={() => {
                              setPassword(row);
                              setNewPassword('');
                              setModalError(null);
                            }}
                          >
                            <KeyRound size={17} />
                          </button>
                        )}
                        {perm.admin && (
                          <button
                            className="icon-button danger-icon"
                            aria-label={`Excluir registro ${row.id}`}
                            onClick={() => {
                              setRemove(row);
                              setModalError(null);
                            }}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {resource === 'imoveis' && (
          <div className="pagination">
            <span>
              Página {pages ? page + 1 : 0} de {pages} · 6 por página
            </span>
            <div>
              <button
                className="btn secondary"
                disabled={loading || page === 0}
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft size={16} />
                Anterior
              </button>
              <button
                className="btn secondary"
                disabled={loading || page + 1 >= pages}
                onClick={() => setPage(page + 1)}
              >
                Próxima
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
      {!perm.admin && (
        <p className="permission-note">
          As ações disponíveis respeitam as permissões da sua conta.
        </p>
      )}
      {form && (
        <RecordForm
          resource={resource}
          row={form.row}
          choices={choices}
          imoveis={imoveis}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null);
            setMessage('Cadastro salvo com sucesso.');
            reload();
          }}
        />
      )}
      {view && (
        <Modal title={`Detalhes do ${t.singular} #${view.id}`} onClose={() => setView(null)}>
          <dl className="details-grid modal-content">
            {Object.entries(view)
              .filter(([k]) => labels[k])
              .map(([k, v]) => (
                <div key={k}>
                  <dt>{labels[k]}</dt>
                  <dd>{display(k, v)}</dd>
                </div>
              ))}
          </dl>
          <footer className="modal-footer">
            <button className="btn secondary" onClick={() => setView(null)}>
              Fechar
            </button>
          </footer>
        </Modal>
      )}
      {remove && (
        <Modal title="Excluir registro?" busy={busy} onClose={() => setRemove(null)}>
          <div className="modal-content">
            <ErrorBox error={modalError} />
            <p>
              Você está excluindo {t.singular} <strong>#{remove.id}</strong>. A exclusão é
              definitiva. Registros com vínculos podem impedir esta operação.
            </p>
          </div>
          <footer className="modal-footer">
            <button className="btn secondary" disabled={busy} onClick={() => setRemove(null)}>
              Cancelar
            </button>
            <button className="btn danger" disabled={busy} onClick={confirmDelete}>
              {busy ? 'Excluindo…' : 'Confirmar exclusão'}
            </button>
          </footer>
        </Modal>
      )}
      {password && (
        <Modal
          title={`Alterar senha de ${password.login}`}
          busy={busy}
          onClose={() => setPassword(null)}
        >
          <form onSubmit={changePassword}>
            <div className="modal-content">
              <ErrorBox error={modalError} />
              <label className="field">
                Nova senha
                <input
                  aria-label="Nova senha"
                  type="password"
                  required
                  minLength={8}
                  maxLength={64}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  disabled={busy}
                />
              </label>
              <p className="form-help">
                De 8 a 64 caracteres, até 72 bytes. Ao alterar sua própria senha, entre novamente.
              </p>
            </div>
            <footer className="modal-footer">
              <button
                type="button"
                className="btn secondary"
                disabled={busy}
                onClick={() => setPassword(null)}
              >
                Cancelar
              </button>
              <SaveButton busy={busy} label="Alterar senha" />
            </footer>
          </form>
        </Modal>
      )}
    </>
  );
}
