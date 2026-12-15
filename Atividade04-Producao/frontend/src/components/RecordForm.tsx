import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth, permissions } from '../auth/AuthContext';
import { api, ApiError } from '../services/api';
import type { Imovel, Recurso, Registro } from '../types';
import { fields, initial, validate, payload } from '../pages/config';
import type { Choices } from '../pages/config';
import { Modal, FormField, SaveButton, ErrorBox } from './ui';
import { days, money } from '../utils/format';

export function RecordForm({
  resource,
  row,
  choices,
  imoveis,
  onClose,
  onSaved,
}: {
  resource: Recurso;
  row: Registro | null;
  choices: Choices;
  imoveis: Imovel[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { user } = useAuth();
  const { equipe } = permissions(user);
  const [values, setValues] = useState(() => initial(resource, row, user));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fs = fields(resource, !!row, choices, equipe);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const errs = validate(resource, values);
    setErrors(errs);
    setError(null);
    if (Object.keys(errs).length) {
      setError(new Error('Revise os campos destacados antes de salvar.'));
      return;
    }
    setBusy(true);
    try {
      await api('/' + resource + (row ? '/' + row.id : ''), {
        method: row ? 'PUT' : 'POST',
        body: payload(resource, !!row, values, fs),
      });
      onSaved();
    } catch (e) {
      setError(e);
      if (e instanceof ApiError) setErrors(e.campos);
    } finally {
      setBusy(false);
    }
  }
  const n = days(String(values.dataInicio), String(values.dataFim));
  const same =
    !!row &&
    String(row.idImovel) === values.idImovel &&
    row.dataInicio === values.dataInicio &&
    row.dataFim === values.dataFim;
  const price = same
    ? Number(row?.valorDiariaAplicada)
    : imoveis.find((i) => String(i.id) === values.idImovel)?.valorDiaria;
  const name = {
    clientes: 'cliente',
    imoveis: 'imóvel',
    locacoes: 'locação',
    alugueis: 'aluguel',
    usuarios: 'usuário',
    perfis: 'perfil',
  }[resource];
  return (
    <Modal title={`${row ? 'Editar' : 'Cadastrar'} ${name}`} onClose={onClose} busy={busy}>
      <form onSubmit={submit}>
        <div className="modal-content">
          <ErrorBox error={error} />
          <p className="form-help">Os campos com * são obrigatórios.</p>
          <fieldset disabled={busy} className="form-grid">
            {fs.map((f) => (
              <FormField
                key={f.key}
                field={f}
                value={values[f.key]}
                error={errors[f.key]}
                onChange={(v) => setValues({ ...values, [f.key]: v })}
              />
            ))}
          </fieldset>
          {resource === 'locacoes' && (
            <div className="estimate">
              <span>Previsão da locação</span>
              <strong>
                {n > 0 && price !== undefined
                  ? `${n} diária${n > 1 ? 's' : ''} · ${money(n * price)}`
                  : 'Selecione o imóvel e o período'}
              </strong>
              <small>
                A data de saída não conta como diária. O servidor confirma o valor e a
                disponibilidade ao salvar.
              </small>
            </div>
          )}
        </div>
        <footer className="modal-footer">
          <button type="button" className="btn secondary" disabled={busy} onClick={onClose}>
            Cancelar
          </button>
          <SaveButton busy={busy} />
        </footer>
      </form>
    </Modal>
  );
}
