// funcoes de tela usadas em todo lugar
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function toast(msg, tipo = '') {
  const el = document.createElement('div');
  el.className = 'toast ' + tipo;
  el.textContent = msg;
  document.getElementById('toasts').appendChild(el);
  setTimeout(() => el.remove(), 3800);
}

let fecharAtual = null;
export function abrirModal(html, { aoFechar, rotulo = 'Janela' } = {}) {
  const raiz = document.getElementById('modal-root');
  const anterior = document.activeElement;
  raiz.innerHTML = `<div class="fundo-modal" data-fundo><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(rotulo)}" tabindex="-1">${html}</div></div>`;
  const modal = raiz.querySelector('.modal');
  modal.focus();
  const fechar = () => { raiz.innerHTML = ''; document.removeEventListener('keydown', tecla); fecharAtual = null; aoFechar?.(); anterior?.focus?.(); };
  const tecla = (e) => { if (e.key === 'Escape') fechar(); };
  document.addEventListener('keydown', tecla);
  raiz.querySelector('[data-fundo]').addEventListener('click', (e) => { if (e.target.dataset.fundo !== undefined) fechar(); });
  raiz.querySelectorAll('[data-fechar]').forEach((b) => b.addEventListener('click', fechar));
  fecharAtual = fechar;
  return { modal, fechar };
}
export function fecharModal() { fecharAtual?.(); }

export const tempoDesde = (iso) => {
  const min = Math.floor((Date.now() - new Date(iso)) / 60000);
  return min < 1 ? 'agora' : `${min} min`;
};
export const hora = (iso) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
export const dataHora = (iso) => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });

// Ilustrações por categoria (formas simples, inspiradas em xilogravura).
const CORES = { tapiocas: '#F2B705', cuscuz: '#1F2F6B', combos: '#2C6E49', doces: '#C2371E', bebidas: '#2D4391', junino: '#F2B705' };
// Produtos com foto em img/<id>.jpg; os demais usam a ilustração da categoria.
const COM_FOTO = new Set(['tap-queijo', 'tap-carnesol', 'tap-coco', 'tap-frango', 'cus-ovo', 'cus-charque', 'cus-queijo', 'cmb-sertanejo', 'cmb-rapido', 'doc-macaxeira', 'doc-rolo', 'doc-pemoleque', 'beb-cafe', 'beb-cafeleite', 'beb-caja', 'beb-umbu', 'beb-cana', 'jun-canjica', 'jun-pamonha', 'jun-milho']);
export function arte(cat, classe = 'arte', produtoId = null) {
  if (produtoId && COM_FOTO.has(produtoId)) return `<img class="${classe} foto" src="img/${produtoId}.jpg" alt="" loading="lazy" decoding="async">`;
  const bg = CORES[cat] || '#1F2F6B';
  const formas = {
    tapiocas: '<path d="M14 54a30 30 0 0 1 52 0z" fill="#fff"/><path d="M22 54a22 22 0 0 1 36 0" stroke="#C2371E" stroke-width="3" fill="none" stroke-dasharray="4 5"/>',
    cuscuz: '<path d="M18 58c0-18 10-30 22-30s22 12 22 30z" fill="#F2B705"/><rect x="14" y="58" width="52" height="6" rx="3" fill="#fff"/><circle cx="40" cy="24" r="5" fill="#fff"/>',
    combos: '<circle cx="34" cy="44" r="20" fill="#fff"/><circle cx="34" cy="44" r="11" fill="#F2B705"/><rect x="56" y="30" width="12" height="20" rx="3" fill="#fff"/>',
    doces: '<path d="M14 58 40 22l26 36z" fill="#fff"/><path d="M22 47h36M27 40h26M17 54h46" stroke="#C2371E" stroke-width="3"/>',
    bebidas: '<path d="M24 26h32l-4 34H28z" fill="#fff"/><path d="M56 34h6a6 6 0 0 1 0 12h-7" stroke="#fff" stroke-width="4" fill="none"/><path d="M32 18c0-4 4-4 4-8M42 18c0-4 4-4 4-8" stroke="#F2B705" stroke-width="3" fill="none"/>',
    junino: '<path d="M6 14h68" stroke="#1F2F6B" stroke-width="2"/><path d="M10 14h12l-6 10zM30 14h12l-6 10zM50 14h12l-6 10z" fill="#C2371E"/><ellipse cx="40" cy="50" rx="10" ry="18" fill="#fff"/><path d="M40 34v32M34 40h12M33 48h14M34 56h12" stroke="#F2B705" stroke-width="2"/>',
  };
  return `<svg class="${classe}" viewBox="0 0 80 80" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><rect x="-400" y="-400" width="880" height="880" fill="${bg}"/>${formas[cat] || ''}</svg>`;
}

export const ICONES = {
  logo: '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="14" fill="#F2B705"/><path d="M8 18h48L32 44z" fill="#C2371E"/><path d="M20 18h24L32 32z" fill="#1F2F6B"/><path d="M32 44v12M26 56h12" stroke="#1F2F6B" stroke-width="4" stroke-linecap="round"/></svg>',
  cardapio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 11h16a8 8 0 0 1-16 0zM12 3v3M8 4v2M16 4v2"/></svg>',
  pedidos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/></svg>',
  estrela: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg>',
  promo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 12V4h8l10 10-8 8z"/><circle cx="8" cy="9" r="1.5"/></svg>',
  pessoa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/></svg>',
  sacola: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  local: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  celular: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',
  monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
  totem: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="6" y="2" width="12" height="15" rx="2"/><path d="M9 21h6M12 17v4M9 13h6"/></svg>',
  balcao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 10h18v4H3zM5 14v7M19 14v7"/><circle cx="12" cy="5" r="2.5"/></svg>',
  cozinha: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 13a6 6 0 1 1 12 0v6H6zM6 16h12"/></svg>',
  grafico: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  escudo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/></svg>',
};
