// Gera as evidências (prints) do protótipo com Chrome headless via DevTools Protocol.
// Uso: node tests/capturar-telas.mjs http://localhost:5180 docs/img
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const BASE = process.argv[2] || 'http://localhost:5180';
const OUT = process.argv[3] || 'docs/img';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
mkdirSync(OUT, { recursive: true });

const perfil = mkdtempSync(join(tmpdir(), 'raizes-cdp-'));
const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-port=9334', `--user-data-dir=${perfil}`, '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

let ws, idSeq = 0; const pend = new Map();
for (let i = 0; i < 40; i++) {
  try {
    const alvos = await (await fetch('http://127.0.0.1:9334/json')).json();
    const pag = alvos.find((a) => a.type === 'page');
    if (pag) { ws = new WebSocket(pag.webSocketDebuggerUrl); break; }
  } catch { /* ainda subindo */ }
  await espera(250);
}
await new Promise((r) => ws.addEventListener('open', r));
ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (d.id && pend.has(d.id)) { pend.get(d.id)(d); pend.delete(d.id); } });
const cdp = (method, params = {}) => new Promise((r) => { const id = ++idSeq; pend.set(id, r); ws.send(JSON.stringify({ id, method, params })); });

async function tela(w, h, mobile = false) {
  await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: mobile ? 2 : 1, mobile });
}
async function ir(hash, ms = 500) { await js(`location.hash = ${JSON.stringify(hash)}`); await espera(ms); }
async function js(expr) {
  const r = await cdp('Runtime.evaluate', { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) console.error('JS:', expr.slice(0, 80), r.result.exceptionDetails.exception?.description);
  return r.result?.result?.value;
}
async function foto(nome, cheia = false) {
  await espera(350);
  await js(`if(!document.getElementById('cap-css')){const s=document.createElement('style');s.id='cap-css';s.textContent='#toasts{display:none!important}';document.head.appendChild(s);}`);
  await js(`document.getElementById('cap-css').textContent = '#toasts{display:none!important}' + (${cheia} ? '.topo{position:static!important}.abas-cat{position:static!important}' : '')`);
  if (cheia) await js('window.scrollTo(0,0)');
  const params = { format: 'png' };
  if (cheia) {
    const r0 = await cdp('Runtime.evaluate', { expression: 'JSON.stringify([document.documentElement.clientWidth, document.documentElement.scrollHeight])', returnByValue: true });
    const [w, h] = JSON.parse(r0.result.result.value);
    params.captureBeyondViewport = true; params.clip = { x: 0, y: 0, width: w, height: Math.min(h, 2400), scale: 1 };
  }
  const r = await cdp('Page.captureScreenshot', params);
  writeFileSync(join(OUT, nome + '.png'), Buffer.from(r.result.data, 'base64'));
  console.log('ok', nome);
}
const clica = (sel) => js(`document.querySelector(${JSON.stringify(sel)}).click()`);

await cdp('Page.enable'); await cdp('Runtime.enable');
await tela(1366, 820);
await cdp('Page.navigate', { url: BASE + '/#/' }); await espera(1800);
await js('localStorage.clear(); location.reload()'); await espera(1800);
await foto('13-desktop-canais');

// ---------------- APP (mobile 390x844)
await tela(390, 844, true);
await ir('#/unidades'); await foto('01-mobile-unidades-cookies');
await clica('[data-valor=essenciais]'); await clica('[data-id="rec-boavista"]'); await espera(500);
await foto('02-mobile-cardapio');
await clica('[data-acao=abrir-produto][data-id="tap-queijo"]'); await espera(400);
await js(`document.querySelector('#obs').value='Bem tostada'`); await foto('03-mobile-produto');
await clica('#add'); await clica('[data-acao=abrir-produto][data-id="beb-cafe"]'); await clica('.modal [data-q="1"]'); await clica('#add');
await ir('#/entrar?volta=sacola');
await js(`const f=document.querySelector('[data-form=entrar]'); f.email.value='maria@exemplo.com'; f.senha.value='Raizes2026'; f.requestSubmit();`); await espera(800);
await js(`const c=document.querySelector('[data-form=cupom]'); c.cupom.value='CAFEDOBRO'; c.requestSubmit();`); await espera(400);
await js('window.scrollTo(0, 0)'); await foto('04-mobile-sacola', true);
await ir('#/checkout'); await foto('05-mobile-checkout', true);
await js(`const f=document.querySelector('[data-form=checkout]'); f.querySelector('input[value=credito]').checked=true; f.requestSubmit();`); await espera(600);
await foto('06-mobile-pagamento-provedor', true);
await js(`document.querySelector('input[name=cenario][value=recusar]').click(); document.querySelector('[data-acao=confirmar-pagamento]').click();`); await espera(600);
await foto('06b-mobile-pagamento-processando');
await espera(2600); await foto('07-mobile-pagamento-recusado');
await js(`document.querySelector('input[name=novo-metodo][value=pix]').checked=true; document.querySelector('[data-acao=tentar-de-novo]').click();`); await espera(300);
await js(`document.querySelector('input[name=cenario][value="sem-resposta"]').click(); document.querySelector('[data-acao=confirmar-pagamento]').click();`); await espera(7000);
await foto('07b-mobile-conciliando');
await espera(2500); await foto('08-mobile-status', true);
await clica('[data-acao=simular-cozinha]'); await espera(400); await foto('08b-mobile-status-preparo', true);
await ir('#/fidelidade'); await foto('09-mobile-fidelidade', true);
await ir('#/promocoes'); await foto('12-mobile-promocoes', true);
await ir('#/privacidade'); await foto('11-mobile-privacidade', true);
await ir('#/conta'); await clica('[data-acao=sair]'); await espera(300);
await ir('#/cadastro');
await js(`const f=document.querySelector('[data-form=cadastro]'); f.nome.value='Jo'; f.email.value='joao@'; f.telefone.value='8199'; f.senha.value='abc'; f.nascimento.value='2020-01-01'; f.requestSubmit();`); await espera(300);
await js('window.scrollTo(0,0)'); await foto('10-mobile-cadastro-erros', true);
await ir('#/politica'); await foto('10b-mobile-politica', true);

// ---------------- WEB (desktop)
await tela(1366, 820);
await ir('#/cardapio'); await foto('14-desktop-cardapio');

// ---------------- TOTEM (1280x800)
await tela(1280, 800);
await ir('#/totem'); await foto('15-totem-inicio');
await clica('[data-acao=totem-comecar]'); await espera(300);
await clica('[data-acao=totem-add][data-id="tap-queijo"]'); await clica('[data-acao=totem-add][data-id="tap-coco"]'); await espera(4200);
await foto('16-totem-cardapio');
await clica('[data-acao=totem-identificar]'); await js(`document.querySelector('#tt').value='(81) 98877-1234'`); await foto('17-totem-identificacao');
await clica('.modal #ok'); await espera(300);
await clica('[data-acao=totem-revisar]'); await espera(4200); await foto('17b-totem-revisar');
await clica('[data-acao=totem-pagar][data-m=credito]'); await espera(300); await foto('17c-totem-pinpad');
await clica('[data-acao=totem-resultado][data-c=aprovar]'); await espera(2800); await foto('18-totem-senha');
await clica('[data-acao=totem-recomecar]');

// ---------------- EQUIPE
await tela(1366, 820);
await ir('#/cozinha'); await foto('19-cozinha');
await ir('#/balcao');
await clica('[data-acao=bal-add][data-id="tap-queijo"]'); await clica('[data-acao=bal-add][data-id="tap-coco"]'); await js(`document.querySelector('#bn').value='Joana'`);
await foto('20-balcao');
await clica('[data-acao=bal-aba][data-id=entrega]'); await js(`const f=document.querySelector('[data-form=entregar]'); f.senha.value='A044'; f.requestSubmit();`); await foto('20b-balcao-entrega-erro');
await ir('#/gerente'); await foto('21-gerencia-vendas');
await clica('[data-acao=ger-aba][data-id=cardapio]'); await foto('22-gerencia-cardapio');
await clica('[data-acao=ger-aba][data-id=campanhas]'); await foto('24-gerencia-campanhas');
await clica('[data-acao=ger-aba][data-id=auditoria]'); await foto('23-gerencia-auditoria');
await clica('[data-acao=ger-aba][data-id=vendas]');

await cdp('Page.navigate', { url: BASE + '/tests/tests.html' }); await espera(7000);
await foto('25-testes-automatizados', true);

ws.close(); proc.kill();
console.log('fim');
process.exit(0);
