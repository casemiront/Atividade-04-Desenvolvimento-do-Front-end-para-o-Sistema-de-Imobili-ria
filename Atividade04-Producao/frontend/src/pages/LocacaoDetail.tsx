import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import { api } from '../services/api';
import type { Locacao } from '../types';
import { Heading, Loading, ErrorBox } from '../components/ui';
import { date, money } from '../utils/format';
export function LocacaoDetail() {
  const { id } = useParams();
  const [data, setData] = useState<Locacao | null>(null);
  const [error, setError] = useState<unknown>(null);
  useEffect(() => {
    const c = new AbortController();
    setData(null);
    setError(null);
    api<Locacao>('/locacoes/' + encodeURIComponent(id || ''), { signal: c.signal })
      .then(setData)
      .catch((e) => {
        if (!c.signal.aborted) setError(e);
      });
    return () => c.abort();
  }, [id]);
  return (
    <>
      <Link className="text-link mb-6" to="/locacoes">
        <ArrowLeft size={16} />
        Voltar às locações
      </Link>
      <Heading
        title={`Locação #${id}`}
        description="Detalhes do contrato e do período reservado."
      />
      <ErrorBox error={error} />
      {!error && !data && <Loading />}
      {data && (
        <section className="panel">
          <div className="panel-title">
            <h2>Dados da locação</h2>
            <span className={'badge ' + (data.ativo ? 'positive' : 'neutral')}>
              {data.ativo ? 'Confirmada' : 'Cancelada'}
            </span>
          </div>
          <dl className="details-grid">
            <div>
              <dt>Imóvel</dt>
              <dd>#{data.idImovel}</dd>
            </div>
            <div>
              <dt>Cliente</dt>
              <dd>#{data.idInquilino}</dd>
            </div>
            <div>
              <dt>Entrada</dt>
              <dd>{date(data.dataInicio)}</dd>
            </div>
            <div>
              <dt>Saída</dt>
              <dd>{date(data.dataFim)}</dd>
            </div>
            <div>
              <dt>Diárias</dt>
              <dd>{data.quantidadeDiarias}</dd>
            </div>
            <div>
              <dt>Diária contratada</dt>
              <dd>{money(data.valorDiariaAplicada)}</dd>
            </div>
            <div>
              <dt>Valor contratado</dt>
              <dd className="total-value">{money(data.valorAluguel)}</dd>
            </div>
            <div>
              <dt>Multa</dt>
              <dd>{data.percMulta}%</dd>
            </div>
            <div>
              <dt>Dia do vencimento</dt>
              <dd>{data.diaVencimento}</dd>
            </div>
            <div className="col-span-full">
              <dt>Observações</dt>
              <dd>{data.obs || 'Sem observações.'}</dd>
            </div>
          </dl>
        </section>
      )}
    </>
  );
}
