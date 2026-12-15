import type { Campo, Formulario, Recurso, Registro, Opcao, Usuario } from '../types';
import { validCpf, today, days } from '../utils/format';
export const titles: Record<Recurso, { title: string; singular: string; description: string }> = {
  imoveis: {
    title: 'Imóveis',
    singular: 'imóvel',
    description: 'Encontre o imóvel certo. Organize endereços, características e valores.',
  },
  clientes: {
    title: 'Clientes',
    singular: 'cliente',
    description: 'Pessoas, contatos e os próximos bons negócios.',
  },
  locacoes: {
    title: 'Locações',
    singular: 'locação',
    description: 'Acompanhe reservas, períodos e os valores de cada contrato.',
  },
  alugueis: {
    title: 'Aluguéis',
    singular: 'aluguel',
    description: 'Consulte vencimentos e mantenha os pagamentos organizados.',
  },
  usuarios: {
    title: 'Usuários',
    singular: 'usuário',
    description: 'Gerencie as contas e as permissões de acesso ao sistema.',
  },
  perfis: {
    title: 'Perfis de acesso',
    singular: 'perfil',
    description: 'Organize os papéis associados às contas da imobiliária.',
  },
};
const text = (key: string, label: string, maxLength = 255): Campo => ({
  key,
  label,
  required: true,
  maxLength,
});
const number = (key: string, label: string, min = 0, max = 2147483647, step = '1'): Campo => ({
  key,
  label,
  type: 'number',
  required: true,
  min,
  max,
  step,
});
const obs: Campo = { key: 'obs', label: 'Observações', type: 'textarea', maxLength: 2000 };
export interface Choices {
  clientes: Opcao[];
  imoveis: Opcao[];
  locacoes: Opcao[];
  perfis: Opcao[];
}
export function fields(
  resource: Recurso,
  editing: boolean,
  choices: Choices,
  equipe: boolean,
): Campo[] {
  switch (resource) {
    case 'clientes':
      return [
        text('nomeCliente', 'Nome completo'),
        { ...text('cpf', 'CPF', 11), pattern: '[0-9]{11}', hint: '11 dígitos, sem pontuação.' },
        {
          ...text('telefone', 'Telefone', 12),
          pattern: '[0-9]{10,12}',
          hint: 'DDD + número, somente dígitos.',
        },
        { ...text('email', 'E-mail', 100), type: 'email' },
        { key: 'dtNascimento', label: 'Data de nascimento', type: 'date', required: true },
      ];
    case 'imoveis':
      return [
        text('tipoImovel', 'Tipo do imóvel', 50),
        text('endereco', 'Endereço'),
        text('cidade', 'Cidade', 100),
        { ...text('cep', 'CEP', 8), pattern: '[0-9]{8}', hint: '8 dígitos, sem pontuação.' },
        number('dormitorios', 'Quartos'),
        number('banheiros', 'Banheiros'),
        number('suites', 'Suítes'),
        number('metragem', 'Área (m²)', 1),
        number('valorDiaria', 'Diária (R$)', 0.01, 9999999999.99, '0.01'),
        {
          ...number('valorAluguelSug', 'Aluguel sugerido (R$)', 0.01, 9999999999.99, '0.01'),
          hint: 'Referência do cadastro. As locações são calculadas por diária.',
        },
        obs,
      ];
    case 'locacoes':
      return [
        {
          key: 'idImovel',
          label: 'Imóvel',
          type: 'select',
          required: true,
          options: choices.imoveis,
        },
        {
          key: 'idInquilino',
          label: 'Cliente',
          type: 'select',
          required: true,
          options: choices.clientes,
          disabled: !equipe,
        },
        { key: 'dataInicio', label: 'Entrada', type: 'date', required: true },
        { key: 'dataFim', label: 'Saída', type: 'date', required: true },
        number('diaVencimento', 'Dia do vencimento', 1, 31),
        number('percMulta', 'Multa (%)', 0, 100, '0.01'),
        { key: 'ativo', label: 'Locação confirmada (ocupa o imóvel)', type: 'checkbox' },
        obs,
      ];
    case 'alugueis':
      return [
        {
          key: 'idLocacao',
          label: 'Locação',
          type: 'select',
          required: true,
          options: choices.locacoes,
        },
        { key: 'dtVencimento', label: 'Vencimento', type: 'date', required: true },
        number('valorPago', 'Valor pago (R$)', 0, 9999999999.99, '0.01'),
        obs,
      ];
    case 'usuarios':
      return [
        ...(editing
          ? []
          : [
              {
                ...text('login', 'Login', 60),
                pattern: '[a-z0-9._\\-]{3,60}',
                hint: '3 a 60 caracteres: minúsculas, números, ponto, hífen ou sublinhado.',
              },
              {
                key: 'senha',
                label: 'Senha',
                type: 'password',
                required: true,
                minLength: 8,
                maxLength: 64,
              } as Campo,
            ]),
        text('nome', 'Nome', 100),
        {
          key: 'idCliente',
          label: 'Cliente vinculado',
          type: 'select',
          options: choices.clientes,
          hint: 'Obrigatório quando houver perfil CLIENTE.',
        },
        { key: 'perfis', label: 'Perfis', type: 'perfis', options: choices.perfis },
        { key: 'ativo', label: 'Conta ativa', type: 'checkbox' },
      ];
    case 'perfis':
      return [
        {
          ...text('nome', 'Nome do perfil', 40),
          pattern: '[A-Z][A-Z_]{2,39}',
          hint: '3 a 40 letras maiúsculas ou sublinhado; comece com uma letra.',
        },
        text('descricao', 'Descrição', 200),
      ];
  }
}
export function initial(resource: Recurso, row: Registro | null, user: Usuario | null): Formulario {
  const defaults: Formulario = {
    ativo: true,
    dormitorios: '0',
    banheiros: '0',
    suites: '0',
    percMulta: '2',
    diaVencimento: '10',
    valorPago: '0',
    perfis: [],
    idInquilino: user?.idCliente ? String(user.idCliente) : '',
  };
  if (row)
    for (const [key, value] of Object.entries(row))
      defaults[key] = Array.isArray(value)
        ? value.map(String)
        : typeof value === 'boolean'
          ? value
          : value == null
            ? ''
            : String(value);
  if (resource === 'usuarios') defaults.senha = '';
  return defaults;
}
export function validate(resource: Recurso, v: Formulario): Record<string, string> {
  const errors: Record<string, string> = {};
  const str = (k: string) => String(v[k] ?? '');
  if (resource === 'clientes') {
    if (!validCpf(str('cpf'))) errors.cpf = 'Informe um CPF válido, com 11 dígitos.';
    if (str('dtNascimento') >= today())
      errors.dtNascimento = 'A data de nascimento deve ser anterior a hoje.';
  }
  if (resource === 'locacoes' && !(days(str('dataInicio'), str('dataFim')) > 0))
    errors.dataFim = 'A saída deve ser posterior à entrada.';
  if (resource === 'usuarios') {
    if (!Array.isArray(v.perfis) || !v.perfis.length)
      errors.perfis = 'Selecione pelo menos um perfil.';
    if (Array.isArray(v.perfis) && v.perfis.includes('CLIENTE') && !v.idCliente)
      errors.idCliente = 'Vincule um cliente para usar o perfil CLIENTE.';
    if (new TextEncoder().encode(str('senha')).length > 72)
      errors.senha = 'A senha ultrapassa 72 bytes. Use menos caracteres.';
  }
  return errors;
}
export function payload(
  resource: Recurso,
  editing: boolean,
  v: Formulario,
  fs: Campo[],
): Record<string, unknown> {
  const numeric = new Set([
    'idImovel',
    'idInquilino',
    'idCliente',
    'idLocacao',
    'diaVencimento',
    'percMulta',
  ]);
  const body: Record<string, unknown> = {};
  for (const f of fs) {
    const value = v[f.key];
    body[f.key] =
      f.type === 'number' || numeric.has(f.key)
        ? value === '' || value === undefined
          ? null
          : Number(value)
        : f.type === 'checkbox'
          ? !!value
          : f.type === 'perfis'
            ? value || []
            : String(value ?? '').trim();
  }
  if (resource === 'usuarios' && editing) {
    delete body.login;
    delete body.senha;
  }
  // Senhas não são aparadas: espaços podem fazer parte da credencial.
  if (resource === 'usuarios' && !editing) body.senha = String(v.senha ?? '');
  return body;
}
export const labels: Record<string, string> = {
  id: 'Código',
  nomeCliente: 'Nome',
  telefone: 'Telefone',
  email: 'E-mail',
  tipoImovel: 'Tipo',
  endereco: 'Endereço',
  cidade: 'Cidade',
  cep: 'CEP',
  dormitorios: 'Quartos',
  banheiros: 'Banheiros',
  suites: 'Suítes',
  metragem: 'Área (m²)',
  valorDiaria: 'Diária',
  valorAluguelSug: 'Aluguel sugerido',
  obs: 'Observações',
  idImovel: 'Imóvel',
  idInquilino: 'Cliente',
  ativo: 'Situação',
  dataInicio: 'Entrada',
  dataFim: 'Saída',
  diaVencimento: 'Dia do vencimento',
  percMulta: 'Multa (%)',
  valorAluguel: 'Valor contratado',
  quantidadeDiarias: 'Diárias',
  valorDiariaAplicada: 'Diária contratada',
  idLocacao: 'Locação',
  dtVencimento: 'Vencimento',
  valorPago: 'Valor pago',
  login: 'Login',
  nome: 'Nome',
  perfis: 'Perfis',
  idCliente: 'Cliente vinculado',
  descricao: 'Descrição',
};
export const columns: Record<Recurso, string[]> = {
  clientes: ['nomeCliente', 'telefone', 'email'],
  imoveis: ['endereco', 'cidade', 'dormitorios', 'valorDiaria'],
  locacoes: ['idImovel', 'idInquilino', 'dataInicio', 'dataFim', 'valorAluguel', 'ativo'],
  alugueis: ['idLocacao', 'dtVencimento', 'valorPago'],
  usuarios: ['nome', 'login', 'perfis', 'ativo'],
  perfis: ['nome', 'descricao'],
};
