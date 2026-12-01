// telas da equipe: balcao, cozinha e gerencia
import * as S from './store.js';
import { UNIDADES, PRODUTOS, CATEGORIAS, STATUS, CANAIS, HISTORICO_30D, TOP_PRODUTOS_30D, PROMOCOES, FINALIDADES } from './data.js';
import { cardapio, unidade, produto, brl, totais, aplicarCupom, mascararPessoa } from './domain.js';
import { solicitarPagamento } from './payment.js';
import { esc, toast, abrirModal, ICONES, tempoDesde, hora, dataHora } from './ui.js';
import { render, go, ctxCardapio } from './app.js';

const unidadeEquipe = () => localStorage.getItem('equipe:unidade') || 'rec-boavista';

function molduraEquipe(papel, ativo, conteudo) {
  document.body.className = 'equipe';
  const u = unidadeEquipe();
  const abas = [['#/balcao', 'Balcão', ICONES.balcao], ['#/cozinha', 'Cozinha', ICONES.cozinha], ['#/gerente', 'Gerência', ICONES.grafico]];
  return `<header class="topo"><div class="topo-in" style="flex-wrap:wrap">
      <a class="marca" href="#/">${ICONES.logo}<span>Raízes<br>Equipe</span></a>
      <nav class="nav-baixo" aria-label="Áreas da equipe" style="grid-template-columns:repeat(3,1fr)">${abas.map(([h, t, i]) => `<a href="${h}" ${ativo === h ? 'aria-current="page"' : ''}>${i}<span>${t}</span></a>`).join('')}</nav>
      <div class="acoes"><label class="sr" for="sel-unid">Unidade</label>
        <select id="sel-unid" data-acao-change="equipe-unidade" style="min-height:40px;max-width:220px;background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.3)">
          ${papel === 'gerente' ? `<option value="todas" ${u === 'todas' ? 'selected' : ''} style="color:#000">Rede inteira</option>` : ''}
          ${UNIDADES.map((x) => `<option value="${x.id}" ${x.id === u ? 'selected' : ''} style="color:#000">${esc(x.nome)}</option>`).join('')}
        </select></div>
    </div><div class="bandeirinhas" aria-hidden="true"></div></header>
    <main id="conteudo" tabindex="-1">
      <p class="aviso-lgpd" style="margin-top:0"><strong>Acesso da equipe (demonstração).</strong> Em produção, cada pessoa entra com login próprio e perfil (atendente, cozinha, gerente); toda ação sensível fica registrada na auditoria.</p>
      ${conteudo}
    </main>`;
}

document.addEventListener('change', (ev) => {
  if (ev.target.dataset.acaoChange === 'equipe-unidade') { localStorage.setItem('equipe:unidade', ev.target.value); render(); }
});

// cozinha
function vCozinha() {
  let uid = unidadeEquipe(); if (uid === 'todas') uid = 'rec-boavista';
  const peds = S.get().pedidos.filter((p) => p.unidadeId === uid && ['RECEBIDO', 'EM_PREPARO', 'PRONTO'].includes(p.status));
  const col = (st, titulo, botao, prox) => {
    const lista = peds.filter((p) => p.status === st).sort((a, b) => new Date(a.criadoEm) - new Date(b.criadoEm));
    return `<section class="kds-col" aria-labelledby="k-${st}"><h2 id="k-${st}"><span>${titulo}</span><span>${lista.length}</span></h2>
      ${lista.map((p) => {
        const min = (Date.now() - new Date(p.historico.find((h) => h.status === 'RECEBIDO')?.quando || p.criadoEm)) / 60000;
        return `<article class="ticket ${p.canal}">
          <div class="cab"><b>${p.senha}</b><span class="tempo ${min > 12 && st !== 'PRONTO' ? 'atrasado' : ''}">${tempoDesde(p.historico.find((h) => h.status === 'RECEBIDO')?.quando || p.criadoEm)}</span></div>
          <small>${CANAIS[p.canal]} - ${esc(p.nomeRetirada)}</small>
          <ul>${p.itens.map((i) => `<li><b>${i.qtd}×</b> ${esc(i.nome)}${i.obs ? ` <span class="obs">${esc(i.obs)}</span>` : ''}</li>`).join('')}</ul>
          ${botao ? `<button class="btn bloco peq ${st === 'EM_PREPARO' ? 'milho' : ''}" data-acao="kds" data-id="${p.id}" data-para="${prox}">${botao}</button>` : '<small>Aguardando retirada no balcão</small>'}
        </article>`;
      }).join('') || '<p class="suave">Nada por aqui.</p>'}</section>`;
  };
  return molduraEquipe('cozinha', '#/cozinha', `
    <h1>Cozinha - ${esc(unidade(uid).nome)}</h1>
    <p class="suave">Pedidos de todos os canais, em ordem de chegada. Só entram aqui depois do pagamento aprovado. Cor da faixa: anil = app, amarelo = totem, verde = balcão.</p>
    <div class="kds">${col('RECEBIDO', 'Novos', 'Começar preparo', 'EM_PREPARO')}${col('EM_PREPARO', 'Em preparo', 'Marcar como pronto', 'PRONTO')}${col('PRONTO', 'Prontos', '', '')}</div>`);
}

// balcão
let balcao = { itens: [], nome: '', cliente: null, aba: 'novo', cat: 'tapiocas' };

function vBalcao() {
  let uid = unidadeEquipe(); if (uid === 'todas') uid = 'rec-boavista';
  const e = S.get();
  const pendentes = e.pedidos.filter((p) => p.unidadeId === uid && ['AGUARDANDO_PAGAMENTO', 'PAGAMENTO_RECUSADO'].includes(p.status));
  const prontos = e.pedidos.filter((p) => p.unidadeId === uid && ['PRONTO', 'EM_PREPARO', 'RECEBIDO'].includes(p.status));
  const abas = [['novo', 'Novo pedido'], ['caixa', `A pagar (${pendentes.length})`], ['entrega', `Em andamento (${prontos.length})`]];
  let corpo = '';
  if (balcao.aba === 'novo') {
    const itens = cardapio(uid, ctxCardapio());
    const t = totais(balcao.itens, uid, {});
    corpo = `<div class="duas"><div>
      <div class="totem-cats" style="margin-bottom:10px">${CATEGORIAS.filter((c) => itens.some((p) => p.cat === c.id && p.situacao.ok)).map((c) => `<button class="btn peq ${balcao.cat === c.id ? '' : 'sec'}" data-acao="bal-cat" data-id="${c.id}">${c.nome}</button>`).join('')}</div>
      <div class="lista-prod">${itens.filter((p) => p.cat === balcao.cat).map((p) => `<button class="prod ${p.situacao.ok ? '' : 'indisp'}" style="grid-template-columns:1fr" ${p.situacao.ok ? `data-acao="bal-add" data-id="${p.id}"` : 'aria-disabled="true"'}><span><h3>${esc(p.nome)}</h3><span class="preco">${brl(p.precoUnidade)}</span> ${p.situacao.ok ? (p.situacao.ultimas ? `<span class="selo alerta">restam ${p.situacao.ultimas}</span>` : '') : `<span class="selo indisp">${p.situacao.motivo}</span>`}</span></button>`).join('')}</div>
    </div><div class="fixo"><form class="caixa" data-form="balcao" novalidate>
      <h2>Pedido no balcão</h2>
      ${balcao.itens.length ? balcao.itens.map((i, idx) => `<div class="item-sacola"><span>${esc(produto(i.produtoId).nome)}</span><div class="qtd"><button type="button" data-acao="bal-qtd" data-idx="${idx}" data-d="-1" aria-label="Diminuir">−</button><span>${i.qtd}</span><button type="button" data-acao="bal-qtd" data-idx="${idx}" data-d="1" aria-label="Aumentar">+</button></div></div>`).join('') : '<p class="suave">Toque nos itens para montar o pedido.</p>'}
      <div class="linha-total grande"><span>Total</span><span>${brl(t.total)}</span></div>
      <div class="campo" style="margin-top:12px"><label for="bn">Nome para chamar</label><input id="bn" name="nome" type="text" value="${esc(balcao.nome)}" maxlength="30"></div>
      ${balcao.cliente ? `<p class="selo ok">Pontos para ${esc(balcao.cliente.rotulo)}</p>` : `<button type="button" class="link" data-acao="bal-identificar">Cliente quer somar pontos</button>`}
      <fieldset style="border:0;padding:0;margin:12px 0"><legend class="rotulo">Pagamento</legend>
        <div class="opcoes"><label class="opcao"><input type="radio" name="pag" value="dinheiro" checked>Dinheiro</label><label class="opcao"><input type="radio" name="pag" value="credito">Cartão na maquininha</label><label class="opcao"><input type="radio" name="pag" value="pix">PIX</label></div></fieldset>
      <button class="btn bloco" ${balcao.itens.length ? '' : 'disabled'}>Registrar e cobrar</button>
    </form></div></div>`;
  } else if (balcao.aba === 'caixa') {
    corpo = pendentes.length ? `<div class="grade">${pendentes.map((p) => `<div class="caixa" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:center;margin:0">
      <span><b style="font-family:var(--display);font-size:1.4rem;font-weight:400">${p.senha}</b> - ${esc(p.nomeRetirada)} - ${CANAIS[p.canal]}<br><span class="suave">${p.itens.map((i) => `${i.qtd}× ${esc(i.nome)}`).join(', ')}</span></span>
      <span style="display:flex;gap:8px;align-items:center"><b>${brl(p.total)}</b><button class="btn peq" data-acao="bal-receber" data-id="${p.id}">Receber</button><button class="btn peq perigo" data-acao="bal-cancelar" data-id="${p.id}">Cancelar</button></span></div>`).join('')}</div>`
      : '<p class="suave">Nenhum pedido esperando pagamento. Pedidos do totem com "Pagar no caixa" aparecem aqui.</p>';
  } else {
    corpo = `<form class="caixa" data-form="entregar" style="max-width:520px" novalidate><h2 style="font-size:1.1rem">Entregar pedido</h2>
      <div class="campo"><label for="sen">Senha mostrada pelo cliente</label><div style="display:flex;gap:8px"><input id="sen" name="senha" type="text" placeholder="Ex.: A042" style="text-transform:uppercase"><button class="btn">Entregar</button></div><span class="msg-erro" id="sen-erro" role="alert"></span></div></form>
      <div class="rolagem-x"><table class="tabela"><thead><tr><th>Senha</th><th>Cliente</th><th>Canal</th><th>Status</th><th>Desde</th><th></th></tr></thead><tbody>
      ${prontos.map((p) => `<tr><td><b>${p.senha}</b></td><td>${esc(p.nomeRetirada)}</td><td>${CANAIS[p.canal]}</td><td>${STATUS[p.status].rotulo}</td><td>${hora(p.criadoEm)}</td><td>${p.status !== 'PRONTO' ? `<button class="link" data-acao="bal-cancelar" data-id="${p.id}">Cancelar</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="suave">Nenhum pedido em andamento.</td></tr>'}
      </tbody></table></div>`;
  }
  return molduraEquipe('balcao', '#/balcao', `
    <h1>Balcão - ${esc(unidade(uid).nome)}</h1>
    <div class="totem-cats" role="tablist">${abas.map(([id, t]) => `<button role="tab" aria-selected="${balcao.aba === id}" aria-pressed="${balcao.aba === id}" data-acao="bal-aba" data-id="${id}">${t}</button>`).join('')}</div>
    ${corpo}`);
}

async function cobrarNoBalcao(p, metodo) {
  if (metodo === 'dinheiro') {
    S.registrarPagamento(p.id, { status: 'aprovado', transacao: 'caixa-' + p.senha, metodo: 'dinheiro' });
    toast(`Pedido ${p.senha} pago em dinheiro e enviado à cozinha`);
    return;
  }
  toast('Aguardando maquininha (provedor externo)…');
  const r = await solicitarPagamento({ chaveIdempotencia: p.pagamento.chaveIdempotencia, valor: p.total, metodo, cenario: 'aprovar' });
  S.registrarPagamento(p.id, r.status === 'timeout' ? { status: 'recusado', motivo: 'Sem resposta da maquininha' } : r);
  toast(r.status === 'aprovado' ? `Pedido ${p.senha} pago e enviado à cozinha` : 'Pagamento não aprovado', r.status === 'aprovado' ? '' : 'erro');
  render();
}

function motivoCancelamento(id) {
  const p = S.pedido(id);
  const { modal, fechar } = abrirModal(`<div class="modal-topo"><h2>Cancelar pedido ${p.senha}?</h2><button class="fechar" data-fechar aria-label="Fechar">×</button></div>
    <p>O cancelamento fica registrado na auditoria da matriz com seu usuário e o motivo.${p.pago ? ' O estorno é pedido automaticamente ao provedor de pagamento.' : ''}</p>
    <div class="campo"><label for="mot">Motivo</label><select id="mot"><option value="">Selecione</option><option>Cliente desistiu</option><option>Item acabou no estoque</option><option>Pedido duplicado</option><option>Erro de digitação</option></select><span class="msg-erro" id="mot-erro" role="alert"></span></div>
    <button class="btn perigo bloco" id="ok">Cancelar pedido</button>`, { rotulo: 'Cancelar pedido' });
  modal.querySelector('#ok').addEventListener('click', () => {
    const m = modal.querySelector('#mot').value;
    if (!m) { modal.querySelector('#mot-erro').textContent = 'Escolha o motivo do cancelamento.'; return; }
    S.mudarStatus(id, 'CANCELADO', 'atendente.demo', m); fechar(); toast(`Pedido ${p.senha} cancelado`); render();
  });
}

// gerência / matriz
let gerAba = 'vendas';
function vGerente() {
  const uid = unidadeEquipe();
  const e = S.get();
  const ids = uid === 'todas' ? UNIDADES.map((u) => u.id) : [uid];
  const hoje = e.pedidos.filter((p) => ids.includes(p.unidadeId) && p.pago && p.status !== 'CANCELADO');
  const hist = ids.map((i) => HISTORICO_30D[i]);
  const fat30 = hist.reduce((s, h) => s + h.faturamento, 0);
  const ped30 = hist.reduce((s, h) => s + h.pedidos, 0);
  const maxFat = Math.max(...Object.values(HISTORICO_30D).map((h) => h.faturamento));
  const canaisMix = ['app', 'totem', 'balcao', 'web'].map((c) => [c, Math.round(hist.reduce((s, h) => s + h.canais[c] * h.pedidos, 0) / ped30)]);
  const abas = [['vendas', 'Vendas'], ['cardapio', 'Cardápio e estoque'], ['campanhas', 'Campanhas'], ['auditoria', 'Auditoria']];
  let corpo = '';
  if (gerAba === 'vendas') {
    corpo = `
      <div class="kpis">
        <div class="kpi"><b>${brl(fat30)}</b>faturamento 30 dias</div>
        <div class="kpi"><b>${ped30.toLocaleString('pt-BR')}</b>pedidos 30 dias</div>
        <div class="kpi"><b>${brl(fat30 / ped30)}</b>ticket médio</div>
        <div class="kpi"><b>${hoje.length} - ${brl(hoje.reduce((s, p) => s + p.total, 0))}</b>pedidos pagos nesta sessão</div>
      </div>
      <div class="duas"><div class="caixa"><h2 style="font-size:1.1rem">Faturamento por unidade (30 dias)</h2><div class="barras">
        ${UNIDADES.map((u) => `<div class="b"><span>${esc(u.cidade)}${u.uf === 'SP' ? ' (SP)' : ''}</span><span class="trilho"><span style="width:${HISTORICO_30D[u.id].faturamento / maxFat * 100}%;${ids.includes(u.id) ? '' : 'opacity:.3'}"></span></span><span>${brl(HISTORICO_30D[u.id].faturamento).replace(',00', '')}</span></div>`).join('')}
      </div><p class="suave" style="margin:12px 0 0;font-size:.9rem">Região Nordeste: ${brl(UNIDADES.filter((u) => u.regiao === 'Nordeste').reduce((s, u) => s + HISTORICO_30D[u.id].faturamento, 0))} - Sudeste: ${brl(UNIDADES.filter((u) => u.regiao === 'Sudeste').reduce((s, u) => s + HISTORICO_30D[u.id].faturamento, 0))}</p></div>
      <div class="fixo"><div class="caixa"><h2 style="font-size:1.1rem">Pedidos por canal</h2><div class="barras">${canaisMix.map(([c, v]) => `<div class="b" style="grid-template-columns:90px 1fr 44px"><span>${CANAIS[c]}</span><span class="trilho"><span style="width:${v}%;background:var(--milho)"></span></span><span>${v}%</span></div>`).join('')}</div></div>
      <div class="caixa"><h2 style="font-size:1.1rem">Mais vendidos</h2><ol style="margin:0;padding-left:20px">${TOP_PRODUTOS_30D.map(([id, n]) => `<li>${esc(produto(id).nome)} <span class="suave">- ${n.toLocaleString('pt-BR')}</span></li>`).join('')}</ol></div></div></div>
      <p class="aviso-lgpd"><strong>Relatórios sem dados pessoais.</strong> A matriz vê números agregados por unidade, canal e produto. Nenhum nome, e-mail ou telefone aparece neste painel.</p>`;
  } else if (gerAba === 'cardapio') {
    const u = uid === 'todas' ? 'rec-boavista' : uid;
    const itens = cardapio(u, { ...ctxCardapio() });
    corpo = `<div class="caixa" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:center">
        <span><b>Temporada junina na rede</b><br><span class="suave">Libera canjica, pamonha e milho e o cupom ARRAIA em todas as unidades.</span></span>
        <button class="btn ${e.junino ? 'perigo' : 'milho'}" data-acao="ger-junino">${e.junino ? 'Encerrar temporada' : 'Abrir temporada junina'}</button></div>
      <h2 style="font-size:1.1rem">${esc(unidade(u).nome)} <span class="suave" style="font-family:var(--corpo);font-size:.9rem">(${unidade(u).formato === 'completa' ? 'cozinha completa' : 'formato reduzido'})</span></h2>
      <div class="rolagem-x"><table class="tabela"><thead><tr><th>Produto</th><th>Preço local</th><th>Situação</th><th>Estoque</th><th>Venda</th></tr></thead><tbody>
      ${itens.map((p) => `<tr><td>${esc(p.nome)}${p.variacao ? `<br><small>${esc(p.variacao)}</small>` : ''}</td><td>${brl(p.precoUnidade)}</td><td>${p.situacao.ok ? '<span class="selo ok">Disponível</span>' : `<span class="selo indisp">${p.situacao.motivo}</span>`}</td>
        <td><input type="number" min="0" max="999" value="${e.estoque[u][p.id]}" style="width:90px;min-height:38px" data-estoque="${p.id}" data-unid="${u}" aria-label="Estoque de ${esc(p.nome)}"></td>
        <td><button class="btn peq ${(e.desativados[u] || []).includes(p.id) ? '' : 'sec'}" data-acao="ger-toggle" data-id="${p.id}" data-unid="${u}">${(e.desativados[u] || []).includes(p.id) ? 'Reativar' : 'Pausar'}</button></td></tr>`).join('')}
      </tbody></table></div>`;
  } else if (gerAba === 'campanhas') {
    const ativos = e.usuarios.filter((u) => !u.excluido);
    const cont = (k) => ativos.filter((u) => u.consentimentos?.[k]).length;
    corpo = `<div class="kpis">${FINALIDADES.map((f) => `<div class="kpi"><b>${cont(f.id)} de ${ativos.length}</b>${f.nome.toLowerCase()}</div>`).join('')}<div class="kpi"><b>${e.usuarios.filter((u) => u.excluido).length}</b>contas excluídas a pedido</div></div>
      <p class="aviso-lgpd"><strong>Campanhas segmentadas só alcançam quem autorizou.</strong> O público é calculado sobre clientes com consentimento de "ofertas personalizadas"; a gerência vê apenas a contagem.</p>
      <div class="rolagem-x"><table class="tabela"><thead><tr><th>Campanha</th><th>Cupom</th><th>Canais</th><th>Público</th><th>Status</th></tr></thead><tbody>
      ${PROMOCOES.map((p) => `<tr><td>${esc(p.titulo)}</td><td><b>${p.cupom}</b></td><td>${p.canais.map((c) => CANAIS[c]).join(', ')}</td><td>${p.segmentada ? `${cont('perfil')} clientes (segmentada)` : 'Todos'}</td><td>${p.regra === 'temporada-junina' && !e.junino ? 'Agendada (junho)' : 'Ativa'}</td></tr>`).join('')}
      </tbody></table></div>`;
  } else {
    corpo = `<p class="suave">Registro de cancelamentos, descontos, ajustes de estoque e cardápio, consentimentos e acessos a dados pessoais. Somente leitura.</p>
      <div class="rolagem-x"><table class="tabela"><thead><tr><th>Quando</th><th>Tipo</th><th>Quem</th><th>Detalhe</th></tr></thead><tbody>
      ${e.auditoria.slice(0, 60).map((a) => `<tr><td style="white-space:nowrap">${dataHora(a.quando)}</td><td><span class="selo ${a.acao === 'CANCELAMENTO' ? 'indisp' : a.acao === 'DESCONTO' ? 'alerta' : ''}">${a.acao}</span></td><td>${esc(a.ator)}</td><td>${esc(a.detalhe)}</td></tr>`).join('')}
      </tbody></table></div>`;
  }
  return molduraEquipe('gerente', '#/gerente', `
    <h1>Gerência - ${uid === 'todas' ? 'Rede inteira' : esc(unidade(uid).nome)}</h1>
    <div class="totem-cats" role="tablist">${abas.map(([id, t]) => `<button role="tab" aria-selected="${gerAba === id}" aria-pressed="${gerAba === id}" data-acao="ger-aba" data-id="${id}">${t}</button>`).join('')}</div>
    ${corpo}`);
}

document.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.dataset.estoque) { S.ajustarEstoque(el.dataset.unid, el.dataset.estoque, Number(el.value), 'gerente.demo'); toast('Estoque atualizado'); render(); }
});

// ações e formulários
window.__acoesExtras = {
  ...window.__acoesExtras,
  'kds': (el) => { S.mudarStatus(el.dataset.id, el.dataset.para, 'cozinha.demo'); render(); },
  'bal-aba': (el) => { balcao.aba = el.dataset.id; render(); },
  'bal-cat': (el) => { balcao.cat = el.dataset.id; render(); },
  'bal-add': (el) => {
    const uid = unidadeEquipe() === 'todas' ? 'rec-boavista' : unidadeEquipe();
    const atual = balcao.itens.find((i) => i.produtoId === el.dataset.id);
    if ((atual?.qtd || 0) + 1 > S.get().estoque[uid][el.dataset.id]) return toast('Sem estoque suficiente nesta unidade.', 'erro');
    balcao.nome = document.getElementById('bn')?.value || balcao.nome;
    if (atual) atual.qtd += 1; else balcao.itens.push({ produtoId: el.dataset.id, qtd: 1, obs: '' });
    render();
  },
  'bal-qtd': (el) => { const i = balcao.itens[el.dataset.idx]; i.qtd += Number(el.dataset.d); if (i.qtd <= 0) balcao.itens.splice(el.dataset.idx, 1); render(); },
  'bal-identificar': () => {
    const { modal, fechar } = abrirModal(`<div class="modal-topo"><h2>Somar pontos</h2><button class="fechar" data-fechar aria-label="Fechar">×</button></div>
      <p class="aviso-lgpd"><strong>Peça o celular ao cliente.</strong> A tela mostra só o primeiro nome e o final do número, para confirmar a pessoa. A consulta fica registrada.</p>
      <div class="campo"><label for="bt">Celular</label><input id="bt" type="tel" data-mascara="tel"><span class="msg-erro" id="bt-erro" role="alert"></span></div><button class="btn bloco" id="ok">Buscar</button>`, { rotulo: 'Identificar cliente' });
    modal.querySelector('#ok').addEventListener('click', () => {
      const dig = modal.querySelector('#bt').value.replace(/\D/g, '');
      const u = S.get().usuarios.find((x) => !x.excluido && x.telefone?.replace(/\D/g, '') === dig);
      if (!u) { modal.querySelector('#bt-erro').textContent = 'Nenhuma conta com esse celular.'; return; }
      if (!u.consentimentos.fidelidade) { modal.querySelector('#bt-erro').textContent = 'Este cliente não participa do programa de pontos.'; return; }
      balcao.cliente = { id: u.id, rotulo: mascararPessoa(u.nome, u.telefone) };
      balcao.nome = u.nome.split(' ')[0];
      S.atualizar(() => S.auditar('ACESSO_DADOS', `Atendente consultou cliente ${u.id} por celular (fidelidade)`, 'atendente.demo'));
      fechar(); render();
    });
  },
  'bal-receber': (el) => {
    const p = S.pedido(el.dataset.id);
    const { modal, fechar } = abrirModal(`<div class="modal-topo"><h2>Receber ${p.senha} - ${brl(p.total)}</h2><button class="fechar" data-fechar aria-label="Fechar">×</button></div>
      <div class="grade"><button class="btn" data-m="dinheiro">Dinheiro</button><button class="btn" data-m="credito">Cartão (maquininha)</button><button class="btn" data-m="pix">PIX</button></div>`, { rotulo: 'Receber pagamento' });
    modal.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', async () => {
      fechar(); if (p.status === 'PAGAMENTO_RECUSADO') S.tentarNovamente(p.id, b.dataset.m); p.pagamento.metodo = b.dataset.m; await cobrarNoBalcao(p, b.dataset.m); render();
    }));
  },
  'bal-cancelar': (el) => motivoCancelamento(el.dataset.id),
  'ger-aba': (el) => { gerAba = el.dataset.id; render(); },
  'ger-junino': () => { S.definirJunino(!S.get().junino, 'gerente.demo'); toast(S.get().junino ? 'Temporada junina aberta na rede' : 'Temporada junina encerrada'); render(); },
  'ger-toggle': (el) => { S.alternarProduto(el.dataset.unid, el.dataset.id, 'gerente.demo'); render(); },
};

window.__formsExtras = {
  ...window.__formsExtras,
  async balcao(f) {
    const uid = unidadeEquipe() === 'todas' ? 'rec-boavista' : unidadeEquipe();
    const nome = f.nome.value.trim();
    if (!nome) { toast('Informe o nome para chamar o cliente.', 'erro'); f.nome.focus(); return; }
    const metodo = f.pag.value;
    const p = S.criarPedido({ canal: 'balcao', unidadeId: uid, itens: balcao.itens, pagamento: metodo, nomeRetirada: nome, clienteId: balcao.cliente?.id || null });
    balcao = { itens: [], nome: '', cliente: null, aba: 'novo', cat: balcao.cat };
    render();
    await cobrarNoBalcao(p, metodo);
    render();
  },
  entregar(f) {
    const senha = f.senha.value.trim().toUpperCase();
    const uid = unidadeEquipe() === 'todas' ? 'rec-boavista' : unidadeEquipe();
    const p = S.get().pedidos.find((x) => x.senha === senha && x.unidadeId === uid);
    const erro = f.querySelector('#sen-erro');
    if (!senha) { erro.textContent = 'Digite a senha do pedido.'; return; }
    if (!p) { erro.textContent = `Não há pedido ${senha} nesta unidade.`; return; }
    if (p.status !== 'PRONTO') { erro.textContent = `O pedido ${senha} ainda não está pronto (${STATUS[p.status].rotulo.toLowerCase()}).`; return; }
    S.mudarStatus(p.id, 'ENTREGUE', 'atendente.demo'); toast(`Pedido ${senha} entregue`); render();
  },
};

export const rotasEquipe = [
  [/^#\/cozinha$/, vCozinha, true],
  [/^#\/balcao$/, vBalcao, true],
  [/^#\/gerente$/, vGerente, true],
];
