import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, LoaderCircle, X, Inbox } from 'lucide-react';
import { ApiError } from '../services/api';
import type { Campo, Formulario } from '../types';

export function ErrorBox({ error }: { error: unknown }) {
  if (!error) return null;
  const e = error instanceof Error ? error : new Error(String(error));
  return (
    <div className="notice error" role="alert">
      <AlertCircle size={19} />
      <div>
        <strong>
          {e instanceof ApiError && e.status
            ? `Não foi possível concluir (${e.status})`
            : 'Confira os dados'}
        </strong>
        <p>{e.message}</p>
      </div>
    </div>
  );
}
export function Success({ message }: { message: string }) {
  return message ? (
    <div className="notice success" role="status">
      <CheckCircle2 size={19} />
      {message}
    </div>
  ) : null;
}
export function Loading() {
  return (
    <div className="empty" role="status">
      <LoaderCircle className="animate-spin" size={25} /> Carregando os dados…
    </div>
  );
}
export function Empty({ text = 'Nenhum registro encontrado.' }: { text?: string }) {
  return (
    <div className="empty">
      <Inbox size={30} />
      <strong>{text}</strong>
      <span>Os registros aparecerão aqui quando estiverem disponíveis.</span>
    </div>
  );
}
export function Heading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        <p className="muted">{description}</p>
      </div>
      {action}
    </div>
  );
}
export function Modal({
  title,
  children,
  onClose,
  busy = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  busy?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      className="modal"
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      <header>
        <div>
          <p className="eyebrow">MORADA · GESTÃO</p>
          <h2 id={id}>{title}</h2>
        </div>
        <button
          type="button"
          className="icon-button"
          aria-label="Fechar janela"
          onClick={onClose}
          disabled={busy}
        >
          <X size={22} />
        </button>
      </header>
      {children}
    </dialog>
  );
}
export function FormField({
  field,
  value,
  onChange,
  error,
}: {
  field: Campo;
  value: Formulario[string] | undefined;
  onChange: (v: Formulario[string]) => void;
  error?: string;
}) {
  const id = useId();
  const f = field;
  const attrs = {
    id,
    name: f.key,
    required: f.required,
    disabled: f.disabled,
    'aria-invalid': !!error,
    'aria-describedby': f.hint || error ? id + '-help' : undefined,
  };
  return (
    <div className={f.type === 'textarea' || f.type === 'perfis' ? 'field col-span-full' : 'field'}>
      {f.type !== 'checkbox' && (
        <label htmlFor={id}>
          {f.label}
          {f.required && <span aria-hidden="true"> *</span>}
        </label>
      )}
      {f.type === 'select' ? (
        <select {...attrs} value={String(value ?? '')} onChange={(e) => onChange(e.target.value)}>
          <option value="">Selecione</option>
          {f.options?.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      ) : f.type === 'textarea' ? (
        <textarea
          {...attrs}
          rows={3}
          maxLength={f.maxLength}
          value={String(value ?? '')}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : f.type === 'perfis' ? (
        <fieldset id={id} className="check-group" aria-label={f.label}>
          {f.options?.map((o) => (
            <label key={o.value} className="check-label">
              <input
                type="checkbox"
                checked={Array.isArray(value) && value.includes(o.value)}
                onChange={(e) =>
                  onChange(
                    e.target.checked
                      ? [...(Array.isArray(value) ? value : []), o.value]
                      : (Array.isArray(value) ? value : []).filter((v) => v !== o.value),
                  )
                }
              />
              {o.label}
            </label>
          ))}
        </fieldset>
      ) : f.type === 'checkbox' ? (
        <label className="check-label" htmlFor={id}>
          <input
            {...attrs}
            type="checkbox"
            checked={!!value}
            onChange={(e) => onChange(e.target.checked)}
          />
          {f.label}
        </label>
      ) : (
        <input
          {...attrs}
          type={f.type || 'text'}
          min={f.min}
          max={f.max}
          step={f.step}
          pattern={f.pattern}
          minLength={f.minLength}
          maxLength={f.maxLength}
          autoComplete={f.type === 'password' ? 'new-password' : undefined}
          value={String(value ?? '')}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {(error || f.hint) && (
        <small id={id + '-help'} className={error ? 'field-error' : 'muted'}>
          {error || f.hint}
        </small>
      )}
    </div>
  );
}
export function SaveButton({ busy, label = 'Salvar cadastro' }: { busy: boolean; label?: string }) {
  return (
    <button className="btn primary" type="submit" disabled={busy}>
      {busy ? <LoaderCircle size={17} className="animate-spin" /> : <CheckCircle2 size={17} />}{' '}
      {busy ? 'Salvando…' : label}
    </button>
  );
}
export function Arrow() {
  return <ArrowRight size={18} />;
}
