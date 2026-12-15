export interface Usuario {
  id: number;
  login: string;
  nome: string;
  ativo: boolean;
  idCliente: number | null;
  perfis: string[];
}
export interface Cliente {
  id: number;
  nomeCliente: string;
  telefone: string;
  email: string;
  cpf?: string;
  dtNascimento?: string;
}
export interface Imovel {
  id: number;
  tipoImovel: string;
  endereco: string;
  cep: string;
  dormitorios: number;
  banheiros: number;
  suites: number;
  metragem: number;
  valorAluguelSug: number;
  cidade: string;
  valorDiaria: number;
  obs: string | null;
}
export interface Locacao {
  id: number;
  idImovel: number;
  idInquilino: number;
  ativo: boolean;
  dataInicio: string;
  dataFim: string;
  diaVencimento: number;
  percMulta: number;
  valorAluguel: number;
  quantidadeDiarias: number;
  valorDiariaAplicada: number;
  obs: string | null;
}
export interface Aluguel {
  id: number;
  idLocacao: number;
  dtVencimento: string;
  valorPago: number;
  obs: string | null;
}
export interface Perfil {
  id: number;
  nome: string;
  descricao: string;
}
export interface Pagina<T> {
  content: T[];
  number: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
export type Recurso = 'clientes' | 'imoveis' | 'locacoes' | 'alugueis' | 'usuarios' | 'perfis';
export type Registro = Record<string, unknown> & { id: number };
export type Formulario = Record<string, string | boolean | string[]>;
export interface Opcao {
  value: string;
  label: string;
}
export interface Campo {
  key: string;
  label: string;
  type?:
    | 'text'
    | 'email'
    | 'number'
    | 'date'
    | 'password'
    | 'textarea'
    | 'select'
    | 'checkbox'
    | 'perfis';
  required?: boolean;
  min?: number;
  max?: number;
  step?: string;
  maxLength?: number;
  minLength?: number;
  pattern?: string;
  hint?: string;
  options?: Opcao[];
  disabled?: boolean;
}
