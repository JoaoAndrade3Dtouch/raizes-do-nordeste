// rotas e telas do cliente (app e site)
import * as S from './store.js';
import { UNIDADES, CATEGORIAS, PROMOCOES, NIVEIS, RECOMPENSAS, FINALIDADES, STATUS, CANAIS } from './data.js';
import { cardapio, unidade, produto, brl, totais, aplicarCupom, nivelPorPontos, proximoNivel, validar, mascararTelefone } from './domain.js';
import { solicitarPagamento, consultarPagamento } from './payment.js';
import { esc, toast, abrirModal, fecharModal, arte, ICONES, dataHora, hora } from './ui.js';
import { rotasTotem } from './totem.js';
import { rotasEquipe } from './equipe.js';

const app = document.getElementById('app');
const canalCliente = () => (matchMedia('(min-width: 960px)').matches ? 'web' : 'app');
export const ctxCardapio = () => { const e = S.get(); return { junino: e.junino, estoque: e.estoque, desativados: e.desativados }; };

// layout
function layout(conteudo, ativo = '') {
  const e = S.get();
  const u = unidade(e.unidadeId);
  const qtd = e.sacola.itens.reduce((s, i) => s + i.qtd, 0);
  const nav = [
    ['#/cardapio', 'Cardápio', ICONES.cardapio, 'cardapio'],
    ['#/promocoes', 'Promoções', ICONES.promo, 'promocoes'],
    ['#/pedidos', 'Pedidos', ICONES.pedidos, 'pedidos'],
    ['#/fidelidade', 'Pontos', ICONES.estrela, 'fidelidade'],
    ['#/conta', 'Conta', ICONES.pessoa, 'conta'],
  ];
  document.body.className = '';
  return `
  <header class="topo">
    <div class="topo-in">
      <a class="marca" href="#/cardapio" aria-label="Raízes do Nordeste, ir para o cardápio">${ICONES.logo}<span>Raízes<br>do Nordeste</span></a>
      <nav class="nav-baixo" aria-label="Navegação principal">
        ${nav.map(([h, t, i, id]) => `<a href="${h}" ${ativo === id ? 'aria-current="page"' : ''}>${i}<span>${t}</span></a>`).join('')}
      </nav>
      <div class="acoes">
        <button class="unidade-chip" data-acao="trocar-unidade" aria-label="Unidade: ${esc(u?.nome || 'nenhuma')}. Trocar unidade">${ICONES.local}${esc(u ? u.nome : 'Escolher unidade')}</button>
        <a class="icone-btn" href="#/sacola" aria-label="Sacola com ${qtd} itens">${ICONES.sacola}${qtd ? `<span class="contador">${qtd}</span>` : ''}</a>
      </div>
    </div>
    <div class="bandeirinhas" aria-hidden="true"></div>
  </header>
  <main id="conteudo" tabindex="-1">${conteudo}</main>
  ${bannerCookies()}`;
}

function bannerCookies() {
  if (S.get().cookies) return '';
  return `<section class="banner-cookies" aria-labelledby="ck-tit">
    <h2 id="ck-tit" style="font-size:1.1rem">Sua privacidade</h2>
    <p style="font-size:.93rem;margin:0">Usamos armazenamento essencial para manter sua sacola e sessão. Com sua permissão, também medimos o uso do app para melhorar o cardápio, sem identificar você. <a href="#/politica">Política de privacidade</a></p>
    <div class="botoes">
      <button class="btn peq" data-acao="cookies" data-valor="todos">Aceitar medição</button>
      <button class="btn sec peq" data-acao="cookies" data-valor="essenciais">Só os essenciais</button>
    </div>
  </section>`;
}

const cab = (titulo, voltar) => `<div class="cabecalho-pag">${voltar ? `<a class="voltar" href="${voltar}" aria-label="Voltar">‹</a>` : ''}<h1 style="margin:0">${titulo}</h1></div>`;

// vitrine de canais
function vHub() {
  document.body.className = '';
  const canais = [
    ['#/cardapio', 'Aplicativo e site', 'Cardápio da unidade, pedido, pagamento, status e pontos. Abra no celular ou no computador.', ICONES.celular, 'var(--anil)'],
    ['#/totem', 'Totem da loja', 'Autoatendimento em tela grande, sem login obrigatório.', ICONES.totem, 'var(--milho)'],
    ['#/balcao', 'Balcão (atendente)', 'Pedido assistido, pagamento no caixa e entrega por senha.', ICONES.balcao, 'var(--mandacaru)'],
    ['#/cozinha', 'Cozinha', 'Fila de preparo da unidade, de todos os canais.', ICONES.cozinha, 'var(--urucum)'],
    ['#/gerente', 'Gerência e matriz', 'Vendas por unidade, disponibilidade, campanhas e auditoria.', ICONES.grafico, 'var(--anil-2)'],
    ['#/privacidade', 'Central de privacidade', 'Consentimentos, cópia dos dados e exclusão de conta (LGPD).', ICONES.escudo, 'var(--mandacaru)'],
  ];
  return `
  <header class="topo"><div class="topo-in"><span class="marca">${ICONES.logo}<span>Raízes<br>do Nordeste</span></span></div><div class="bandeirinhas" aria-hidden="true"></div></header>
  <main id="conteudo" tabindex="-1">
    <h1>Protótipo Raízes do Nordeste</h1>
    <p>Escolha abaixo qual parte do sistema quer abrir. Todas usam o mesmo cardápio e a mesma fila de pedidos, então um pedido feito no app aparece na cozinha e no balcão da unidade escolhida. Dica: abra o app e a cozinha em abas separadas.</p>
    <nav class="canais" aria-label="Canais do protótipo">
      ${canais.map(([h, t, d, i, c]) => `<a class="canal" href="${h}"><span class="ic" style="background:${c}">${i}</span><span><strong>${t}</strong><span>${d}</span></span></a>`).join('')}
    </nav>
    <div class="caixa nevoa" style="margin-top:20px">
      <h2 style="font-size:1.1rem">Para testar</h2>
      <p style="margin:0">Conta de demonstração: <b>maria@exemplo.com</b>, senha <b>Raizes2026</b>. Pagamentos são simulados por um provedor de testes: nenhum valor é cobrado e nenhum dado de cartão é pedido. Os dados ficam só neste navegador.</p>
      <button class="link" style="margin-top:10px" data-acao="resetar">Apagar dados da demonstração e recomeçar</button>
    </div>
  </main>`;
}

// unidades
function vUnidades() {
  const e = S.get();
  return layout(`
    ${cab('Onde você vai retirar?')}
    <p class="suave">O cardápio e os preços mudam conforme a unidade. Lojas de formato reduzido não fazem pratos de chapa ou forno.</p>
    <div class="grade" role="list">
      ${UNIDADES.map((u) => `<button role="listitem" class="cartao-unidade" data-acao="escolher-unidade" data-id="${u.id}" aria-pressed="${e.unidadeId === u.id}">
        <strong>${esc(u.nome)}</strong>
        <span class="suave">${esc(u.endereco)} - ${u.horario}</span>
        <span><span class="selo ${u.formato === 'completa' ? 'ok' : 'alerta'}">${u.formato === 'completa' ? 'Cozinha completa' : 'Formato reduzido'}</span>${u.matriz ? '<span class="selo">Primeira loja</span>' : ''}</span>
      </button>`).join('')}
    </div>`, 'cardapio');
}

// cardápio
function vCardapio() {
  const e = S.get();
  if (!e.unidadeId) { location.hash = '#/unidades'; return ''; }
  const u = unidade(e.unidadeId);
  const itens = cardapio(u.id, ctxCardapio());
  const usuario = S.usuarioAtual();
  const cats = CATEGORIAS.filter((c) => itens.some((p) => p.cat === c.id));
  const h = new Date().getHours();
  const saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  return layout(`
    <div class="saudacao">
      <h1>${saud}${usuario ? ', ' + esc(usuario.nome.split(' ')[0]) : ''}</h1>
      <p class="suave" style="margin:0">Cardápio de <b>${esc(u.nome)}</b>. Retirada no balcão, aberto das ${u.horario}.</p>
    </div>
    <nav class="abas-cat" aria-label="Categorias">${cats.map((c) => `<a href="#cat-${c.id}" data-acao="rolar" data-alvo="cat-${c.id}">${c.nome}</a>`).join('')}</nav>
    ${cats.map((c) => `
      <section class="secao-cat" id="cat-${c.id}" aria-labelledby="t-${c.id}">
        <h2 id="t-${c.id}">${c.nome}</h2>
        ${c.id === 'junino' && !e.junino ? '<p class="suave">Os juninos voltam em junho. Fique de olho nas promoções.</p>' : ''}
        <div class="lista-prod">
          ${itens.filter((p) => p.cat === c.id).map(cartaoProduto).join('')}
        </div>
      </section>`).join('')}
  `, 'cardapio');
}

function cartaoProduto(p) {
  const s = p.situacao;
  const selos = [
    ...p.tags.map((t) => `<span class="selo">${t}</span>`),
    s.ok && s.ultimas ? `<span class="selo alerta">Últimas ${s.ultimas}</span>` : '',
    !s.ok ? `<span class="selo indisp">${s.motivo}</span>` : '',
  ].join('');
  return `<button class="prod ${s.ok ? '' : 'indisp'}" ${s.ok ? `data-acao="abrir-produto" data-id="${p.id}"` : 'aria-disabled="true"'} aria-label="${esc(p.nome)}, ${brl(p.precoUnidade)}${s.ok ? '' : ', ' + s.motivo}">
    <span><h3>${esc(p.nome)}</h3><p>${esc(p.desc)}</p><span class="preco">${brl(p.precoUnidade)}</span><br>${selos}</span>
    ${arte(p.cat, 'arte', p.id)}
  </button>`;
}

function modalProduto(id) {
  const e = S.get();
  const p = cardapio(e.unidadeId, ctxCardapio()).find((x) => x.id === id);
  let qtd = 1;
  const { modal, fechar } = abrirModal(`
    <div class="modal-topo"><h2>${esc(p.nome)}</h2><button class="fechar" data-fechar aria-label="Fechar">×</button></div>
    ${arte(p.cat, 'arte', p.id)}
    <p style="margin-top:12px">${esc(p.desc)}</p>
    ${p.variacao ? `<p class="aviso-lgpd" style="border-color:var(--milho);background:#FFF8DC"><b>Receita desta unidade:</b> ${esc(p.variacao)}</p>` : ''}
    <div class="campo"><label for="obs">Alguma observação?</label><textarea id="obs" rows="2" maxlength="120" placeholder="Ex.: sem cebola"></textarea><span class="ajuda">Avise alergias também ao atendente.</span></div>
    <div style="display:flex;gap:12px;align-items:center">
      <div class="qtd"><button data-q="-1" aria-label="Diminuir">−</button><span id="q" aria-live="polite">1</span><button data-q="1" aria-label="Aumentar">+</button></div>
      <button class="btn bloco" id="add">Adicionar - <span id="vt">${brl(p.precoUnidade)}</span></button>
    </div>`, { rotulo: p.nome });
  modal.querySelector('.arte').style.cssText = 'width:100%;height:140px;border-radius:14px';
  modal.querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => {
    qtd = Math.max(1, Math.min(20, qtd + Number(b.dataset.q)));
    modal.querySelector('#q').textContent = qtd;
    modal.querySelector('#vt').textContent = brl(p.precoUnidade * qtd);
  }));
  modal.querySelector('#add').addEventListener('click', () => {
    const r = S.adicionar(p.id, qtd, modal.querySelector('#obs').value.trim());
    if (!r.ok) return toast(r.erro, 'erro');
    fechar(); toast(`${p.nome} na sacola`); render();
  });
}

// sacola e checkout
let checkout = { cupom: null, cupomTexto: '', recompensa: null, pagamento: 'pix', erroCupom: '' };

function contextoCupom() {
  const usuario = S.usuarioAtual();
  return {
    canal: canalCliente(), usuario, junino: S.get().junino, consentimentos: usuario?.consentimentos,
    pedidosPagos: usuario ? S.get().pedidos.filter((p) => p.clienteId === usuario.id && p.pago).length : 0,
  };
}

function vSacola() {
  const e = S.get();
  const u = unidade(e.sacola.unidadeId || e.unidadeId);
  if (!e.sacola.itens.length) {
    return layout(`${cab('Sua sacola', '#/cardapio')}<div class="caixa nevoa"><p>Sua sacola está vazia.</p><a class="btn" href="#/cardapio">Ver o cardápio</a></div>`);
  }
  const usuario = S.usuarioAtual();
  if (checkout.recompensa) { const r = RECOMPENSAS.find((x) => x.id === checkout.recompensa); if (!e.sacola.itens.some((i) => i.produtoId === r.produto) || !usuario || usuario.pontos < r.pontos) checkout.recompensa = null; }
  if (checkout.cupom) { const r = aplicarCupom(checkout.cupom.promo.cupom, e.sacola.itens, u.id, contextoCupom()); checkout.cupom = r.ok ? r : null; }
  const nivel = usuario?.consentimentos?.fidelidade ? nivelPorPontos(usuario.pontosAcumulados) : null;
  const t = totais(e.sacola.itens, u.id, { cupom: checkout.cupom, nivel, recompensa: checkout.recompensa });
  return layout(`
    ${cab('Sua sacola', '#/cardapio')}
    <div class="duas">
      <div>
        <div class="caixa">
          <p class="suave" style="margin:0 0 4px">Retirada em <b>${esc(u.nome)}</b></p>
          ${e.sacola.itens.map((i, idx) => {
            const p = produto(i.produtoId);
            return `<div class="item-sacola"><div><b>${esc(p.nome)}</b><br><span class="suave">${brl(p.preco * u.fatorPreco)} cada${i.obs ? ' - ' + esc(i.obs) : ''}</span></div>
            <div class="qtd"><button data-acao="qtd" data-idx="${idx}" data-d="-1" aria-label="Diminuir ${esc(p.nome)}">−</button><span>${i.qtd}</span><button data-acao="qtd" data-idx="${idx}" data-d="1" aria-label="Aumentar ${esc(p.nome)}">+</button></div></div>`;
          }).join('')}
          <a href="#/cardapio" style="display:inline-block;margin-top:12px">Adicionar mais itens</a>
        </div>
        <form class="caixa" data-form="cupom" novalidate>
          <div class="campo ${checkout.erroCupom ? 'erro' : ''}" style="margin:0">
            <label for="cupom">Cupom de desconto</label>
            <div style="display:flex;gap:8px"><input id="cupom" name="cupom" type="text" autocomplete="off" value="${esc(checkout.cupomTexto)}" placeholder="Ex.: CAFEDOBRO" aria-describedby="cupom-msg" style="text-transform:uppercase"><button class="btn sec">Aplicar</button></div>
            <span id="cupom-msg" class="${checkout.erroCupom ? 'msg-erro' : 'ajuda'}">${checkout.erroCupom ? esc(checkout.erroCupom) : checkout.cupom ? `Cupom ${checkout.cupom.promo.cupom} aplicado: ${esc(checkout.cupom.promo.titulo)}` : '<a href="#/promocoes">Ver cupons ativos</a>'}</span>
          </div>
        </form>
        ${usuario && usuario.consentimentos?.fidelidade ? blocoRecompensa(usuario) : usuario ? `<div class="caixa nevoa"><p style="margin:0">Você não participa do programa de pontos. <a href="#/privacidade">Ativar na Central de privacidade</a></p></div>` : `<div class="caixa nevoa"><p style="margin:0"><a href="#/entrar?volta=sacola">Entre</a> ou <a href="#/cadastro">crie uma conta</a> para juntar pontos. Também dá para pedir sem conta.</p></div>`}
      </div>
      <div class="fixo">
        <div class="caixa">
          <h2>Resumo</h2>
          <div class="linha-total"><span>Subtotal</span><span>${brl(t.subtotal)}</span></div>
          ${t.dCupom ? `<div class="linha-total"><span>Cupom ${checkout.cupom.promo.cupom}</span><span>−${brl(t.dCupom)}</span></div>` : ''}
          ${t.dNivel ? `<div class="linha-total"><span>Nível ${nivel.nome} (${nivel.desconto}%)</span><span>−${brl(t.dNivel)}</span></div>` : ''}
          ${t.dRecompensa ? `<div class="linha-total"><span>Recompensa com pontos</span><span>−${brl(t.dRecompensa)}</span></div>` : ''}
          <div class="linha-total grande"><span>Total</span><span>${brl(t.total)}</span></div>
          ${usuario?.consentimentos?.fidelidade ? `<p class="suave" style="margin:8px 0 0">Você vai ganhar <b>${t.pontos} pontos</b> quando o pagamento for aprovado.</p>` : ''}
          <a class="btn bloco" href="#/checkout" style="margin-top:14px">Escolher pagamento</a>
        </div>
      </div>
    </div>`);
}

function blocoRecompensa(usuario) {
  const opcoes = RECOMPENSAS.filter((r) => usuario.pontos >= r.pontos);
  return `<div class="caixa"><h2 style="font-size:1.05rem">Usar meus pontos (${usuario.pontos} disponíveis)</h2>
    ${opcoes.length ? `<div class="opcoes">${[{ id: '', nome: 'Não usar agora', pontos: 0 }, ...opcoes].map((r) => `<label class="opcao"><input type="radio" name="recompensa" value="${r.id}" data-acao="recompensa" ${String(checkout.recompensa || '') === r.id ? 'checked' : ''}><span>${esc(r.nome)}${r.pontos ? ` <span class="suave">- ${r.pontos} pontos</span>` : ''}</span></label>`).join('')}</div>
    <p class="suave" style="margin:8px 0 0;font-size:.9rem">A recompensa desconta o valor do item. Ele precisa estar na sacola.</p>`
    : `<p class="suave" style="margin:0">Faltam ${RECOMPENSAS[0].pontos - usuario.pontos} pontos para a primeira recompensa.</p>`}</div>`;
}

function vCheckout() {
  const e = S.get();
  if (!e.sacola.itens.length) { location.hash = '#/sacola'; return ''; }
  const usuario = S.usuarioAtual();
  const nivel = usuario?.consentimentos?.fidelidade ? nivelPorPontos(usuario.pontosAcumulados) : null;
  const t = totais(e.sacola.itens, e.sacola.unidadeId, { cupom: checkout.cupom, nivel, recompensa: checkout.recompensa });
  return layout(`
    ${cab('Pagamento', '#/sacola')}
    <form data-form="checkout" class="duas" novalidate>
      <div>
        <div class="caixa">
          <div class="campo"><label for="nome-ret">Nome para chamar na retirada</label>
          <input id="nome-ret" name="nome" type="text" required maxlength="30" value="${esc(usuario?.nome?.split(' ')[0] || '')}" autocomplete="given-name">
          <span class="ajuda">Só o primeiro nome aparece no painel da loja.</span></div>
        </div>
        <fieldset class="caixa" style="border:1px solid var(--linha)">
          <legend class="rotulo" style="padding:0 6px">Como você quer pagar?</legend>
          <div class="opcoes">
            ${[['pix', 'PIX', 'Aprovação na hora'], ['credito', 'Cartão de crédito', 'Você digita os dados no ambiente seguro do provedor'], ['debito', 'Cartão de débito', 'Você digita os dados no ambiente seguro do provedor']].map(([v, n, d]) => `
              <label class="opcao"><input type="radio" name="pagamento" value="${v}" ${checkout.pagamento === v ? 'checked' : ''}><span><b>${n}</b><br><span class="suave">${d}</span></span></label>`).join('')}
          </div>
          <p class="aviso-lgpd"><strong>Seus dados de pagamento não ficam com a Raízes.</strong> O pagamento é processado pelo provedor PagaJá. Nós recebemos apenas a confirmação (aprovado ou recusado) para liberar seu pedido.</p>
        </fieldset>
      </div>
      <div class="fixo"><div class="caixa">
        <h2>Total ${brl(t.total)}</h2>
        <p class="suave">${e.sacola.itens.reduce((s, i) => s + i.qtd, 0)} itens - retirada em ${esc(unidade(e.sacola.unidadeId).nome)}</p>
        <button class="btn bloco milho">Pagar ${brl(t.total)}</button>
        <p class="suave" style="font-size:.88rem;margin:10px 0 0">Ao pagar, você concorda com os <a href="#/politica">termos e a política de privacidade</a>.</p>
      </div></div>
    </form>`);
}

// pagamento (provedor externo)
let pagUI = {}; // por pedido: { fase, cenario, msg }

function vPagamento(id) {
  const p = S.pedido(id);
  if (!p) return layout('<p>Pedido não encontrado.</p>');
  if (p.status !== 'AGUARDANDO_PAGAMENTO' && p.status !== 'PAGAMENTO_RECUSADO') { location.hash = `#/pedido/${id}`; return ''; }
  const ui = pagUI[id] || (pagUI[id] = { fase: 'escolha', cenario: 'aprovar' });
  const metodoNome = { pix: 'PIX', credito: 'Cartão de crédito', debito: 'Cartão de débito', dinheiro: 'Dinheiro' }[p.pagamento.metodo];
  let corpo = '';
  if (p.status === 'PAGAMENTO_RECUSADO') {
    const ult = p.pagamento.tentativas.at(-1);
    corpo = `<div class="alerta" role="alert"><b>Pagamento recusado.</b> ${esc(ult?.motivo || '')} Nenhum valor foi cobrado.</div>
      <p>Seu pedido ${p.senha} continua guardado. Escolha outra forma ou tente de novo.</p>
      <div class="opcoes" style="margin-bottom:14px">${['pix', 'credito', 'debito'].map((m) => `<label class="opcao"><input type="radio" name="novo-metodo" value="${m}" ${m === p.pagamento.metodo ? 'checked' : ''}>${{ pix: 'PIX', credito: 'Cartão de crédito', debito: 'Cartão de débito' }[m]}</label>`).join('')}</div>
      <button class="btn bloco" data-acao="tentar-de-novo" data-id="${id}">Tentar pagar de novo</button>
      <button class="btn bloco perigo" style="margin-top:10px" data-acao="cancelar-cliente" data-id="${id}">Cancelar pedido</button>`;
  } else if (ui.fase === 'escolha') {
    corpo = `
      <div class="provedor" aria-label="Ambiente do provedor de pagamento">
        <div class="provedor-topo"><span>PagaJá - checkout seguro</span><span style="font-weight:400;font-size:.85rem">sandbox</span></div>
        <div class="provedor-corpo">
          <p style="margin:0 0 4px">Raízes do Nordeste - pedido ${p.senha}</p>
          <p style="font-size:1.6rem;font-weight:700;margin:0 0 10px">${brl(p.total)}</p>
          ${p.pagamento.metodo === 'pix' ? '<div class="qr" role="img" aria-label="QR Code PIX ilustrativo"></div><p style="text-align:center;font-size:.9rem">Abra o app do seu banco e leia o código.<br>Válido por 10 minutos.</p>' : `<p>${metodoNome}: os dados do cartão seriam digitados aqui, na página do provedor, que devolve à Raízes apenas um token e o resultado.</p>`}
          <div class="sandbox">
            <b>Resultado simulado (ambiente de testes)</b>
            <div class="opcoes" style="margin-top:8px">
              ${[['aprovar', 'Aprovar'], ['recusar', 'Recusar (banco nega)'], ['sem-resposta', 'Sem resposta (falha de rede)']].map(([v, n]) => `<label class="opcao" style="padding:10px"><input type="radio" name="cenario" value="${v}" data-acao="cenario" data-id="${id}" ${ui.cenario === v ? 'checked' : ''}>${n}</label>`).join('')}
            </div>
          </div>
          <button class="btn bloco" style="margin-top:14px;background:#0E7C66;border-color:#0E7C66" data-acao="confirmar-pagamento" data-id="${id}">${p.pagamento.metodo === 'pix' ? 'Já paguei' : 'Pagar'} ${brl(p.total)}</button>
        </div>
      </div>
      <button class="link" style="margin-top:14px" data-acao="cancelar-cliente" data-id="${id}">Desistir e cancelar o pedido</button>`;
  } else if (ui.fase === 'processando') {
    corpo = `<div class="provedor"><div class="provedor-topo"><span>PagaJá</span></div><div class="provedor-corpo" style="text-align:center"><div class="girando" aria-hidden="true"></div><p role="status"><b>Aguardando confirmação do provedor…</b><br>Não feche esta tela.</p></div></div>`;
  } else if (ui.fase === 'conciliando') {
    corpo = `<div class="caixa" style="text-align:center"><div class="girando" aria-hidden="true"></div><p role="status"><b>O provedor demorou a responder.</b><br>Estamos conferindo se o pagamento foi feito, para não cobrar duas vezes.</p></div>`;
  } else if (ui.fase === 'sem-confirmacao') {
    corpo = `<div class="alerta" role="alert"><b>Ainda não temos a confirmação.</b> Seu pedido ${p.senha} está guardado como "aguardando pagamento". Se o valor foi debitado, ele será reconhecido automaticamente; se não, nada será cobrado.</div>
      <button class="btn bloco" data-acao="conciliar" data-id="${id}">Verificar de novo</button>`;
  }
  return layout(`${cab('Pagamento do pedido ' + p.senha)}<div style="max-width:520px">${corpo}</div>`);
}

async function pagar(id) {
  const p = S.pedido(id);
  const ui = pagUI[id];
  ui.fase = 'processando'; render();
  const r = await solicitarPagamento({ chaveIdempotencia: p.pagamento.chaveIdempotencia, valor: p.total, metodo: p.pagamento.metodo, cenario: ui.cenario });
  if (r.status === 'timeout') { await conciliar(id); return; }
  S.registrarPagamento(id, r);
  ui.fase = 'escolha';
  if (r.status === 'aprovado') { S.limparSacola(); checkout = { cupom: null, cupomTexto: '', recompensa: null, pagamento: 'pix', erroCupom: '' }; toast('Pagamento aprovado'); go(`#/pedido/${id}`); }
  else render();
}

async function conciliar(id) {
  const p = S.pedido(id);
  pagUI[id].fase = 'conciliando'; render();
  S.registrarPagamento(id, { status: 'timeout' });
  const r = await consultarPagamento(p.pagamento.chaveIdempotencia);
  if (r.status === 'aprovado') {
    S.registrarPagamento(id, { ...r, conciliado: true });
    S.limparSacola(); toast('Pagamento confirmado na conferência'); go(`#/pedido/${id}`); return;
  }
  pagUI[id].fase = 'sem-confirmacao'; render();
}

// acompanhamento
function vPedido(id) {
  const p = S.pedido(id);
  if (!p) return layout('<p>Pedido não encontrado.</p>');
  if (['AGUARDANDO_PAGAMENTO', 'PAGAMENTO_RECUSADO'].includes(p.status)) { location.hash = `#/pagamento/${id}`; return ''; }
  const u = unidade(p.unidadeId);
  const passos = [['RECEBIDO', 'Pagamento aprovado e pedido recebido'], ['EM_PREPARO', 'Em preparo na cozinha'], ['PRONTO', 'Pronto: mostre a senha no balcão'], ['ENTREGUE', 'Retirado']];
  const atual = STATUS[p.status].passo;
  const cancelado = p.status === 'CANCELADO';
  return layout(`
    ${cab('Pedido ' + p.senha, '#/pedidos')}
    <div class="duas">
      <div class="caixa" aria-live="polite">
        ${cancelado ? `<div class="alerta"><b>Pedido cancelado.</b> ${esc(p.historico.at(-1).motivo || '')} ${p.pago ? 'O estorno é feito pelo provedor de pagamento em até 2 dias úteis.' : ''}</div>` : `
        <p class="suave" style="margin:0">Sua senha de retirada</p>
        <p class="senha-retirada">${p.senha}</p>
        <p style="margin:6px 0 0"><b>${STATUS[p.status].rotulo}</b> - ${esc(u.nome)}</p>
        <ol class="linha-tempo">${passos.map(([s, t], i) => {
          const h = p.historico.find((x) => x.status === s);
          return `<li class="${i + 1 < atual || p.status === 'ENTREGUE' ? 'feito' : i + 1 === atual ? 'atual' : ''}">${t}${h ? ` <span class="suave">- ${hora(h.quando)}</span>` : ''}</li>`;
        }).join('')}</ol>
        ${p.status === 'PRONTO' ? '<p class="aviso-lgpd" style="border-color:var(--milho);background:#FFF8DC"><b>Pode vir buscar!</b> Mostre a senha no balcão.</p>' : ''}
        ${['RECEBIDO', 'EM_PREPARO'].includes(p.status) ? `<p class="suave" style="font-size:.9rem">Esta tela atualiza sozinha. Para ver o pedido andar, abra a <a href="#/cozinha" target="_blank">tela da cozinha</a> em outra aba ou <button class="link" data-acao="simular-cozinha" data-id="${p.id}">simule o próximo passo</button>.</p>` : ''}
        ${p.status === 'RECEBIDO' ? `<button class="btn perigo peq" data-acao="cancelar-cliente" data-id="${p.id}">Cancelar pedido</button>` : ''}`}
      </div>
      <div class="caixa fixo">
        <h2 style="font-size:1.1rem">Itens</h2>
        ${p.itens.map((i) => `<div class="linha-total"><span>${i.qtd}× ${esc(i.nome)}${i.obs ? `<br><small>${esc(i.obs)}</small>` : ''}</span></div>`).join('')}
        ${p.dCupom ? `<div class="linha-total"><span>Cupom ${p.cupom.codigo}</span><span>−${brl(p.dCupom)}</span></div>` : ''}
        ${p.dNivel ? `<div class="linha-total"><span>Desconto do nível</span><span>−${brl(p.dNivel)}</span></div>` : ''}
        ${p.dRecompensa ? `<div class="linha-total"><span>Recompensa</span><span>−${brl(p.dRecompensa)}</span></div>` : ''}
        <div class="linha-total grande"><span>Pago</span><span>${brl(p.total)}</span></div>
        <p class="suave" style="font-size:.88rem;margin:8px 0 0">${CANAIS[p.canal]} - ${{ pix: 'PIX', credito: 'Crédito', debito: 'Débito', dinheiro: 'Dinheiro' }[p.pagamento.metodo]} - transação ${esc(p.pagamento.transacao || '-')}</p>
      </div>
    </div>`, 'pedidos');
}

function vPedidos() {
  const usuario = S.usuarioAtual();
  const e = S.get();
  const meus = usuario ? e.pedidos.filter((p) => p.clienteId === usuario.id) : e.pedidos.filter((p) => (e.pedidosAnonimos || []).includes(p.id));
  return layout(`
    ${cab('Meus pedidos')}
    ${!usuario ? '<p class="suave">Mostrando os pedidos feitos neste aparelho. <a href="#/entrar">Entre</a> para ver o histórico da conta.</p>' : ''}
    ${meus.length ? `<div class="grade">${meus.map((p) => `<a class="cartao-unidade" style="text-decoration:none;color:inherit" href="#/pedido/${p.id}">
        <strong>${p.senha} - ${STATUS[p.status].rotulo}</strong>
        <span class="suave">${esc(unidade(p.unidadeId).nome)} - ${dataHora(p.criadoEm)} - ${brl(p.total)}</span></a>`).join('')}</div>`
      : '<div class="caixa nevoa"><p>Você ainda não fez pedidos.</p><a class="btn" href="#/cardapio">Ver o cardápio</a></div>'}`, 'pedidos');
}

// fidelidade e promoções
function vFidelidade() {
  const usuario = S.usuarioAtual();
  if (!usuario) return layout(`${cab('Programa Raízes')}<div class="caixa nevoa"><p>A cada R$ 1 pago você ganha 1 ponto. Troque pontos por café, bolo e tapioca, e suba de nível para ganhar desconto em todo pedido.</p><a class="btn" href="#/cadastro">Criar conta</a> <a class="btn sec" href="#/entrar?volta=fidelidade">Entrar</a></div>${tabelaNiveis()}`, 'fidelidade');
  if (!usuario.consentimentos.fidelidade) return layout(`${cab('Programa Raízes')}<div class="caixa nevoa"><p>Para participar, precisamos da sua autorização para guardar seu histórico de pedidos e somar pontos. Você pode desistir quando quiser.</p><button class="btn" data-acao="ativar-fidelidade">Autorizar e participar</button></div>${tabelaNiveis()}`, 'fidelidade');
  const nivel = nivelPorPontos(usuario.pontosAcumulados);
  const prox = proximoNivel(usuario.pontosAcumulados);
  const pct = prox ? Math.round((usuario.pontosAcumulados - nivel.min) / (prox.min - nivel.min) * 100) : 100;
  return layout(`
    ${cab('Programa Raízes')}
    <div class="duas"><div>
      <div class="cartao-fidelidade">
        <p style="margin:0">Nível ${nivel.nome}${nivel.desconto ? ` - ${nivel.desconto}% em todo pedido` : ''}</p>
        <p class="pts">${usuario.pontos} <span style="font-size:1rem;font-family:var(--corpo)">pontos para trocar</span></p>
        <div class="barra" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Progresso até o próximo nível"><span style="width:${pct}%"></span></div>
        <p style="margin:0 0 10px;font-size:.92rem">${prox ? `Faltam ${prox.min - usuario.pontosAcumulados} pontos para o nível ${prox.nome} (${prox.desconto}% de desconto)` : 'Você está no nível mais alto.'}</p>
      </div>
      <h2>Trocar pontos</h2>
      <div class="grade">${RECOMPENSAS.map((r) => `<div class="caixa" style="display:flex;justify-content:space-between;gap:12px;align-items:center;margin:0"><span><b>${esc(r.nome)}</b><br><span class="suave">${r.pontos} pontos</span></span>${usuario.pontos >= r.pontos ? `<button class="btn peq" data-acao="usar-recompensa" data-id="${r.id}">Usar no próximo pedido</button>` : `<span class="selo">faltam ${r.pontos - usuario.pontos}</span>`}</div>`).join('')}</div>
    </div><div class="fixo">${tabelaNiveis()}<p class="aviso-lgpd"><strong>Seus dados no programa:</strong> usamos só o histórico de pedidos para calcular pontos. <a href="#/privacidade">Gerenciar autorização</a></p></div></div>`, 'fidelidade');
}

const tabelaNiveis = () => `<div class="caixa"><h2 style="font-size:1.05rem">Níveis</h2><table class="tabela"><thead><tr><th>Nível</th><th>Pontos acumulados</th><th>Desconto</th></tr></thead><tbody>${NIVEIS.map((n) => `<tr><td>${n.nome}</td><td>a partir de ${n.min}</td><td>${n.desconto ? n.desconto + '% em todo pedido' : '-'}</td></tr>`).join('')}</tbody></table></div>`;

function vPromocoes() {
  const e = S.get();
  const usuario = S.usuarioAtual();
  const lista = PROMOCOES.filter((p) => !p.segmentada || usuario?.consentimentos?.perfil);
  const ocultas = PROMOCOES.length - lista.length;
  return layout(`
    ${cab('Promoções')}
    <div class="lista-prod">${lista.map((p) => {
      const ativa = p.regra !== 'temporada-junina' || e.junino;
      return `<div class="caixa" style="margin:0;${ativa ? '' : 'opacity:.6'}">
        <h2 style="font-size:1.1rem">${esc(p.titulo)}</h2><p>${esc(p.desc)}</p>
        <p style="margin:0"><span class="selo ${ativa ? 'ok' : ''}">${ativa ? 'Ativa' : 'Volta em junho'}</span>${p.segmentada ? '<span class="selo alerta">Só para você</span>' : ''}<span class="selo">${p.canais.map((c) => CANAIS[c]).join(', ')}</span></p>
        <p style="margin:10px 0 0">Cupom: <b style="font-size:1.1rem;letter-spacing:.04em">${p.cupom}</b> ${ativa ? `<button class="link" data-acao="copiar-cupom" data-cupom="${p.cupom}">Usar na sacola</button>` : ''}</p>
      </div>`;
    }).join('')}</div>
    ${ocultas ? `<p class="aviso-lgpd" style="margin-top:18px"><strong>Há ofertas personalizadas disponíveis.</strong> Elas usam sua data de nascimento e frequência de pedidos, e só aparecem se você autorizar. <a href="#/privacidade">Decidir na Central de privacidade</a></p>` : ''}`, 'promocoes');
}

// conta, cadastro, login
function vEntrar(params) {
  return layout(`
    ${cab('Entrar')}
    <form class="caixa" style="max-width:460px" data-form="entrar" data-volta="${esc(params.get('volta') || '')}" novalidate>
      <div class="campo"><label for="em">E-mail</label><input id="em" name="email" type="email" autocomplete="email" required></div>
      <div class="campo"><label for="se">Senha</label><input id="se" name="senha" type="password" autocomplete="current-password" required></div>
      <p id="erro-login" class="msg-erro" role="alert"></p>
      <button class="btn bloco">Entrar</button>
      <p style="margin:14px 0 0">Não tem conta? <a href="#/cadastro">Criar conta</a></p>
    </form>`, 'conta');
}

function vCadastro() {
  return layout(`
    ${cab('Criar conta', '#/entrar')}
    <form class="caixa" style="max-width:560px" data-form="cadastro" novalidate>
      <p class="aviso-lgpd"><strong>Pedimos só o necessário.</strong> Nome, e-mail e celular servem para entrar na conta e avisar quando o pedido ficar pronto. O resto é opcional e você decide abaixo.</p>
      ${campo('nome', 'Nome completo', 'text', 'name')}
      ${campo('email', 'E-mail', 'email', 'email')}
      ${campo('telefone', 'Celular com DDD', 'tel', 'tel', 'Usado para avisos do pedido. Não é seu identificador na rede.')}
      ${campo('senha', 'Senha', 'password', 'new-password', 'Pelo menos 8 caracteres, com letras e números.')}
      ${campo('nascimento', 'Data de nascimento (opcional)', 'date', 'bday', 'Só é usada se você autorizar ofertas personalizadas, como o presente de aniversário.')}
      <fieldset style="border:0;padding:0;margin:8px 0 16px">
        <legend class="rotulo">Como podemos usar seus dados</legend>
        <p class="suave" style="font-size:.9rem;margin:4px 0 0">Cada opção é independente e vem desmarcada. Dá para mudar depois na Central de privacidade.</p>
        ${FINALIDADES.map((f) => `<label class="check"><input type="checkbox" name="c-${f.id}"><span><strong>${f.nome}</strong><span class="suave">${f.desc}</span></span></label>`).join('')}
        <label class="check" id="campo-termos"><input type="checkbox" name="termos" required><span><strong>Li e aceito os termos de uso e a <a href="#/politica" target="_blank">política de privacidade</a></strong><span class="suave">Obrigatório para criar a conta.</span></span></label>
        <span class="msg-erro" id="erro-termos" role="alert"></span>
      </fieldset>
      <p id="erro-cadastro" class="msg-erro" role="alert"></p>
      <button class="btn bloco">Criar conta</button>
    </form>`, 'conta');
}

const campo = (n, rot, tipo, auto, ajuda = '') => `<div class="campo" id="campo-${n}"><label for="f-${n}">${rot}</label><input id="f-${n}" name="${n}" type="${tipo}" autocomplete="${auto}" aria-describedby="m-${n}" ${n === 'telefone' ? 'inputmode="numeric" data-mascara="tel"' : ''}><span id="m-${n}" class="ajuda" data-ajuda="${esc(ajuda)}">${ajuda}</span></div>`;

function vConta() {
  const usuario = S.usuarioAtual();
  if (!usuario) return vEntrar(new URLSearchParams());
  return layout(`
    ${cab('Minha conta')}
    <div class="caixa"><p style="margin:0"><b>${esc(usuario.nome)}</b><br>${esc(usuario.email)}<br>${esc(usuario.telefone)}</p></div>
    <div class="grade">
      <a class="cartao-unidade" style="text-decoration:none;color:inherit" href="#/privacidade"><strong>Central de privacidade</strong><span class="suave">Autorizações, cópia dos seus dados e exclusão da conta</span></a>
      <a class="cartao-unidade" style="text-decoration:none;color:inherit" href="#/unidades"><strong>Unidade preferida</strong><span class="suave">${esc(unidade(S.get().unidadeId)?.nome || 'Nenhuma escolhida')}</span></a>
      <a class="cartao-unidade" style="text-decoration:none;color:inherit" href="#/politica"><strong>Política de privacidade</strong><span class="suave">Versão 2026.11</span></a>
      <a class="cartao-unidade" style="text-decoration:none;color:inherit" href="#/"><strong>Outros canais do protótipo</strong><span class="suave">Totem, balcão, cozinha e gerência</span></a>
    </div>
    <button class="btn sec" style="margin-top:18px" data-acao="sair">Sair da conta</button>`, 'conta');
}

// LGPD
function vPrivacidade() {
  const usuario = S.usuarioAtual();
  const e = S.get();
  if (!usuario) return layout(`${cab('Central de privacidade')}<div class="caixa nevoa"><p>Entre na sua conta para ver e mudar suas autorizações, baixar seus dados ou excluir a conta.</p><a class="btn" href="#/entrar?volta=privacidade">Entrar</a></div>
    <div class="caixa"><h2 style="font-size:1.05rem">Neste aparelho</h2><p>Medição de uso: <b>${e.cookies?.analiticos ? 'permitida' : 'não permitida'}</b></p><button class="btn sec peq" data-acao="rever-cookies">Mudar</button></div>`, 'conta');
  const h = usuario.historicoConsentimento.slice(0, 5);
  return layout(`
    ${cab('Central de privacidade', '#/conta')}
    <div class="duas"><div>
      <form class="caixa" data-form="consentimentos">
        <h2>Suas autorizações</h2>
        ${FINALIDADES.map((f) => `<label class="check"><input type="checkbox" name="c-${f.id}" ${usuario.consentimentos[f.id] ? 'checked' : ''}><span><strong>${f.nome}</strong><span class="suave">${f.desc}<br><small>Base legal: ${f.base}</small></span></span></label>`).join('')}
        <div class="campo" style="margin-top:14px"><label for="nasc">Data de nascimento (opcional)</label><input id="nasc" name="nascimento" type="date" value="${esc(usuario.nascimento || '')}"><span class="ajuda">Apague o campo para remover a data da sua conta.</span></div>
        <button class="btn">Salvar autorizações</button>
      </form>
      <div class="caixa"><h2>Seus direitos</h2>
        <p>Você pode pedir uma cópia de tudo o que guardamos sobre você, corrigir dados ou excluir a conta.</p>
        <button class="btn sec" data-acao="exportar">Baixar meus dados (JSON)</button>
        <button class="btn perigo" style="margin-top:10px" data-acao="excluir-conta">Excluir minha conta</button>
        <p class="suave" style="font-size:.9rem;margin:12px 0 0">Ao excluir, apagamos nome, contato e pontos. Os pedidos ficam sem identificação, guardados só pelo prazo exigido pela legislação fiscal. Encarregado de dados: privacidade@raizesdonordeste.com.br</p>
      </div>
    </div><div class="fixo">
      <div class="caixa"><h2 style="font-size:1.05rem">Histórico de autorizações</h2>
        <table class="tabela"><thead><tr><th>Quando</th><th>Fidelidade</th><th>Ofertas</th><th>Personaliz.</th></tr></thead><tbody>
        ${h.map((x) => `<tr><td>${dataHora(x.quando)}</td><td>${x.fidelidade ? 'sim' : 'não'}</td><td>${x.marketing ? 'sim' : 'não'}</td><td>${x.perfil ? 'sim' : 'não'}</td></tr>`).join('')}
        </tbody></table>
      </div>
      <div class="caixa"><h2 style="font-size:1.05rem">Neste aparelho</h2><p>Medição de uso: <b>${e.cookies?.analiticos ? 'permitida' : 'não permitida'}</b></p><button class="btn sec peq" data-acao="rever-cookies">Mudar</button></div>
    </div></div>`, 'conta');
}

function vPolitica() {
  return layout(`
    ${cab('Política de privacidade')}
    <article class="caixa" style="max-width:760px">
      <p class="suave">Versão 2026.11 - resumo em linguagem simples</p>
      <h2 style="font-size:1.1rem">Quais dados usamos e por quê</h2>
      <table class="tabela"><thead><tr><th>Dado</th><th>Para quê</th><th>Base legal (LGPD)</th></tr></thead><tbody>
        <tr><td>Nome, e-mail, celular</td><td>Sua conta e avisos do pedido</td><td>Execução de contrato (art. 7º, V)</td></tr>
        <tr><td>Itens e valores dos pedidos</td><td>Preparar, entregar e emitir nota fiscal</td><td>Contrato e obrigação legal (art. 7º, II e V)</td></tr>
        <tr><td>Histórico de pedidos</td><td>Programa de pontos</td><td>Consentimento (art. 7º, I)</td></tr>
        <tr><td>Data de nascimento, frequência</td><td>Ofertas personalizadas</td><td>Consentimento (art. 7º, I)</td></tr>
        <tr><td>Uso do app sem identificação</td><td>Melhorar o cardápio e as telas</td><td>Consentimento (art. 7º, I)</td></tr>
      </tbody></table>
      <h2 style="font-size:1.1rem;margin-top:18px">O que não fazemos</h2>
      <p>Não guardamos dados de cartão: o pagamento é feito pelo provedor PagaJá, que nos devolve apenas o resultado. Não vendemos dados. Relatórios da matriz usam números agregados, sem identificar clientes. A equipe da loja vê só o seu primeiro nome e a senha do pedido.</p>
      <h2 style="font-size:1.1rem">Seus direitos (art. 18)</h2>
      <p>Confirmar e acessar seus dados, corrigir, pedir portabilidade, revogar autorizações e excluir a conta, direto na <a href="#/privacidade">Central de privacidade</a>. Todo acesso a dados pessoais pela equipe é registrado em auditoria.</p>
    </article>`, 'conta');
}

// roteador
const rotas = [
  [/^#?\/?$/, vHub],
  [/^#\/unidades$/, vUnidades],
  [/^#\/cardapio$/, vCardapio],
  [/^#\/sacola$/, vSacola],
  [/^#\/checkout$/, vCheckout],
  [/^#\/pagamento\/(.+)$/, (id) => vPagamento(id), true],
  [/^#\/pedido\/(.+)$/, (id) => vPedido(id), true],
  [/^#\/pedidos$/, vPedidos, true],
  [/^#\/fidelidade$/, vFidelidade],
  [/^#\/promocoes$/, vPromocoes],
  [/^#\/entrar$/, (_, q) => vEntrar(q)],
  [/^#\/cadastro$/, vCadastro],
  [/^#\/conta$/, vConta],
  [/^#\/privacidade$/, vPrivacidade],
  [/^#\/politica$/, vPolitica],
  ...rotasTotem,
  ...rotasEquipe,
];

let rotaViva = false;
let rotaAnterior = '';
export function render() {
  const [caminho, query] = location.hash.split('?');
  const q = new URLSearchParams(query || '');
  for (const [re, fn, viva] of rotas) {
    const m = caminho.match(re) || (caminho === '' && re.test('#/') ? ['#/'] : null);
    if (m) {
      rotaViva = !!viva;
      const html = fn(m[1], q);
      if (html) app.innerHTML = html;
      if (caminho !== rotaAnterior) { window.scrollTo(0, 0); document.getElementById('conteudo')?.focus({ preventScroll: true }); rotaAnterior = caminho; }
      document.title = tituloPagina();
      return;
    }
  }
  app.innerHTML = layout(`<h1>Página não encontrada</h1><a class="btn" href="#/cardapio">Ir para o cardápio</a>`);
}
const tituloPagina = () => { const h = document.querySelector('main h1'); return (h ? h.textContent.trim() + ' - ' : '') + 'Raízes do Nordeste'; };
export const go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };

window.addEventListener('hashchange', render);
S.assinar((_, info) => { if (info?.externo && rotaViva) render(); });

// ações (delegação de eventos)
const acoes = {
  'cookies': (el) => { S.atualizar((e) => { e.cookies = { essenciais: true, analiticos: el.dataset.valor === 'todos', quando: new Date().toISOString() }; }); toast(el.dataset.valor === 'todos' ? 'Medição de uso permitida' : 'Só armazenamento essencial'); render(); },
  'rever-cookies': () => { S.atualizar((e) => { e.cookies = null; }); render(); },
  'resetar': () => { if (confirm('Apagar todos os dados desta demonstração neste navegador?')) { S.resetar(); toast('Demonstração reiniciada'); render(); } },
  'trocar-unidade': () => go('#/unidades'),
  'escolher-unidade': (el) => {
    const e = S.get();
    if (e.sacola.itens.length && e.sacola.unidadeId !== el.dataset.id && !confirm('Trocar de unidade esvazia a sacola, porque o cardápio e os preços mudam. Continuar?')) return;
    S.definirUnidade(el.dataset.id); go('#/cardapio');
  },
  'rolar': (el, ev) => { ev.preventDefault(); document.getElementById(el.dataset.alvo)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); },
  'abrir-produto': (el) => modalProduto(el.dataset.id),
  'qtd': (el) => { S.alterarQtd(Number(el.dataset.idx), Number(el.dataset.d)); render(); },
  'recompensa': (el) => {
    const r = RECOMPENSAS.find((x) => x.id === el.value);
    if (r && !S.get().sacola.itens.some((i) => i.produtoId === r.produto)) { toast(`Adicione ${r.nome.toLowerCase()} à sacola para usar esta recompensa.`, 'erro'); el.checked = false; return; }
    checkout.recompensa = el.value || null; render();
  },
  'usar-recompensa': (el) => { checkout.recompensa = el.dataset.id; const r = RECOMPENSAS.find((x) => x.id === el.dataset.id); if (S.get().unidadeId) { S.adicionar(r.produto, 1); } toast('Recompensa na sacola'); go('#/sacola'); },
  'copiar-cupom': (el) => { checkout.cupomTexto = el.dataset.cupom; go('#/sacola'); },
  'cenario': (el) => { pagUI[el.dataset.id].cenario = el.value; },
  'confirmar-pagamento': (el) => pagar(el.dataset.id),
  'conciliar': (el) => conciliar(el.dataset.id),
  'tentar-de-novo': (el) => { const m = document.querySelector('input[name=novo-metodo]:checked')?.value; S.tentarNovamente(el.dataset.id, m); pagUI[el.dataset.id] = { fase: 'escolha', cenario: 'aprovar' }; render(); },
  'cancelar-cliente': (el) => { if (confirm('Cancelar este pedido?')) { S.mudarStatus(el.dataset.id, 'CANCELADO', 'cliente', 'Cancelado pelo cliente'); toast('Pedido cancelado'); go(`#/pedidos`); } },
  'simular-cozinha': (el) => { const p = S.pedido(el.dataset.id); const prox = { RECEBIDO: 'EM_PREPARO', EM_PREPARO: 'PRONTO' }[p.status]; if (prox) S.mudarStatus(p.id, prox, 'cozinha (simulação)'); render(); },
  'ativar-fidelidade': () => { S.atualizarConsentimentos({ fidelidade: true }); toast('Você agora junta pontos'); render(); },
  'sair': () => { S.sair(); toast('Você saiu da conta'); go('#/cardapio'); },
  'exportar': () => {
    const dados = S.exportarDados();
    const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'meus-dados-raizes.json' });
    a.click(); URL.revokeObjectURL(a.href); toast('Cópia dos seus dados baixada');
  },
  'excluir-conta': () => {
    const { modal, fechar } = abrirModal(`<div class="modal-topo"><h2>Excluir sua conta?</h2><button class="fechar" data-fechar aria-label="Fechar">×</button></div>
      <p>Seus dados pessoais e <b>${S.usuarioAtual().pontos} pontos</b> serão apagados e não dá para desfazer. Pedidos antigos ficam sem identificação.</p>
      <div class="campo"><label for="conf">Digite EXCLUIR para confirmar</label><input id="conf" type="text" autocomplete="off"></div>
      <button class="btn perigo bloco" id="ok">Excluir minha conta</button>`, { rotulo: 'Confirmar exclusão' });
    modal.querySelector('#ok').addEventListener('click', () => {
      if (modal.querySelector('#conf').value.trim().toUpperCase() !== 'EXCLUIR') return toast('Digite EXCLUIR para confirmar.', 'erro');
      S.excluirConta(); fechar(); toast('Conta excluída'); go('#/cardapio');
    });
  },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-acao]');
  if (!el || el.getAttribute('aria-disabled') === 'true') return;
  const fn = acoes[el.dataset.acao] || window.__acoesExtras?.[el.dataset.acao];
  if (fn) { if (el.tagName === 'A' && el.dataset.acao !== 'rolar') ev.preventDefault(); fn(el, ev); }
});
document.addEventListener('change', (ev) => {
  const el = ev.target;
  if (el.matches('input[type=radio][data-acao]')) acoes[el.dataset.acao]?.(el, ev);
});
document.addEventListener('input', (ev) => {
  if (ev.target.dataset.mascara === 'tel') ev.target.value = mascararTelefone(ev.target.value);
});

// formulários
const forms = {
  async cupom(f) {
    const e = S.get();
    checkout.cupomTexto = f.cupom.value.trim().toUpperCase();
    const r = aplicarCupom(checkout.cupomTexto, e.sacola.itens, e.sacola.unidadeId, contextoCupom());
    if (r.ok) { checkout.cupom = r; checkout.erroCupom = ''; toast(`Cupom ${r.promo.cupom} aplicado`); } else { checkout.cupom = null; checkout.erroCupom = r.erro; }
    render();
    document.getElementById('cupom')?.focus();
  },
  async checkout(f) {
    const nome = f.nome.value.trim();
    if (!nome) { f.nome.closest('.campo').classList.add('erro'); toast('Informe um nome para chamarmos na retirada.', 'erro'); f.nome.focus(); return; }
    const e = S.get();
    checkout.pagamento = f.pagamento.value;
    const p = S.criarPedido({ canal: canalCliente(), unidadeId: e.sacola.unidadeId, itens: e.sacola.itens, cupom: checkout.cupom, recompensa: checkout.recompensa, pagamento: checkout.pagamento, nomeRetirada: nome });
    if (!S.usuarioAtual()) S.atualizar((x) => { x.pedidosAnonimos = [...(x.pedidosAnonimos || []), p.id]; });
    go(`#/pagamento/${p.id}`);
  },
  async entrar(f) {
    const r = await S.entrar(f.email.value, f.senha.value);
    if (!r.ok) { f.querySelector('#erro-login').textContent = r.erro; return; }
    toast(`Olá, ${r.usuario.nome.split(' ')[0]}`);
    go('#/' + (f.dataset.volta || 'cardapio'));
  },
  async cadastro(f) {
    const v = { nome: f.nome.value, email: f.email.value, telefone: f.telefone.value, senha: f.senha.value, nascimento: f.nascimento.value };
    let primeiroErro = null;
    for (const k of Object.keys(v)) {
      const erro = validar[k](v[k]);
      const c = f.querySelector('#campo-' + k), m = f.querySelector('#m-' + k);
      c.classList.toggle('erro', !!erro);
      m.className = erro ? 'msg-erro' : 'ajuda';
      m.textContent = erro || m.dataset.ajuda;
      f[k].setAttribute('aria-invalid', !!erro);
      if (erro && !primeiroErro) primeiroErro = f[k];
    }
    const termos = f.termos.checked;
    f.querySelector('#erro-termos').textContent = termos ? '' : 'Para criar a conta, aceite os termos de uso e a política de privacidade.';
    if (!termos && !primeiroErro) primeiroErro = f.termos;
    if (primeiroErro) { primeiroErro.focus(); return; }
    const consentimentos = Object.fromEntries(FINALIDADES.map((x) => [x.id, f['c-' + x.id].checked]));
    if (v.nascimento && !consentimentos.perfil) v.nascimento = ''; // minimização: sem autorização, não guardamos
    const r = await S.cadastrar({ ...v, consentimentos });
    if (!r.ok) { f.querySelector('#erro-cadastro').textContent = r.erro; return; }
    toast('Conta criada');
    go(S.get().sacola.itens.length ? '#/sacola' : '#/cardapio');
  },
  async consentimentos(f) {
    const novos = Object.fromEntries(FINALIDADES.map((x) => [x.id, f['c-' + x.id].checked]));
    const nasc = f.nascimento.value;
    const erro = validar.nascimento(nasc);
    if (erro) return toast(erro, 'erro');
    S.atualizarConsentimentos(novos, { nascimento: novos.perfil ? nasc : '' });
    toast('Autorizações salvas');
    render();
  },
};
document.addEventListener('submit', (ev) => {
  const f = ev.target.closest('[data-form]');
  const fn = forms[f?.dataset.form] || window.__formsExtras?.[f?.dataset.form];
  if (fn) { ev.preventDefault(); fn(f); }
});

// início
S.semear().then(render);
