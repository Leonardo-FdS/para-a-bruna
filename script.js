// Monta o livro a partir de CONTEUDO e cuida da navegação.
const C = window.CONTEUDO;
const TOTAL = 13;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const espera = ms => new Promise(r => setTimeout(r, ms));

// <img> que, se não carregar, some e deixa só a moldura
const foto = (src, alt = '') =>
  `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.classList.add('quebrada')">`;

const cabecalho = i => `<h2 class="cap"><small>Capítulo ${i}</small>${esc(C.capitulos[i - 1])}</h2>`;

// Cada capítulo: html() devolve o conteúdo; ligar(sec) liga eventos; entrar/sair(sec) rodam ao virar.
const CAP = {};

// ---------------- navegação ----------------
let atual = 0, ocupado = false, paginas = [];

function montar() {
  const livro = $('#livro');
  for (let i = 0; i <= TOTAL; i++) {
    const sec = document.createElement('section');
    sec.className = 'page';
    sec.dataset.cap = i;
    const cap = CAP[i] || {};
    sec.innerHTML = (i ? cabecalho(i) : '') + (cap.html ? cap.html() : '');
    livro.append(sec);
    cap.ligar && cap.ligar(sec);
  }
  paginas = $$('.page');
  // atalho para editar: index.html#p=5 abre direto no capítulo 5
  const m = location.hash.match(/p=(\d+)/);
  atual = m ? Math.min(+m[1], TOTAL) : 0;
  paginas[atual].classList.add('atual');
  setTimeout(() => (CAP[atual] || {}).entrar?.(paginas[atual]), 300);
  atualizarUI();
}

function atualizarUI() {
  $('#topo').textContent = atual ? `capítulo ${atual} de ${TOTAL}` : '';
  $('#ant').disabled = atual === 0;
  $('#prox').disabled = atual === TOTAL;
}

async function irPara(i, { rapido = false } = {}) {
  if (ocupado || i === atual || i < 0 || i > TOTAL) return;
  ocupado = true;
  const de = atual, velha = paginas[de], nova = paginas[i];
  (CAP[de] || {}).sair?.(velha);
  nova.scrollTop = 0;
  const dur = rapido ? 130 : 750, easing = 'cubic-bezier(.45,.05,.3,1)';
  const fechada = { transform: 'rotateY(-105deg)', filter: 'brightness(.4)' };
  const aberta = { transform: 'rotateY(0)', filter: 'brightness(1)' };

  if (reduz) {
    nova.classList.add('atual');
    velha.classList.remove('atual');
    await nova.animate([{ opacity: 0 }, { opacity: 1 }], 250).finished;
  } else if (i > de) {
    nova.classList.add('atual');
    velha.classList.add('saindo');
    await velha.animate([aberta, fechada], { duration: dur, easing }).finished;
    velha.classList.remove('saindo', 'atual');
  } else {
    nova.classList.add('entrando');
    await nova.animate([fechada, aberta], { duration: dur, easing }).finished;
    nova.classList.replace('entrando', 'atual');
    velha.classList.remove('atual');
  }
  atual = i;
  atualizarUI();
  ocupado = false;
  (CAP[i] || {}).entrar?.(nova);
  window.dispatchEvent(new CustomEvent('pagina', { detail: { de, para: i } }));
}

function ligarNavegacao() {
  $('#prox').onclick = () => irPara(atual + 1);
  $('#ant').onclick = () => irPara(atual - 1);
  addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') irPara(atual + 1);
    if (e.key === 'ArrowLeft') irPara(atual - 1);
  });
  // swipe: só conta arrasto horizontal > 50px e maior que o vertical
  let x0 = null, y0 = 0;
  const livro = $('#livro');
  livro.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  livro.addEventListener('pointercancel', () => { x0 = null; });
  livro.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) irPara(atual + (dx < 0 ? 1 : -1));
  });
}

// Os capítulos se registram em CAP abaixo; a montagem roda no fim do arquivo.

// ---------------- início ----------------
montar();
ligarNavegacao();
