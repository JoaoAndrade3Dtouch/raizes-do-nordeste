// regras de negocio (testes em tests/tests.html)
import { PRODUTOS, UNIDADES, PROMOCOES, NIVEIS, RECOMPENSAS } from './data.js';

export const arred = (v) => Math.round(v * 100) / 100;
export const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function unidade(id) { return UNIDADES.find((u) => u.id === id); }
export function produto(id) { return PRODUTOS.find((p) => p.id === id); }

export function precoNaUnidade(p, u) {
  return arred(p.preco * (u?.fatorPreco ?? 1));
}

// Situação de um produto numa unidade: disponível ou o motivo exato de não estar.
export function situacao(p, u, ctx) {
  if (p.sazonal === 'junino' && !ctx.junino) return { ok: false, motivo: 'Volta na temporada junina' };
  if (p.indisponivelEm?.includes(u.id)) return { ok: false, motivo: 'Não servido nesta unidade' };
  if (p.exige === 'completa' && u.formato !== 'completa') return { ok: false, motivo: 'Só em unidades com cozinha completa' };
  if (ctx.desativados?.[u.id]?.includes(p.id)) return { ok: false, motivo: 'Indisponível hoje' };
  const est = ctx.estoque?.[u.id]?.[p.id];
  if (est === 0) return { ok: false, motivo: 'Esgotado nesta unidade' };
  return { ok: true, ultimas: typeof est === 'number' && est <= 5 ? est : null };
}

export function cardapio(unidadeId, ctx) {
  const u = unidade(unidadeId);
  if (!u) return [];
  return PRODUTOS
    .filter((p) => !(p.sazonal && !ctx.junino && ctx.ocultarSazonal))
    .map((p) => ({ ...p, precoUnidade: precoNaUnidade(p, u), situacao: situacao(p, u, ctx), variacao: p.variacoes?.[u.id] }));
}

export function nivelPorPontos(pontosAcumulados) {
  return [...NIVEIS].reverse().find((n) => pontosAcumulados >= n.min);
}

export function proximoNivel(pontosAcumulados) {
  return NIVEIS.find((n) => n.min > pontosAcumulados) || null;
}

// Valida cupom e devolve o desconto. ctx: { canal, usuario, pedidosPagos, junino, consentimentos }
export function aplicarCupom(codigo, itens, unidadeId, ctx) {
  const cod = (codigo || '').trim().toUpperCase();
  if (!cod) return { ok: false, erro: 'Digite o código do cupom.' };
  const promo = PROMOCOES.find((p) => p.cupom === cod);
  if (!promo) return { ok: false, erro: `O cupom ${cod} não existe. Confira as letras ou veja as promoções ativas.` };
  if (!promo.canais.includes(ctx.canal)) return { ok: false, erro: 'Este cupom não vale neste canal de atendimento.' };
  const u = unidade(unidadeId);
  const linhas = itens.map((i) => ({ ...i, p: produto(i.produtoId) }));
  if (promo.regra === 'primeiro-pedido') {
    if (!ctx.usuario) return { ok: false, erro: 'Entre na sua conta para usar este cupom.' };
    if (ctx.pedidosPagos > 0) return { ok: false, erro: 'Este cupom vale só no primeiro pedido da conta.' };
  }
  if (promo.regra === 'temporada-junina' && !ctx.junino) return { ok: false, erro: 'Este cupom só vale durante a temporada junina.' };
  if (promo.regra === 'aniversariante') {
    if (!ctx.usuario) return { ok: false, erro: 'Entre na sua conta para usar este cupom.' };
    if (!ctx.consentimentos?.perfil || !ctx.usuario.nascimento) return { ok: false, erro: 'Para usar este cupom, autorize ofertas personalizadas e informe a data de nascimento na Central de privacidade.' };
    const mes = Number(ctx.usuario.nascimento.split('-')[1]);
    if (mes !== (ctx.hoje || new Date()).getMonth() + 1) return { ok: false, erro: 'Este cupom vale só no mês do seu aniversário.' };
  }
  let desconto = 0;
  if (promo.tipo === 'percentual') {
    desconto = subtotal(itens, unidadeId) * promo.valor / 100;
  } else if (promo.tipo === 'leve2pague1') {
    const l = linhas.find((x) => x.produtoId === promo.produto);
    if (!l || l.qtd < 2) return { ok: false, erro: 'Adicione 2 cafés passados à sacola para usar este cupom.' };
    desconto = Math.floor(l.qtd / 2) * precoNaUnidade(l.p, u);
  } else if (promo.tipo === 'brinde') {
    const l = linhas.find((x) => x.produtoId === promo.produto);
    if (!l) return { ok: false, erro: 'Adicione uma fatia de bolo de macaxeira à sacola para usar este cupom.' };
    desconto = precoNaUnidade(l.p, u);
  } else if (promo.tipo === 'categoria') {
    const base = linhas.filter((l) => l.p.cat === promo.categoria).reduce((s, l) => s + precoNaUnidade(l.p, u) * l.qtd, 0);
    if (!base) return { ok: false, erro: 'Adicione itens juninos à sacola para usar este cupom.' };
    desconto = base * promo.valor / 100;
  }
  return { ok: true, promo, desconto: arred(desconto) };
}

export function subtotal(itens, unidadeId) {
  const u = unidade(unidadeId);
  return arred(itens.reduce((s, i) => s + precoNaUnidade(produto(i.produtoId), u) * i.qtd, 0));
}

// Total do pedido: subtotal − cupom − desconto do nível − recompensa. Nunca negativo.
export function totais(itens, unidadeId, { cupom = null, nivel = null, recompensa = null } = {}) {
  const sub = subtotal(itens, unidadeId);
  const dCupom = cupom?.desconto || 0;
  const dNivel = nivel?.desconto ? arred((sub - dCupom) * nivel.desconto / 100) : 0;
  let dRecompensa = 0;
  if (recompensa) {
    const r = RECOMPENSAS.find((x) => x.id === recompensa);
    const u = unidade(unidadeId);
    if (r) dRecompensa = precoNaUnidade(produto(r.produto), u);
  }
  const total = Math.max(0, arred(sub - dCupom - dNivel - dRecompensa));
  return { subtotal: sub, dCupom, dNivel, dRecompensa, total, pontos: Math.floor(total) };
}

// validações de formulário
export const validar = {
  nome(v) { return v && v.trim().split(/\s+/).length >= 2 && v.trim().length >= 5 ? null : 'Informe nome e sobrenome.'; },
  email(v) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v || '') ? null : 'Informe um e-mail válido, como nome@exemplo.com.'; },
  senha(v) {
    if (!v || v.length < 8) return 'A senha precisa ter pelo menos 8 caracteres.';
    if (!/[a-zA-Z]/.test(v) || !/\d/.test(v)) return 'Use letras e números na senha.';
    return null;
  },
  telefone(v) {
    const d = (v || '').replace(/\D/g, '');
    return d.length === 10 || d.length === 11 ? null : 'Informe o celular com DDD, como (81) 99999-0000.';
  },
  nascimento(v, hoje = new Date()) {
    if (!v) return null; // opcional (minimização de dados)
    const d = new Date(v + 'T12:00:00');
    if (isNaN(d)) return 'Data inválida.';
    const idade = (hoje - d) / (365.25 * 864e5);
    if (idade < 0) return 'A data de nascimento não pode estar no futuro.';
    if (idade < 13) return 'O cadastro é permitido a partir de 13 anos com autorização de responsável; abaixo disso, peça no balcão.';
    if (idade > 120) return 'Confira o ano de nascimento.';
    return null;
  },
};

export function mascararTelefone(v) {
  const d = (v || '').replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

// Mostra só o necessário para a equipe identificar o cliente (minimização).
export function mascararPessoa(nome = '', telefone = '') {
  const primeiro = nome.trim().split(/\s+/)[0] || 'Cliente';
  const d = telefone.replace(/\D/g, '');
  return `${primeiro}, final ${d.slice(-4) || '----'}`;
}

export async function hashSenha(senha) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('rn::' + senha));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Máquina de estados do pedido: só permite transições válidas.
export const TRANSICOES = {
  AGUARDANDO_PAGAMENTO: ['RECEBIDO', 'PAGAMENTO_RECUSADO', 'CANCELADO'],
  PAGAMENTO_RECUSADO: ['AGUARDANDO_PAGAMENTO', 'CANCELADO'],
  RECEBIDO: ['EM_PREPARO', 'CANCELADO'],
  EM_PREPARO: ['PRONTO', 'CANCELADO'],
  PRONTO: ['ENTREGUE'],
  ENTREGUE: [],
  CANCELADO: [],
};
export function podeTransitar(de, para) { return TRANSICOES[de]?.includes(para) ?? false; }
