// estado do app salvo no localStorage (faz o papel do back-end no prototipo)
// o evento storage atualiza as outras abas abertas
import { ESTOQUE_INICIAL, PRODUTOS, UNIDADES } from './data.js';
import { hashSenha, podeTransitar, totais, nivelPorPontos, produto } from './domain.js';

const CHAVE = 'raizes:v1';
const ouvintes = new Set();

function estadoInicial() {
  const estoque = {};
  for (const u of UNIDADES) {
    estoque[u.id] = {};
    for (const p of PRODUTOS) estoque[u.id][p.id] = ESTOQUE_INICIAL[u.id]?.[p.id] ?? 30;
  }
  return {
    versao: 1,
    usuarios: [],
    sessao: null, // { usuarioId }
    cookies: null, // { essenciais: true, analiticos: bool, data }
    unidadeId: null,
    sacola: { unidadeId: null, itens: [] },
    pedidos: [],
    auditoria: [],
    estoque,
    desativados: {},
    junino: false,
    seq: 40,
  };
}

let estado = carregar();

function carregar() {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (bruto) return JSON.parse(bruto);
  } catch (e) { /* armazenamento bloqueado: segue em memória */ }
  return estadoInicial();
}

function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch (e) { /* sem persistência */ }
  ouvintes.forEach((fn) => fn(estado));
}

window.addEventListener('storage', (e) => {
  if (e.key === CHAVE) { estado = carregar(); ouvintes.forEach((fn) => fn(estado, { externo: true })); }
});

export const get = () => estado;
export const assinar = (fn) => { ouvintes.add(fn); return () => ouvintes.delete(fn); };
export function atualizar(fn) { fn(estado); salvar(); }
export function resetar() { estado = estadoInicial(); salvar(); semear(); }

const uid = (p) => p + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3);

// auditoria (operações sensíveis e acesso a dados pessoais)
export function auditar(acao, detalhe, ator = 'sistema') {
  estado.auditoria.unshift({ id: uid('aud'), quando: new Date().toISOString(), acao, detalhe, ator });
  estado.auditoria = estado.auditoria.slice(0, 300);
}

// usuários
export function usuarioAtual() {
  return estado.usuarios.find((u) => u.id === estado.sessao?.usuarioId) || null;
}

export async function cadastrar({ nome, email, telefone, senha, nascimento, consentimentos }) {
  const em = email.trim().toLowerCase();
  if (estado.usuarios.some((u) => u.email === em && !u.excluido)) return { ok: false, erro: 'Já existe uma conta com este e-mail. Entre ou recupere a senha.' };
  const agora = new Date().toISOString();
  const u = {
    id: uid('cli'), nome: nome.trim(), email: em, telefone, nascimento: nascimento || null,
    senha: await hashSenha(senha), criadoEm: agora, pontos: 0, pontosAcumulados: 0,
    consentimentos: { ...consentimentos },
    historicoConsentimento: [{ quando: agora, termos: '2026.11', politica: '2026.11', ...consentimentos }],
  };
  estado.usuarios.push(u);
  estado.sessao = { usuarioId: u.id };
  auditar('CADASTRO', `Conta criada (${u.id}); aceite dos termos v2026.11`, u.id);
  salvar();
  return { ok: true, usuario: u };
}

export async function entrar(email, senha) {
  const u = estado.usuarios.find((x) => x.email === email.trim().toLowerCase() && !x.excluido);
  const h = await hashSenha(senha);
  estado.tentativas = estado.tentativas || {};
  const t = estado.tentativas[email] || { n: 0, ate: 0 };
  if (t.ate > Date.now()) return { ok: false, erro: 'Muitas tentativas. Aguarde 1 minuto e tente de novo.' };
  if (!u || u.senha !== h) {
    t.n += 1; if (t.n >= 5) { t.ate = Date.now() + 60000; t.n = 0; }
    estado.tentativas[email] = t; salvar();
    return { ok: false, erro: 'E-mail ou senha incorretos.' };
  }
  delete estado.tentativas[email];
  estado.sessao = { usuarioId: u.id };
  auditar('LOGIN', `Login do cliente ${u.id}`, u.id);
  salvar();
  return { ok: true, usuario: u };
}

export function sair() { estado.sessao = null; salvar(); }

export function atualizarConsentimentos(novos, extras = {}) {
  const u = usuarioAtual(); if (!u) return;
  u.consentimentos = { ...u.consentimentos, ...novos };
  if ('nascimento' in extras) u.nascimento = extras.nascimento || null;
  u.historicoConsentimento.unshift({ quando: new Date().toISOString(), ...u.consentimentos });
  auditar('CONSENTIMENTO', `Cliente ${u.id} alterou consentimentos: ${Object.entries(u.consentimentos).map(([k, v]) => `${k}=${v ? 'sim' : 'não'}`).join(', ')}`, u.id);
  salvar();
}

export function exportarDados() {
  const u = usuarioAtual(); if (!u) return null;
  auditar('PORTABILIDADE', `Cliente ${u.id} baixou cópia dos próprios dados`, u.id);
  salvar();
  const { senha, ...dados } = u;
  return { geradoEm: new Date().toISOString(), titular: dados, pedidos: estado.pedidos.filter((p) => p.clienteId === u.id) };
}

// Exclusão: apaga dados pessoais e anonimiza pedidos (mantidos só para obrigação fiscal, sem identificação).
export function excluirConta() {
  const u = usuarioAtual(); if (!u) return;
  estado.pedidos.forEach((p) => { if (p.clienteId === u.id) { p.clienteId = null; p.clienteRotulo = 'Cliente anonimizado'; } });
  Object.assign(u, { nome: null, email: `excluido+${u.id}`, telefone: null, nascimento: null, senha: null, excluido: true, consentimentos: {}, pontos: 0 });
  auditar('EXCLUSAO', `Conta ${u.id} excluída a pedido do titular; pedidos anonimizados`, u.id);
  estado.sessao = null;
  salvar();
}

// sacola
export function definirUnidade(id) {
  if (estado.sacola.itens.length && estado.sacola.unidadeId && estado.sacola.unidadeId !== id) {
    estado.sacola = { unidadeId: id, itens: [] };
  }
  estado.unidadeId = id; estado.sacola.unidadeId = id; salvar();
}

export function adicionar(produtoId, qtd = 1, obs = '') {
  const s = estado.sacola;
  const atual = s.itens.find((i) => i.produtoId === produtoId && (i.obs || '') === obs);
  const disponivel = estado.estoque[s.unidadeId]?.[produtoId] ?? 99;
  const novaQtd = (atual?.qtd || 0) + qtd;
  if (novaQtd > disponivel) return { ok: false, erro: `Só temos ${disponivel} unidade(s) deste item nesta loja agora.` };
  if (atual) atual.qtd = novaQtd; else s.itens.push({ produtoId, qtd, obs });
  salvar();
  return { ok: true };
}

export function alterarQtd(idx, delta) {
  const i = estado.sacola.itens[idx]; if (!i) return;
  const disponivel = estado.estoque[estado.sacola.unidadeId]?.[i.produtoId] ?? 99;
  i.qtd = Math.min(disponivel, i.qtd + delta);
  if (i.qtd <= 0) estado.sacola.itens.splice(idx, 1);
  salvar();
}

export function limparSacola() { estado.sacola.itens = []; salvar(); }

// pedidos
export function criarPedido({ canal, unidadeId, itens, cupom, recompensa, pagamento, nomeRetirada, clienteId = usuarioAtual()?.id || null }) {
  const u = estado.usuarios.find((x) => x.id === clienteId);
  const nivel = u && u.consentimentos?.fidelidade ? nivelPorPontos(u.pontosAcumulados) : null;
  const t = totais(itens, unidadeId, { cupom, nivel, recompensa });
  estado.seq += 1;
  const prefixo = { app: 'A', web: 'W', totem: 'T', balcao: 'B' }[canal] || 'P';
  const pedido = {
    id: uid('ped'), senha: `${prefixo}${String(estado.seq).padStart(3, '0')}`,
    canal, unidadeId, clienteId, nomeRetirada: nomeRetirada || (u?.nome?.split(' ')[0]) || 'Cliente',
    itens: itens.map((i) => ({ ...i, nome: produto(i.produtoId).nome })),
    cupom: cupom ? { codigo: cupom.promo.cupom, desconto: cupom.desconto } : null,
    recompensa: recompensa || null,
    nivel: nivel?.id || null,
    ...t,
    pagamento: { metodo: pagamento, tentativas: [], chaveIdempotencia: uid('idem') },
    status: 'AGUARDANDO_PAGAMENTO',
    historico: [{ status: 'AGUARDANDO_PAGAMENTO', quando: new Date().toISOString() }],
    criadoEm: new Date().toISOString(),
  };
  estado.pedidos.unshift(pedido);
  if (cupom) auditar('DESCONTO', `Cupom ${cupom.promo.cupom} (−${cupom.desconto.toFixed(2)}) no pedido ${pedido.senha}`, clienteId || canal);
  salvar();
  return pedido;
}

export function pedido(id) { return estado.pedidos.find((p) => p.id === id); }

export function mudarStatus(id, para, ator = 'sistema', motivo = '') {
  const p = pedido(id);
  if (!p || !podeTransitar(p.status, para)) return { ok: false, erro: `Não é possível passar de ${p?.status} para ${para}.` };
  p.status = para;
  p.historico.push({ status: para, quando: new Date().toISOString(), ator, motivo });
  if (para === 'CANCELADO') {
    auditar('CANCELAMENTO', `Pedido ${p.senha} cancelado por ${ator}. Motivo: ${motivo || 'não informado'}`, ator);
    if (p.pago) devolverEstoque(p);
  }
  salvar();
  return { ok: true };
}

function baixarEstoque(p) {
  p.itens.forEach((i) => { const e = estado.estoque[p.unidadeId]; e[i.produtoId] = Math.max(0, (e[i.produtoId] ?? 30) - i.qtd); });
}
function devolverEstoque(p) {
  p.itens.forEach((i) => { estado.estoque[p.unidadeId][i.produtoId] += i.qtd; });
}

// Registro do retorno do provedor de pagamento (callback/webhook simulado).
export function registrarPagamento(id, resultado) {
  const p = pedido(id); if (!p) return;
  p.pagamento.tentativas.push({ ...resultado, quando: new Date().toISOString() });
  if (resultado.status === 'aprovado' && !p.pago) {
    p.pago = true;
    p.pagamento.transacao = resultado.transacao;
    baixarEstoque(p);
    const u = estado.usuarios.find((x) => x.id === p.clienteId);
    if (u && u.consentimentos?.fidelidade) {
      u.pontos += p.pontos; u.pontosAcumulados += p.pontos;
      if (p.recompensa) { const custo = { 'r-cafe': 80, 'r-bolo': 120, 'r-tapioca': 200 }[p.recompensa] || 0; u.pontos -= custo; }
    }
    mudarStatus(id, 'RECEBIDO', 'provedor-pagamento');
    return;
  }
  if (resultado.status === 'recusado' && p.status === 'AGUARDANDO_PAGAMENTO') {
    mudarStatus(id, 'PAGAMENTO_RECUSADO', 'provedor-pagamento', resultado.motivo);
    return;
  }
  salvar();
}

export function tentarNovamente(id, metodo) {
  const p = pedido(id);
  if (p.status === 'PAGAMENTO_RECUSADO') mudarStatus(id, 'AGUARDANDO_PAGAMENTO', 'cliente');
  p.pagamento.metodo = metodo || p.pagamento.metodo;
  salvar();
}

// gestão
export function alternarProduto(unidadeId, produtoId, ator) {
  const lista = estado.desativados[unidadeId] = estado.desativados[unidadeId] || [];
  const i = lista.indexOf(produtoId);
  if (i >= 0) lista.splice(i, 1); else lista.push(produtoId);
  auditar('AJUSTE', `${i >= 0 ? 'Reativou' : 'Desativou'} ${produtoId} em ${unidadeId}`, ator);
  salvar();
}

export function ajustarEstoque(unidadeId, produtoId, qtd, ator) {
  const antes = estado.estoque[unidadeId][produtoId];
  estado.estoque[unidadeId][produtoId] = Math.max(0, qtd);
  auditar('AJUSTE', `Estoque de ${produtoId} em ${unidadeId}: ${antes} → ${qtd}`, ator);
  salvar();
}

export function definirJunino(ativo, ator) {
  estado.junino = ativo;
  auditar('AJUSTE', `Temporada junina ${ativo ? 'ativada' : 'encerrada'} na rede`, ator);
  salvar();
}

// dados de demonstração
export async function semear() {
  if (estado.usuarios.length) return;
  const agora = new Date().toISOString();
  estado.usuarios.push({
    id: 'cli-demo01', nome: 'Maria do Socorro Lima', email: 'maria@exemplo.com', telefone: '(81) 98877-1234', nascimento: '1990-11-12',
    senha: await hashSenha('Raizes2026'), criadoEm: agora, pontos: 230, pontosAcumulados: 412,
    consentimentos: { fidelidade: true, marketing: false, perfil: true },
    historicoConsentimento: [{ quando: agora, termos: '2026.11', politica: '2026.11', fidelidade: true, marketing: false, perfil: true }],
  });
  const exemplos = [
    { unidadeId: 'rec-boavista', canal: 'totem', itens: [{ produtoId: 'tap-queijo', qtd: 2, obs: '' }, { produtoId: 'beb-cafe', qtd: 2, obs: '' }], status: 'EM_PREPARO', nome: 'Paulo' },
    { unidadeId: 'rec-boavista', canal: 'app', itens: [{ produtoId: 'cus-ovo', qtd: 1, obs: 'Sem cebola' }, { produtoId: 'beb-caja', qtd: 1, obs: '' }], status: 'RECEBIDO', nome: 'Ana' },
    { unidadeId: 'rec-boavista', canal: 'balcao', itens: [{ produtoId: 'cmb-sertanejo', qtd: 1, obs: '' }], status: 'PRONTO', nome: 'Seu Zé' },
  ];
  for (const ex of exemplos) {
    const p = criarPedido({ canal: ex.canal, unidadeId: ex.unidadeId, itens: ex.itens, pagamento: 'pix', nomeRetirada: ex.nome, clienteId: null });
    p.pago = true; p.status = ex.status;
    p.historico.push({ status: ex.status, quando: agora });
  }
  auditar('SISTEMA', 'Base de demonstração criada', 'sistema');
  salvar();
}
