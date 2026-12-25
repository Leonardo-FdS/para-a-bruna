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

// Reinicia uma animação CSS: tira a classe, força reflow, recoloca.
function reanimar(el, classe) { el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe); }

// Timers por página, para cancelar sequências quando ela sai do capítulo.
const timers = {};
function sequencia(sec, passos) {
  limparSequencia(sec);
  timers[sec.dataset.cap] = passos.map(([ms, fn]) => setTimeout(fn, reduz ? 0 : ms));
}
function limparSequencia(sec) { (timers[sec.dataset.cap] || []).forEach(clearTimeout); }

// ---------------- capa ----------------
CAP[0] = {
  html: () => {
    const [t1, t2] = C.titulo.split(':');
    return `<div class="capa">
      <div class="capa-fotos">${C.capa.fotos.map((f, i) => `<div class="perolas cf${i}">${foto(f)}</div>`).join('')}</div>
      <h1 class="capa-titulo"><span class="t1">${esc(t1)}:</span><span class="t2">${esc(t2.trim())} <span class="r">♥</span></span></h1>
      <button class="capa-abrir">${esc(C.capa.convite)} ↓</button>
    </div>`;
  },
  ligar: sec => { $('.capa-abrir', sec).onclick = () => irPara(1); },
};

// ---------------- 1. antes de nós ----------------
CAP[1] = {
  html: () => {
    const a = C.antes;
    const fig = (src, leg, cls) => `<div class="a-item ${cls}"><div class="perolas">${foto(src)}</div><p>${esc(leg)}</p></div>`;
    return `<div class="antes">
      <div class="antes-linha">${fig(a.eu, a.euLegenda, 'a-eu')}<span class="a-op a-mais">+</span>${fig(a.voce, a.voceLegenda, 'a-voce')}</div>
      <span class="a-op a-igual">=</span>
      ${fig(a.nos, a.nosLegenda, 'a-nos')}
    </div>`;
  },
  entrar: sec => reanimar($('.antes', sec), 'junto'),
};

// ---------------- 2. de longe ----------------
CAP[2] = {
  html: () => {
    const l = C.longe;
    return `<div class="longe">
      <svg viewBox="0 0 340 200" class="longe-mapa" aria-hidden="true">
        <path d="M50 150 C 120 40, 220 40, 290 70" fill="none" stroke="#f2f2f2" stroke-width="3" stroke-dasharray="8 9" stroke-linecap="round"/>
        <circle cx="50" cy="150" r="9" fill="#e0262b"/><circle cx="290" cy="70" r="9" fill="#e0262b"/>
        <text x="50" y="185" text-anchor="middle">${esc(l.eu)}</text>
        <text x="290" y="105" text-anchor="middle">${esc(l.ela)}</text>
      </svg>
      <p class="longe-km"><span class="km">0</span> km</p>
      ${l.texto.map(t => `<p class="longe-txt">${esc(t)}</p>`).join('')}
    </div>`;
  },
  entrar: sec => {
    reanimar($('.longe', sec), 'anima');
    const alvo = C.longe.km, el = $('.km', sec), t0 = performance.now(), dur = reduz ? 1 : 1800;
    const passo = t => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3))).toLocaleString('pt-BR');
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    sequencia(sec, [[dur + 200, () => { el.textContent = alvo.toLocaleString('pt-BR'); }]]);
  },
  sair: limparSequencia,
};

// ---------------- 3. tropeços ----------------
CAP[3] = {
  html: () => {
    const t = C.tropecos;
    return `<p class="trop-intro">${esc(t.intro)}</p>
      <div class="estrada">
        ${t.lista.map(x => `<div class="tropeco"><span class="t-antes">${esc(x.antes)}</span><span class="t-depois">${esc(x.depois)}</span></div>`).join('')}
        <p class="trop-fim">${esc(t.fim)}</p>
      </div>`;
  },
  entrar: sec => {
    const cards = $$('.tropeco', sec), fim = $('.trop-fim', sec);
    [...cards, fim].forEach(c => c.classList.remove('visivel', 'riscado'));
    reanimar($('.estrada', sec), 'anima');
    const passos = [];
    cards.forEach((c, i) => {
      passos.push([600 + i * 1500, () => c.classList.add('visivel')]);
      passos.push([1300 + i * 1500, () => c.classList.add('riscado')]);
    });
    passos.push([600 + cards.length * 1500, () => fim.classList.add('visivel')]);
    sequencia(sec, passos);
  },
  sair: limparSequencia,
};

// ---------------- 4. o dia 19 ----------------
const MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
CAP[4] = {
  html: () => {
    const d = C.dia19;
    const celulas = calendario(d.ano, d.mes).map(n =>
      n === d.dia ? `<button class="dia dia-especial" aria-label="dia ${n}">${n}</button>`
                  : `<span class="dia">${n ?? ''}</span>`).join('');
    return `<div class="cal">
      <p class="cal-mes">${MESES[d.mes - 1].toUpperCase()}</p>
      <p class="cal-ano">${d.ano}</p>
      <svg class="onda" viewBox="0 0 300 14" preserveAspectRatio="none"><path d="M0 7 Q 12 0 25 7 T 50 7 T 75 7 T 100 7 T 125 7 T 150 7 T 175 7 T 200 7 T 225 7 T 250 7 T 275 7 T 300 7" fill="none" stroke="#f2c94c" stroke-width="3"/></svg>
      <div class="cal-grade">${['D','S','T','Q','Q','S','S'].map(s => `<span class="sem">${s}</span>`).join('')}${celulas}</div>
      <p class="frase19">${esc(d.frase)}</p>
      <p class="dica">toque no dia ♥</p>
    </div>`;
  },
  ligar: sec => {
    $('.dia-especial', sec).onclick = () => {
      $('.frase19', sec).classList.add('visivel');
      $('.dica', sec).style.visibility = 'hidden';
    };
  },
};

// ---------------- 5. o primeiro encontro ----------------
CAP[5] = {
  html: () => {
    const e = C.encontro;
    return `<div class="encontro">
      <div class="papel coracoes"></div>
      <div class="mapa-moldura">${foto(e.mapa, 'mapa do lugar')}</div>
      <p class="etiqueta">${esc(e.etiqueta)}</p>
      <p class="lugar">📍 ${esc(e.lugar)}</p>
      <div class="encontro-fotos">${e.fotos.map((f, i) => `<div class="perolas ef${i % 2}">${foto(f)}</div>`).join('')}</div>
    </div>`;
  },
};

// ---------------- início ----------------
montar();
ligarNavegacao();
