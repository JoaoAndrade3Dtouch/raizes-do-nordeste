// totem de autoatendimento
import * as S from './store.js';
import { CATEGORIAS } from './data.js';
import { cardapio, unidade, produto, brl, totais, aplicarCupom } from './domain.js';
import { solicitarPagamento, consultarPagamento } from './payment.js';
import { esc, toast, abrirModal, fecharModal, arte, ICONES } from './ui.js';
import { render, go, ctxCardapio } from './app.js';

const UNIDADE_TOTEM = () => new URLSearchParams(location.hash.split('?')[1] || '').get('u') || localStorage.getItem('totem:unidade') || 'rec-boavista';
let sessao = novaSessao();
function novaSessao() { return { itens: [], cliente: null, cat: 'tapiocas', cupom: null, fase: 'escolha', metodo: null, pedidoId: null }; }

// inatividade: 60 s de aviso, limpa aos 90 s (protege dados de quem saiu sem terminar)
let ultimoToque = Date.now();
let timer = null;
function vigiar() {
  clearInterval(timer);
  timer = setInterval(() => {
    if (!location.hash.startsWith('#/totem')) return clearInterval(timer);
    const ocioso = (Date.now() - ultimoToque) / 1000;
    const aviso = document.getElementById('aviso-inatividade');
    if (sessao.itens.length || sessao.cliente) {
      if (ocioso > 60 && aviso) aviso.hidden = false, aviso.textContent = `Ainda está aí? A tela será limpa em ${Math.max(0, Math.ceil(90 - ocioso))} s. Toque para continuar.`;
      if (ocioso > 90) { sessao = novaSessao(); fecharModal(); go('#/totem'); toast('Tela limpa por inatividade'); }
    }
  }, 1000);
}
['pointerdown', 'keydown', 'click'].forEach((t) => document.addEventListener(t, () => { ultimoToque = Date.now(); const a = document.getElementById('aviso-inatividade'); if (a) a.hidden = true; }));

function moldura(conteudo, barra = '') {
  document.body.className = 'totem';
  const u = unidade(UNIDADE_TOTEM());
  return `<header class="topo"><div class="topo-in"><span class="marca">${ICONES.logo}<span>Raízes do Nordeste</span></span>
    <div class="acoes"><span class="unidade-chip" style="cursor:default">${ICONES.local}${esc(u.nome)}</span>
    ${sessao.cliente ? `<span class="unidade-chip" style="cursor:default">${esc(sessao.cliente.rotulo)}</span>` : ''}
    <button class="btn sec peq" data-acao="totem-recomecar">Recomeçar</button></div></div><div class="bandeirinhas" aria-hidden="true"></div></header>
    <p class="inatividade" id="aviso-inatividade" hidden role="alert"></p>
    <main id="conteudo" tabindex="-1">${conteudo}</main>${barra}`;
}

function vInicio(_, q) {
  if (q.get('u')) localStorage.setItem('totem:unidade', q.get('u'));
  document.body.className = 'totem';
  vigiar();
  const u = unidade(UNIDADE_TOTEM());
  return `<section class="totem-inicio"><div class="bandeirinhas" aria-hidden="true"></div><div>
    <div style="width:110px;margin:0 auto 18px">${ICONES.logo}</div>
    <h1>Peça aqui,<br>sem fila</h1>
    <p>Escolha, pague no totem ou no caixa e acompanhe sua senha no painel.</p>
    <button class="btn milho" style="min-width:280px" data-acao="totem-comecar">Toque para começar</button>
    <p style="margin-top:28px;font-size:1rem;opacity:.85">${esc(u.nome)} - <a href="#/" style="color:inherit">sair do modo totem</a></p>
  </div></section>`;
}

function vCardapioTotem() {
  vigiar();
  const uid = UNIDADE_TOTEM();
  const itens = cardapio(uid, ctxCardapio());
  const cats = CATEGORIAS.filter((c) => itens.some((p) => p.cat === c.id && p.situacao.ok));
  if (!cats.find((c) => c.id === sessao.cat)) sessao.cat = cats[0]?.id;
  const t = totais(sessao.itens, uid, {});
  const qtd = sessao.itens.reduce((s, i) => s + i.qtd, 0);
  return moldura(`
    <h1>O que vai ser hoje?</h1>
    ${!sessao.cliente ? `<button class="link" style="margin-bottom:14px" data-acao="totem-identificar">Tem conta no app? Some pontos com seu celular</button>` : ''}
    <div class="totem-cats" role="toolbar" aria-label="Categorias">${cats.map((c) => `<button data-acao="totem-cat" data-id="${c.id}" aria-pressed="${sessao.cat === c.id}">${c.nome}</button>`).join('')}</div>
    <div class="totem-grade">${itens.filter((p) => p.cat === sessao.cat).map((p) => `
      <button class="totem-prod" ${p.situacao.ok ? `data-acao="totem-add" data-id="${p.id}"` : 'aria-disabled="true" style="opacity:.5;cursor:default"'}>
        ${arte(p.cat, 'arte', p.id)}<strong>${esc(p.nome)}</strong><span>${p.situacao.ok ? brl(p.precoUnidade) : esc(p.situacao.motivo)}</span>
      </button>`).join('')}</div>`,
    `<div class="totem-barra"><span><b>${qtd} ${qtd === 1 ? 'item' : 'itens'}</b> - ${brl(t.subtotal)}</span><button class="btn" data-acao="totem-revisar" ${qtd ? '' : 'disabled'}>Revisar pedido</button></div>`);
}

function vRevisar() {
  vigiar();
  const uid = UNIDADE_TOTEM();
  if (!sessao.itens.length) { go('#/totem/cardapio'); return ''; }
  const t = totais(sessao.itens, uid, { cupom: sessao.cupom });
  return moldura(`
    <h1>Confira seu pedido</h1>
    <div class="duas"><div class="caixa">
      ${sessao.itens.map((i, idx) => { const p = produto(i.produtoId); return `<div class="item-sacola"><b>${esc(p.nome)}</b><div class="qtd"><button data-acao="totem-qtd" data-idx="${idx}" data-d="-1" aria-label="Diminuir">−</button><span>${i.qtd}</span><button data-acao="totem-qtd" data-idx="${idx}" data-d="1" aria-label="Aumentar">+</button></div></div>`; }).join('')}
      <button class="btn sec" style="margin-top:14px" data-acao="totem-voltar">Adicionar mais</button>
    </div><div class="fixo"><div class="caixa">
      <div class="linha-total"><span>Subtotal</span><span>${brl(t.subtotal)}</span></div>
      ${t.dCupom ? `<div class="linha-total"><span>Cupom ${sessao.cupom.promo.cupom}</span><span>−${brl(t.dCupom)}</span></div>` : `<button class="link" data-acao="totem-cupom">Tenho um cupom</button>`}
      <div class="linha-total grande"><span>Total</span><span>${brl(t.total)}</span></div>
      <h2 style="margin-top:16px">Como vai pagar?</h2>
      <div class="grade">
        <button class="btn" data-acao="totem-pagar" data-m="credito">Cartão de crédito</button>
        <button class="btn" data-acao="totem-pagar" data-m="debito">Cartão de débito</button>
        <button class="btn" data-acao="totem-pagar" data-m="pix">PIX</button>
        <button class="btn sec" data-acao="totem-pagar" data-m="caixa">Pagar no caixa</button>
      </div>
    </div></div></div>`);
}

function vPagandoTotem(id) {
  const p = S.pedido(id);
  if (!p) { go('#/totem'); return ''; }
  let corpo;
  if (sessao.fase === 'maquininha') corpo = `<div class="provedor" style="max-width:520px;margin:0 auto"><div class="provedor-topo"><span>PagaJá - pinpad</span><span style="font-weight:400">sandbox</span></div><div class="provedor-corpo" style="text-align:center">
      <p style="font-size:1.6rem;font-weight:700;margin:0">${brl(p.total)}</p>
      ${p.pagamento.metodo === 'pix' ? '<div class="qr" role="img" aria-label="QR Code ilustrativo"></div><p>Leia o código com o app do banco.</p>' : '<p>Aproxime, insira ou passe o cartão na maquininha ao lado da tela.</p>'}
      <div class="sandbox" style="text-align:left"><b>Resultado simulado</b><div class="grade" style="margin-top:8px">
        <button class="btn peq" data-acao="totem-resultado" data-c="aprovar">Aprovar</button>
        <button class="btn peq sec" data-acao="totem-resultado" data-c="recusar">Recusar</button>
        <button class="btn peq sec" data-acao="totem-resultado" data-c="sem-resposta">Sem resposta</button></div></div></div></div>`;
  else if (sessao.fase === 'processando') corpo = `<div style="text-align:center"><div class="girando"></div><p role="status"><b>Processando no provedor…</b></p></div>`;
  else if (sessao.fase === 'recusado') corpo = `<div style="max-width:560px;margin:0 auto"><div class="alerta" role="alert"><b>Pagamento recusado.</b> ${esc(p.pagamento.tentativas.at(-1)?.motivo || '')} Nada foi cobrado.</div>
      <div class="grade"><button class="btn" data-acao="totem-retentar">Tentar de novo</button><button class="btn sec" data-acao="totem-pagar-caixa" data-id="${id}">Pagar no caixa</button><button class="btn perigo" data-acao="totem-desistir" data-id="${id}">Cancelar pedido</button></div></div>`;
  return moldura(`<h1 style="text-align:center">Pagamento</h1>${corpo}`);
}

function vSenha(id) {
  const p = S.pedido(id);
  if (!p) { go('#/totem'); return ''; }
  const noCaixa = p.status === 'AGUARDANDO_PAGAMENTO';
  setTimeout(() => { if (location.hash.startsWith('#/totem/senha')) { sessao = novaSessao(); go('#/totem'); } }, 20000);
  return moldura(`<div style="text-align:center;max-width:640px;margin:20px auto">
    <h1>${noCaixa ? 'Pedido anotado' : 'Pedido confirmado'}</h1>
    <p style="margin:0 auto">Sua senha</p>
    <p class="senha-retirada" style="font-size:6rem">${p.senha}</p>
    <p style="margin:0 auto 20px;font-size:1.25rem">${noCaixa ? `Vá ao caixa e informe a senha para pagar ${brl(p.total)}. Depois do pagamento o pedido vai para a cozinha.` : 'Acompanhe a senha no painel. Chamaremos quando estiver pronto.'}</p>
    ${p.clienteId && !noCaixa ? `<p class="aviso-lgpd" style="text-align:left">Você ganhou <b>${p.pontos} pontos</b> no app.</p>` : ''}
    <button class="btn" data-acao="totem-recomecar">Concluir</button>
    <p class="suave" style="margin-top:14px">Esta tela volta ao início em 20 segundos.</p></div>`);
}

// ações
async function pagarTotem(cenario) {
  const p = S.pedido(sessao.pedidoId);
  sessao.fase = 'processando'; render();
  let r = await solicitarPagamento({ chaveIdempotencia: p.pagamento.chaveIdempotencia, valor: p.total, metodo: p.pagamento.metodo, cenario });
  if (r.status === 'timeout') { toast('O provedor demorou. Conferindo o pagamento…'); r = await consultarPagamento(p.pagamento.chaveIdempotencia); }
  if (r.status === 'aprovado') { S.registrarPagamento(p.id, r); go(`#/totem/senha/${p.id}`); return; }
  if (r.status === 'recusado') S.registrarPagamento(p.id, r);
  else S.registrarPagamento(p.id, { status: 'recusado', motivo: 'Sem resposta do provedor. Nada foi cobrado.' });
  sessao.fase = 'recusado'; render();
}

function criarPedidoTotem(metodo) {
  const uid = UNIDADE_TOTEM();
  return S.criarPedido({ canal: 'totem', unidadeId: uid, itens: sessao.itens, cupom: sessao.cupom, pagamento: metodo, nomeRetirada: sessao.cliente?.nome || 'Cliente', clienteId: sessao.cliente?.id || null });
}

window.__acoesExtras = {
  ...window.__acoesExtras,
  'totem-comecar': () => { sessao = novaSessao(); go('#/totem/cardapio'); },
  'totem-recomecar': () => { sessao = novaSessao(); fecharModal(); go('#/totem'); },
  'totem-cat': (el) => { sessao.cat = el.dataset.id; render(); },
  'totem-add': (el) => {
    const uid = UNIDADE_TOTEM();
    const atual = sessao.itens.find((i) => i.produtoId === el.dataset.id);
    const est = S.get().estoque[uid][el.dataset.id];
    if ((atual?.qtd || 0) + 1 > est) return toast(`Só restam ${est} unidade(s) deste item.`, 'erro');
    if (atual) atual.qtd += 1; else sessao.itens.push({ produtoId: el.dataset.id, qtd: 1, obs: '' });
    toast(`${produto(el.dataset.id).nome} adicionado`); render();
  },
  'totem-revisar': () => go('#/totem/revisar'),
  'totem-voltar': () => go('#/totem/cardapio'),
  'totem-qtd': (el) => { const i = sessao.itens[el.dataset.idx]; i.qtd += Number(el.dataset.d); if (i.qtd <= 0) sessao.itens.splice(el.dataset.idx, 1); render(); },
  'totem-cupom': () => {
    const { modal, fechar } = abrirModal(`<div class="modal-topo"><h2>Cupom</h2><button class="fechar" data-fechar aria-label="Fechar">×</button></div>
      <div class="campo"><label for="tc">Código do cupom</label><input id="tc" type="text" style="text-transform:uppercase"><span class="msg-erro" id="tc-erro" role="alert"></span></div><button class="btn bloco" id="ok">Aplicar</button>`, { rotulo: 'Cupom' });
    modal.querySelector('#ok').addEventListener('click', () => {
      const r = aplicarCupom(modal.querySelector('#tc').value, sessao.itens, UNIDADE_TOTEM(), { canal: 'totem', usuario: null, junino: S.get().junino });
      if (!r.ok) { modal.querySelector('#tc-erro').textContent = r.erro; return; }
      sessao.cupom = r; fechar(); toast('Cupom aplicado'); render();
    });
  },
  'totem-identificar': () => {
    const { modal, fechar } = abrirModal(`<div class="modal-topo"><h2>Somar pontos</h2><button class="fechar" data-fechar aria-label="Fechar">×</button></div>
      <p class="aviso-lgpd"><strong>Seu celular serve só para achar sua conta</strong> e somar os pontos deste pedido. Ele não fica salvo no totem e a tela é limpa quando você termina ou se afasta.</p>
      <div class="campo"><label for="tt">Celular cadastrado no app</label><input id="tt" type="tel" inputmode="numeric" data-mascara="tel" placeholder="(81) 98877-1234"><span class="msg-erro" id="tt-erro" role="alert"></span></div>
      <button class="btn bloco" id="ok">Continuar</button><button class="btn sec bloco" style="margin-top:8px" data-fechar>Pedir sem identificar</button>`, { rotulo: 'Identificação opcional' });
    modal.querySelector('#ok').addEventListener('click', () => {
      const dig = modal.querySelector('#tt').value.replace(/\D/g, '');
      const u = S.get().usuarios.find((x) => !x.excluido && x.telefone?.replace(/\D/g, '') === dig);
      if (!u) { modal.querySelector('#tt-erro').textContent = 'Não achamos conta com esse celular. Você pode pedir sem identificar.'; return; }
      if (!u.consentimentos.fidelidade) { modal.querySelector('#tt-erro').textContent = 'Esta conta não participa do programa de pontos. Ative no app, em Central de privacidade.'; return; }
      sessao.cliente = { id: u.id, nome: u.nome.split(' ')[0], rotulo: `${u.nome.split(' ')[0]} - ${u.pontos} pts` };
      S.atualizar(() => S.auditar('ACESSO_DADOS', `Totem ${UNIDADE_TOTEM()} identificou cliente ${u.id} por celular (fidelidade)`, 'totem'));
      fechar(); toast(`Olá, ${sessao.cliente.nome}`); render();
    });
  },
  'totem-pagar': (el) => {
    const m = el.dataset.m;
    if (m === 'caixa') { const p = criarPedidoTotem('dinheiro'); go(`#/totem/senha/${p.id}`); return; }
    const p = criarPedidoTotem(m);
    sessao.pedidoId = p.id; sessao.fase = 'maquininha'; go(`#/totem/pagamento/${p.id}`);
  },
  'totem-resultado': (el) => pagarTotem(el.dataset.c),
  'totem-retentar': () => { S.tentarNovamente(sessao.pedidoId); sessao.fase = 'maquininha'; render(); },
  'totem-pagar-caixa': (el) => { S.tentarNovamente(el.dataset.id, 'dinheiro'); go(`#/totem/senha/${el.dataset.id}`); },
  'totem-desistir': (el) => { S.mudarStatus(el.dataset.id, 'CANCELADO', 'totem', 'Cliente desistiu após recusa'); sessao = novaSessao(); go('#/totem'); },
};

export const rotasTotem = [
  [/^#\/totem$/, vInicio],
  [/^#\/totem\/cardapio$/, vCardapioTotem],
  [/^#\/totem\/revisar$/, vRevisar],
  [/^#\/totem\/pagamento\/(.+)$/, (id) => vPagandoTotem(id)],
  [/^#\/totem\/senha\/(.+)$/, (id) => vSenha(id)],
];
