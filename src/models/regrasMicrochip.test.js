import {
  avisoMicrochip,
  confirmacaoTrocaMicrochip,
  digitosMicrochip,
  formatarMicrochip,
  mascararMicrochip,
} from './regrasMicrochip';

describe('microchip', () => {
  test('digitosMicrochip tira espaços, pontos e traços', () => {
    expect(digitosMicrochip('985.112-004 567 890')).toBe('985112004567890');
    expect(digitosMicrochip(null)).toBe('');
  });

  test('mascararMicrochip agrupa de 3 em 3 enquanto digita e para em 15 dígitos', () => {
    expect(mascararMicrochip('9')).toBe('9');
    expect(mascararMicrochip('9851')).toBe('985 1');
    expect(mascararMicrochip('985112004567890')).toBe('985 112 004 567 890');
    expect(mascararMicrochip('9851120045678901234')).toBe('985 112 004 567 890');
    expect(mascararMicrochip('')).toBe('');
  });

  test('formatarMicrochip mostra em grupos o número salvo sem espaços', () => {
    expect(formatarMicrochip('985112004567890')).toBe('985 112 004 567 890');
    expect(formatarMicrochip(' 985 112 004 567 890 ')).toBe('985 112 004 567 890');
    expect(formatarMicrochip('1234567890')).toBe('123 456 789 0');
  });

  test('formatarMicrochip não mexe em número com letras (chip antigo)', () => {
    expect(formatarMicrochip('AVID*012*345*678')).toBe('AVID*012*345*678');
    expect(formatarMicrochip('')).toBe('');
  });

  test('avisoMicrochip só avisa quando está preenchido e não tem 15 dígitos', () => {
    expect(avisoMicrochip('')).toBeNull();
    expect(avisoMicrochip('   ')).toBeNull();
    expect(avisoMicrochip('985 112 004 567 890')).toBeNull();
    expect(avisoMicrochip('985 112 004')).toBe(
      'O número tem 9 dígitos. O padrão atual é 15, mas chips antigos podem ter 9 ou 10: confira na carteirinha antes de salvar.',
    );
    expect(avisoMicrochip('7')).toMatch(/^O número tem 1 dígito\./);
  });
});

describe('confirmacaoTrocaMicrochip', () => {
  test('não pergunta no primeiro cadastro do número nem quando só mudam os espaços', () => {
    expect(confirmacaoTrocaMicrochip('', '985 112 004 567 890')).toBeNull();
    expect(confirmacaoTrocaMicrochip(undefined, '985 112 004 567 890')).toBeNull();
    expect(confirmacaoTrocaMicrochip('985112004567890', '985 112 004 567 890')).toBeNull();
  });

  test('pergunta ao trocar um número salvo, mostrando o antes e o agora', () => {
    const c = confirmacaoTrocaMicrochip('985112004567890', '985 112 004 567 891');
    expect(c.titulo).toBe('Alterar o número do microchip?');
    expect(c.mensagem).toMatch(/^Antes: 985 112 004 567 890\nAgora: 985 112 004 567 891\n\n/);
    expect(c.mensagem).not.toMatch(/chips antigos/);
  });

  test('pergunta ao apagar o número e repete o aviso quando o novo não tem 15 dígitos', () => {
    expect(confirmacaoTrocaMicrochip('985 112 004 567 890', '').mensagem).toMatch(
      /Agora: nenhum \(o número será apagado\)/,
    );
    expect(confirmacaoTrocaMicrochip('985 112 004 567 890', '985 112 004').mensagem).toMatch(
      /O número tem 9 dígitos\. .*chips antigos podem ter 9 ou 10/,
    );
  });
});
