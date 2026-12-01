/**
 * Número do microchip. O padrão (ISO 11784/11785, usado no Brasil) tem 15 dígitos; chips antigos
 * podem ter outro tamanho, por isso um número diferente só gera um aviso, sem impedir de salvar.
 */
export const DIGITOS_MICROCHIP = 15;

/** Só os dígitos do número. */
export function digitosMicrochip(texto) {
  return String(texto ?? '').replace(/\D/g, '');
}

/** Agrupa de 3 em 3: "985112004567890" vira "985 112 004 567 890". */
function agrupar(digitos) {
  return digitos.replace(/(\d{3})(?=\d)/g, '$1 ');
}

/** Máscara enquanto digita: só números, até 15, separados em grupos de 3. */
export function mascararMicrochip(texto) {
  return agrupar(digitosMicrochip(texto).slice(0, DIGITOS_MICROCHIP));
}

/**
 * Para mostrar: um número só de dígitos fica em grupos de 3; qualquer outro formato (com letras,
 * de um chip antigo) aparece como foi escrito.
 */
export function formatarMicrochip(texto) {
  const limpo = String(texto ?? '').trim();
  if (!/^[\d\s.-]+$/.test(limpo)) return limpo;
  return agrupar(digitosMicrochip(limpo));
}

/** Dica do campo quando o número está vazio ou com 15 dígitos. */
export const DICA_MICROCHIP =
  'Os 15 dígitos da carteirinha ou do certificado do chip. Chips antigos podem ter 9 ou 10 dígitos.';

/** Aviso quando o número preenchido não tem 15 dígitos; null quando está vazio ou certo. */
export function avisoMicrochip(texto) {
  const n = digitosMicrochip(texto).length;
  if (String(texto ?? '').trim() === '' || n === DIGITOS_MICROCHIP) return null;
  const tem = n === 1 ? '1 dígito' : `${n} dígitos`;
  return `O número tem ${tem}. O padrão atual é ${DIGITOS_MICROCHIP}, mas chips antigos podem ter 9 ou 10: confira na carteirinha antes de salvar.`;
}

/** Compara sem espaços nem pontos: "985112..." e "985 112 ..." são o mesmo número. */
function normalizar(texto) {
  return String(texto ?? '').replace(/[\s.-]/g, '').toUpperCase();
}

/**
 * Pergunta antes de trocar um número que já estava salvo (apagar também conta), pois é ele que
 * identifica o pet se ele se perder. null quando não havia número ou ele não mudou.
 * @returns {{ titulo: string, mensagem: string } | null}
 */
export function confirmacaoTrocaMicrochip(antes, depois) {
  if (normalizar(antes) === '' || normalizar(antes) === normalizar(depois)) return null;
  const novo = normalizar(depois) === '' ? 'nenhum (o número será apagado)' : formatarMicrochip(depois);
  const aviso = avisoMicrochip(depois);
  return {
    titulo: 'Alterar o número do microchip?',
    mensagem:
      `Antes: ${formatarMicrochip(antes)}\nAgora: ${novo}\n\n` +
      'É esse número que identifica o pet se ele se perder. Confira com a carteirinha antes de alterar.' +
      (aviso ? `\n\n${aviso}` : ''),
  };
}
