// simula o provedor de pagamento externo (PagaJa)
// a Raizes so pede o pagamento e recebe a resposta, nao ve dados do cartao

const CHAVE = 'pagaja:sandbox';
const TEMPO_LIMITE_MS = 6000;

function lerRegistro() { try { return JSON.parse(localStorage.getItem(CHAVE) || '{}'); } catch { return {}; } }
function gravarRegistro(r) { try { localStorage.setItem(CHAVE, JSON.stringify(r)); } catch { /* ok */ } }
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const MOTIVOS_RECUSA = {
  pix: 'O PIX expirou antes da confirmação do banco.',
  credito: 'Cartão recusado pelo banco emissor (saldo ou limite insuficiente).',
  debito: 'Cartão recusado pelo banco emissor (saldo insuficiente).',
};

/**
 * Solicita o pagamento ao provedor.
 * @param {object} req { chaveIdempotencia, valor, metodo, cenario: 'aprovar'|'recusar'|'sem-resposta' }
 * @returns {Promise<{status:'aprovado'|'recusado'|'timeout', transacao?, motivo?}>}
 */
export async function solicitarPagamento(req) {
  const registro = lerRegistro();
  // Idempotência: a mesma chave nunca gera uma segunda cobrança.
  if (registro[req.chaveIdempotencia]?.status === 'aprovado') return registro[req.chaveIdempotencia];

  const chamada = (async () => {
    await espera(1400 + Math.random() * 800);
    if (req.cenario === 'sem-resposta') {
      // O provedor processa, mas a resposta se perde no caminho (falha de rede).
      registro[req.chaveIdempotencia] = { status: 'aprovado', transacao: 'pj_' + Math.random().toString(36).slice(2, 10), valor: req.valor };
      gravarRegistro(registro);
      await espera(TEMPO_LIMITE_MS + 1000);
      return null;
    }
    const resp = req.cenario === 'recusar'
      ? { status: 'recusado', motivo: MOTIVOS_RECUSA[req.metodo] || 'Pagamento não autorizado.' }
      : { status: 'aprovado', transacao: 'pj_' + Math.random().toString(36).slice(2, 10), valor: req.valor };
    registro[req.chaveIdempotencia] = resp;
    gravarRegistro(registro);
    return resp;
  })();

  const limite = espera(TEMPO_LIMITE_MS).then(() => ({ status: 'timeout' }));
  const r = await Promise.race([chamada, limite]);
  return r || { status: 'timeout' };
}

/** Consulta o resultado de uma solicitação (conciliação após timeout). */
export async function consultarPagamento(chaveIdempotencia) {
  await espera(900);
  return lerRegistro()[chaveIdempotencia] || { status: 'nao-encontrado' };
}

export const TEMPO_LIMITE = TEMPO_LIMITE_MS;
