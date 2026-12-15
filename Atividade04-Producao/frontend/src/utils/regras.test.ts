import { describe, it, expect } from 'vitest';
import { validCpf, days } from './format';
import { fields, payload, validate } from '../pages/config';
const choices = { clientes: [], imoveis: [], locacoes: [], perfis: [] };
describe('Validações e contrato com a API', () => {
  it('valida dígitos do CPF e rejeita sequências repetidas', () => {
    expect(validCpf('11144477735')).toBe(true);
    expect(validCpf('11111111111')).toBe(false);
    expect(validCpf('11144477736')).toBe(false);
  });
  it('calcula dias sem incluir a saída ou depender de horário de verão', () => {
    expect(days('2027-02-27', '2027-03-02')).toBe(3);
    expect(days('2027-01-10', '2027-01-10')).toBe(0);
  });
  it('bloqueia período invertido no formulário', () => {
    expect(
      validate('locacoes', { dataInicio: '2027-02-03', dataFim: '2027-02-01' }),
    ).toHaveProperty('dataFim');
  });
  it('não envia IDs gerados nem valores calculados na locação', () => {
    const body = payload(
      'locacoes',
      false,
      {
        id: '55',
        idImovel: '3',
        idInquilino: '1',
        ativo: true,
        dataInicio: '2027-02-01',
        dataFim: '2027-02-04',
        diaVencimento: '10',
        percMulta: '2',
        valorAluguel: '1',
      },
      fields('locacoes', false, choices, true),
    );
    expect(body).not.toHaveProperty('id');
    expect(body).not.toHaveProperty('valorAluguel');
    expect(body.idImovel).toBe(3);
    expect(body.ativo).toBe(true);
  });
  it('exige vínculo e pelo menos um perfil para o usuário', () => {
    expect(validate('usuarios', { perfis: ['CLIENTE'], idCliente: '' })).toHaveProperty(
      'idCliente',
    );
    expect(validate('usuarios', { perfis: [] })).toHaveProperty('perfis');
  });
  it('preserva espaços da senha e omite senha na edição comum', () => {
    const v = {
      login: 'novo',
      nome: 'Nome',
      senha: ' senha@123 ',
      ativo: true,
      perfis: ['ADMIN'],
      idCliente: '',
    };
    expect(payload('usuarios', false, v, fields('usuarios', false, choices, true)).senha).toBe(
      ' senha@123 ',
    );
    expect(
      payload('usuarios', true, v, fields('usuarios', true, choices, true)),
    ).not.toHaveProperty('senha');
  });
  it('rejeita senha que excede limite de bytes do BCrypt', () => {
    expect(validate('usuarios', { perfis: ['ADMIN'], senha: 'á'.repeat(40) })).toHaveProperty(
      'senha',
    );
  });
});
