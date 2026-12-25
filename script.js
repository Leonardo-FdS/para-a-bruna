// Livro: navegação, abertura e os 13 capítulos do volume 1. O volume 2 fica em futuro.js.
const C = window.CONTEUDO;
const VOL1 = 13;                 // páginas 1..13 são o volume 1; 14+ são o futuro
const CAP = {};                  // cada página: { html, ligar, entrar, sair, trava, ano, titulo }
const estado = {};               // o que ela escolheu (nome do cachorro, dos filhos…)
let paginas = [], ordem = [], pos = 0, ocupado = false, virado = false, socorro = null;

// <img> que, se não carregar, some e deixa só a moldura
const foto = (src, alt = '') =>
  `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.classList.add('quebrada')">`;

// título do capítulo, letra por letra, para ser "escrito à mão" ao entrar
function cabecalho(i) {
  const futuro = i > VOL1;
  const sub = futuro ? CAP[i].sub || `Capítulo ${i - VOL1} · ${CAP[i].ano}` : `Capítulo ${i}`;
  const titulo = futuro ? CAP[i].titulo : C.capitulos[i - 1] || '';
  let k = 0;   // cada palavra fica inteira na linha; cada letra entra com um atraso
  const letras = titulo.split(' ').map(p => `<span class="palavra">${[...p].map(ch => `<span class="l" style="--i:${k++}">${esc(ch)}</span>`).join('')}</span>`).join(' ');
  return `<h2 class="cap"><small>${sub}</small><span class="cap-t">${letras}</span>
    <svg class="sublinha" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path d="M3 8 Q50 2 100 7 T197 5" pathLength="1"/></svg></h2>`;
}

// rabiscos nas margens (coração, estrela, espiral…), sorteados por página
const RABISCOS = [
  'M20 34C6 24 4 16 8 10c4-5 10-3 12 2 2-5 8-7 12-2 4 6 2 14-12 24z',
  'M20 4l4 12h12l-10 7 4 12-10-7-10 7 4-12-10-7h12z',
  'M20 20a2 2 0 1 1 4 0a5 5 0 1 1-10 0a8 8 0 1 1 16 0a11 11 0 1 1-22 0',
  'M4 30c10 0 14-20 22-16s-4 14-8 6 12-14 18-12m-6-4 6 4-5 5',
  'M20 4v32M4 20h32M9 9l22 22M31 9 9 31',
  'M20 16C14 4 26 4 20 16c12-6 12 6 0 4 10 10-2 14 0 2-8 12-14 4-2-2-12-2-10-12 2-4z',
];
const VAGAS = [['right:10px;top:84px', 34], ['left:6px;top:46%', 28], ['right:14px;bottom:110px', 38], ['left:12px;bottom:70px', 30], ['right:6px;top:52%', 26]];
function rabiscos(i) {
  const cores = ['#e0262b', '#ff4fa3', '#d4a017'];
  return [0, 1, 2].map(k => {
    const [lugar, tam] = VAGAS[(i * 2 + k * 2) % VAGAS.length];
    return `<svg class="rabisco" style="${lugar};width:${tam}px;--d:${.4 + k * .35}s" viewBox="0 0 40 40" aria-hidden="true">
      <path d="${RABISCOS[(i + k * 2) % RABISCOS.length]}" stroke="${cores[(i + k) % 3]}" pathLength="1"/></svg>`;
  }).join('');
}
const FITAS = ['#ff9db5', '#f2c94c', '#8cc4e6', '#c9a7ff', '#a8e6c1', '#ffb38a'];

// ---------------- navegação ----------------
const paginaDe = p => paginas[ordem[p]];
const travada = n => !!(CAP[n]?.trava && !paginas[n].dataset.livre);
const anoDa = n => n > VOL1 ? CAP[n].ano : 2026;
const volume2 = () => [0, ...Object.keys(CAP).map(Number).filter(n => n > VOL1).sort((a, b) => a - b)];

function montar() {
  const livro = $('#livro');
  const total = Math.max(...Object.keys(CAP).map(Number));
  for (let i = 0; i <= total; i++) {
    const sec = document.createElement('section');
    sec.className = 'page' + (i > VOL1 ? ' noite' : '') + (i === 0 ? ' pagina-capa' : '');
    sec.dataset.cap = i;
    sec.style.cssText = `--fita1:${FITAS[i % 6]};--fita2:${FITAS[(i + 3) % 6]}`;
    livro.append(sec);
    // um erro no conteudo.js quebra só o próprio capítulo, não o livro inteiro
    try {
      sec.innerHTML = i ? cabecalho(i) + rabiscos(i) : '';
      const cap = CAP[i] || {};
      if (cap.html) sec.insertAdjacentHTML('beforeend', cap.html());
      cap.ligar && cap.ligar(sec);
    } catch (e) { console.error(`capítulo ${i}: confira o conteudo.js`, e); }
  }
  paginas = $$('.page');
  ordem = [...Array(VOL1 + 1).keys()];
  // atalho para editar: index.html#p=5 abre direto no capítulo 5 (14+ = volume 2)
  const m = location.hash.match(/p=(\d+)/);
  let n = m ? Math.min(+m[1], total) : 0;
  if (n > VOL1) { virado = true; ordem = volume2(); $('.capa', paginas[0]).classList.add('virada', 'ja'); }
  pos = Math.max(0, ordem.indexOf(n));
  paginaDe(pos).classList.add('atual');
  atualizarUI();
  return !m;   // true = mostrar a abertura
}

function atualizarUI() {
  const n = ordem[pos];
  $('#ant').disabled = pos === 0;
  $('#prox').disabled = pos === ordem.length - 1;
  $('#prox').classList.toggle('trancado', travada(n));
  document.body.dataset.tema = n > VOL1 || (n === 0 && virado) ? 'noite' : 'dia';
}

// página liberada: aparece a seta de próxima, brilhando
function liberar(sec) {
  if (!sec || sec.dataset.livre) return;
  sec.dataset.livre = 1;
  if (paginaDe(pos) === sec) {
    clearTimeout(socorro);
    atualizarUI();
    reanimar($('#prox'), 'chama');
    som.tocar('plim');
  }
}

function entrarPagina(n) {
  const sec = paginas[n];
  reanimar($('h2.cap', sec), 'escreve');
  reanimar(sec, 'chegou');
  (CAP[n] || {}).entrar?.(sec);
  clearTimeout(socorro);
  // se ela travar numa interação, a seta aparece sozinha depois de um tempo
  if (travada(n)) socorro = setTimeout(() => liberar(sec), 60000);
}

async function irPara(p, { rapido = false } = {}) {
  if (ocupado || p === pos || p < 0 || p >= ordem.length) return;
  if (p > pos && !rapido && travada(ordem[pos])) {
    reanimar($('.dica', paginaDe(pos)) || paginaDe(pos), 'chacoalha');
    return;
  }
  ocupado = true;
  const de = ordem[pos], para = ordem[p], velha = paginas[de], nova = paginas[para];
  (CAP[de] || {}).sair?.(velha);
  nova.scrollTop = 0;
  const frente = p > pos;
  pos = p;
  atualizarUI();
  som.tocar(rapido ? 'tic' : 'folha');
  if (para > VOL1 && !rapido) maquinaTempo(anoDa(de), anoDa(para));
  entrarPagina(para);   // a entrada do capítulo começa enquanto a folha vira
  const dur = rapido ? 140 : 900, easing = 'cubic-bezier(.45,.05,.3,1)';
  const quadros = [
    { transform: 'rotateY(0deg)', filter: 'brightness(1)' },
    { transform: 'rotateY(-62deg) skewY(-2.5deg) scale(1.03)', filter: 'brightness(.88)', offset: .5 },
    { transform: 'rotateY(-112deg) scale(1)', filter: 'brightness(.4)' },
  ];
  if (reduz) {
    nova.classList.add('atual');
    velha.classList.remove('atual');
    await nova.animate([{ opacity: 0 }, { opacity: 1 }], 250).finished;
  } else if (frente) {
    nova.classList.add('atual', 'sob');
    velha.classList.add('saindo', 'virando');
    await velha.animate(quadros, { duration: dur, easing }).finished;
    velha.classList.remove('saindo', 'virando', 'atual');
    nova.classList.remove('sob');
  } else {
    nova.classList.add('entrando', 'virando');
    velha.classList.add('sob');
    await nova.animate([...quadros].reverse().map((q, k) => ({ ...q, offset: [0, .5, 1][k] })), { duration: dur, easing }).finished;
    nova.classList.remove('entrando', 'virando');
    nova.classList.add('atual');
    velha.classList.remove('atual', 'sob');
  }
  ocupado = false;
  window.dispatchEvent(new CustomEvent('pagina', { detail: { de, para } }));
}

function ligarNavegacao() {
  $('#prox').onclick = () => irPara(pos + 1);
  $('#ant').onclick = () => irPara(pos - 1);
  $('#som').onclick = e => { e.currentTarget.textContent = som.alternar() ? '🔊' : '🔇'; };
  addEventListener('keydown', e => {
    if (document.body.classList.contains('final') || $('#abertura')) return;
    if (e.key === 'ArrowRight') irPara(pos + 1);
    if (e.key === 'ArrowLeft') irPara(pos - 1);
  });
  // swipe com touch events (o Chrome do Android cancela pointer events quando acha que é rolagem).
  // Áreas de arrastar/raspar (.sem-arraste) não viram página.
  let x0 = null, y0 = 0;
  const livro = $('#livro');
  livro.addEventListener('touchstart', e => {
    x0 = e.target.closest('.sem-arraste') ? null : e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  livro.addEventListener('touchend', e => {
    if (x0 === null || document.body.classList.contains('final')) return;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) irPara(pos + (dx < 0 ? 1 : -1));
  }, { passive: true });
}

// Timers por página, para cancelar sequências quando ela sai do capítulo.
const timers = {};
function sequencia(sec, passos) {
  limparSequencia(sec);
  timers[sec.dataset.cap] = passos.map(([ms, fn]) => setTimeout(fn, reduz ? 0 : ms));
}
function limparSequencia(sec) { (timers[sec.dataset.cap] || []).forEach(clearTimeout); }

// ---------------- abertura: envelope → avião com faixa → coração → livro ----------------
async function abertura() {
  const a = C.abertura;
  const ab = document.createElement('div');
  ab.id = 'abertura';
  ab.innerHTML = `<div class="ab-brilhos">${Array.from({ length: 14 }, (_, i) =>
      `<span style="left:${entre(4, 94)}%;top:${entre(4, 94)}%;animation-delay:${entre(0, 2)}s">${i % 3 ? '✦' : '♥'}</span>`).join('')}</div>
    <button class="ab-envelope" aria-label="abrir">
      <span class="ab-fundo"></span><span class="ab-carta">♥</span><span class="ab-frente"></span><span class="ab-aba"></span>
      <span class="ab-para">para: <b>${esc(a.para)}</b></span><span class="ab-selo">♥</span>
    </button>
    <p class="ab-convite">${esc(a.convite)}</p>`;
  document.body.append(ab);
  const env = $('.ab-envelope', ab);
  await new Promise(r => env.addEventListener('click', r, { once: true }));
  som.iniciar();
  som.tocar('pop');
  ab.classList.add('abrindo');
  const r = env.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .3, w = innerWidth, h = innerHeight;
  const comFaixa = t => `<div class="aviao-voo"><span class="faixa">${esc(t)}</span><span class="faixa-corda"></span>${AVIAO}</div>`;
  await espera(700);
  som.tocar('vuush');
  voar(comFaixa(a.faixa1), [cx, cy], [cx + 60, cy - 300], [w + 260, h * .1], { dur: 2000, escala: [.25, 1] });
  await espera(900);
  ab.classList.add('sem-envelope');
  await espera(1500);
  som.tocar('vuush');
  voar(comFaixa(a.faixa2), [-300, h * .34], [w / 2, h * .12], [w + 300, h * .3], { dur: 3400 });
  await espera(1600);
  // o avião solta um coração, que cai e vira o livro
  const coracao = await voar(`<div class="ab-coracao">${CORACAO('#e0262b')}</div>`,
    [w / 2, h * .2], [w / 2 + 30, h * .25], [w / 2, h * .52], { dur: 1000, gira: false, easing: 'cubic-bezier(.5,0,.9,.5)', sai: false });
  som.tocar('pop');
  explosao(w / 2, h * .52, { n: 18, raio: 140 });
  if (coracao) {
    const cora = $('.ab-coracao', coracao);
    await cora.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)', offset: .3 }, { transform: 'scale(1)', offset: .5 }, { transform: 'scale(1.25)', offset: .7 }, { transform: 'scale(1)' }], 900).finished;
    som.tocar('vuush');
    ab.classList.add('saindo');
    await cora.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(45)', opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' }).finished;
    coracao.remove();
  }
  ab.remove();
  entrarPagina(0);
}

// ---------------- capa ----------------
CAP[0] = {
  html: () => {
    const [t1, t2 = ''] = C.titulo.split(/:(.*)/);
    const [a, b = ''] = C.final.titulo2027.split('—');
    return `<div class="capa">
      <div class="capa-livro">
        <div class="capa-fotos">${C.capa.fotos.map((f, i) => `<div class="pola cf${i}"><span class="fita"></span>${foto(f)}</div>`).join('')}</div>
        <h1 class="capa-titulo"><span class="t1">${esc(t1)}${t2 ? ':' : ''}</span><span class="t2">${esc(t2.trim())} <span class="r">♥</span></span></h1>
        <p class="capa-abrir">${esc(C.capa.convite)} ↓</p>
      </div>
      <div class="capa-final" aria-live="polite">
        <p class="vol">${esc(C.futuro.volume)}</p>
        <p class="n1">${esc(a.trim())}</p><p class="n2">${esc(b.trim())}</p>
        <p class="feliz">${esc(C.final.feliz)}</p>
        <p class="mensagem">${esc(C.final.mensagem)}</p>
        <button class="continuar">${esc(C.final.continuar)}</button>
      </div>
    </div>`;
  },
  ligar: sec => {
    $('.capa', sec).onclick = () => { if (!virado) irPara(1); };
    $('.continuar', sec).onclick = e => { e.stopPropagation(); irPara(1); };
  },
  entrar: sec => {
    if (virado) { fogos({ intenso: 0, intervalo: 2400 }); return; }
    reanimar($('.capa', sec), 'entra');
  },
  sair: () => pararFogos?.(),
};

// ---------------- 1. antes de nós: arrastar uma foto até a outra ----------------
CAP[1] = {
  trava: true,
  html: () => {
    const a = C.antes;
    const pola = (src, leg, cls) => `<div class="a-pola ${cls}"><div class="pola"><span class="fita"></span>${foto(src)}</div><p>${esc(leg)}</p></div>`;
    return `<div class="antes">
      <p class="antes-txt">dois mundos, ainda sem saber um do outro…</p>
      <div class="antes-campo sem-arraste">
        <svg class="antes-fio" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M22 18 C 70 30, 20 70, 78 82" pathLength="1"/></svg>
        ${pola(a.eu, a.euLegenda, 'a-eu')}${pola(a.voce, a.voceLegenda, 'a-voce')}
        <span class="a-op a-mais">+</span><span class="a-op a-igual">=</span>
        <div class="a-nos"><div class="pola"><span class="fita"></span>${foto(a.nos)}</div><p>${esc(a.nosLegenda)}</p></div>
      </div>
      <p class="dica">arraste uma foto até a outra 👆</p>
    </div>`;
  },
  ligar: sec => {
    const campo = $('.antes-campo', sec), eu = $('.a-eu', sec), voce = $('.a-voce', sec);
    let juntou = false;
    const centro = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
    const juntar = async () => {
      if (juntou) return;
      juntou = true;
      [eu, voce].forEach(el => { el.style.transform = ''; });
      campo.classList.add('juntos');
      som.tocar('acerto');
      await espera(650);
      const [x, y] = centro(campo);
      explosao(x, y - 80, { n: 22, raio: 150 });
      await espera(900);
      som.tocar('pop');
      liberar(sec);
    };
    [eu, voce].forEach(el => {
      let ini = null, moveu = false;
      el.addEventListener('pointerdown', e => {
        if (juntou) return;
        ini = [e.clientX, e.clientY]; moveu = false;
        captura(el, e);
        el.classList.add('pegando');
      });
      el.addEventListener('pointermove', e => {
        if (!ini) return;
        const dx = e.clientX - ini[0], dy = e.clientY - ini[1];
        if (Math.hypot(dx, dy) > 6) moveu = true;
        el.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 20}deg) scale(1.06)`;
        const outro = el === eu ? voce : eu, [ax, ay] = centro(el), [bx, by] = centro(outro);
        if (Math.hypot(ax - bx, ay - by) < 130) { ini = null; el.classList.remove('pegando'); juntar(); }
      });
      const solta = () => {
        if (!ini) return;
        ini = null;
        el.classList.remove('pegando');
        if (!moveu) juntar();                       // um toque também junta
        else if (!juntou) el.style.transform = '';  // volta pro lugar
      };
      el.addEventListener('pointerup', solta);
      el.addEventListener('pointercancel', solta);
    });
  },
  entrar: sec => reanimar($('.antes', sec), 'entra'),
};

// ---------------- mapa ilustrado (SVG desenhado por latitude/longitude) ----------------
// Litoral de Angra (RJ) até Garopaba (SC), de norte a sul: [lat, lon].
const COSTA = [[-22.95,-44.2],[-23.0,-44.3],[-23.22,-44.72],[-23.43,-45.07],[-23.62,-45.4],[-23.8,-45.4],[-23.85,-46.14],
  [-23.98,-46.3],[-24.0,-46.4],[-24.18,-46.79],[-24.32,-47.0],[-24.7,-47.55],[-25.02,-47.93],[-25.3,-48.1],[-25.55,-48.3],
  [-25.88,-48.57],[-26.12,-48.62],[-26.24,-48.55],[-26.45,-48.62],[-26.63,-48.68],[-26.76,-48.665],[-26.765,-48.62],[-26.775,-48.595],[-26.81,-48.59],[-26.85,-48.62],
  [-26.88,-48.65],[-26.95,-48.62],[-26.99,-48.63],[-27.08,-48.58],[-27.15,-48.5],[-27.3,-48.55],
  [-27.45,-48.38],[-27.7,-48.48],[-27.85,-48.55],[-28.1,-48.65]];

// Enquadra os pontos ([lat, lon]) com folga num SVG claro, de papel. Devolve { xy, fundo, viewBox }.
function enquadra(pontos, largura = 340, altura = 260, folga = 0.35) {
  const lats = pontos.map(p => p[0]), lons = pontos.map(p => p[1]);
  const k = Math.cos((Math.max(...lats) + Math.min(...lats)) / 2 * Math.PI / 180);   // corrige a escala da longitude
  let x0 = Math.min(...lons) * k, x1 = Math.max(...lons) * k, y0 = -Math.max(...lats), y1 = -Math.min(...lats);
  const dx = Math.max(x1 - x0, .02), dy = Math.max(y1 - y0, .02);
  x0 -= dx * folga; x1 += dx * folga; y0 -= dy * folga; y1 += dy * folga;
  const e = Math.min(largura / (x1 - x0), altura / (y1 - y0));
  const ox = (largura - (x1 - x0) * e) / 2, oy = (altura - (y1 - y0) * e) / 2;
  const xy = (lat, lon) => [+(ox + (lon * k - x0) * e).toFixed(1), +(oy + (-lat - y0) * e).toFixed(1)];
  const mar = [...COSTA, [-40, -30], [-10, -30]].map(([la, lo]) => xy(la, lo).join(',')).join(' ');
  return {
    xy,
    fundo: `<rect width="${largura}" height="${altura}" fill="#fffaf0"/>
      <polygon points="${mar}" fill="#cfe6f2" stroke="#8fc0dc" stroke-width="1.6" stroke-linejoin="round"/>`,
    viewBox: `0 0 ${largura} ${altura}`,
  };
}
const ondas = (pts) => pts.map(([x, y]) => `<path class="onda-mar" d="M${x} ${y} q6 -5 12 0 t12 0" />`).join('');
const emoji = (xy, e, tam = 24, cls = '') => `<text x="${xy[0]}" y="${xy[1]}" font-size="${tam}" text-anchor="middle" dominant-baseline="central" class="${cls}">${e}</text>`;
const rotulo = (xy, nome, dy = 0) => `<text x="${xy[0]}" y="${xy[1] + dy}" text-anchor="middle" class="mapa-rotulo">${esc(nome)}</text>`;
const aviaoSvg = (w = 44) => AVIAO.replace('<svg ', `<svg x="${-w / 2}" y="${-w * .26}" width="${w}" height="${w * .52}" `);

// ---------------- 2. de longe: o avião voa e os km chegam a zero ----------------
CAP[2] = {
  trava: true,
  html: () => {
    const { eu, ela, texto } = C.longe;
    const m = enquadra([[eu.lat, eu.lon], [ela.lat, ela.lon]], 340, 300, .45);
    const a = m.xy(eu.lat, eu.lon), b = m.xy(ela.lat, ela.lon);
    const c = [(a[0] + b[0]) / 2 - 80, (a[1] + b[1]) / 2 - 20];   // curva pelo interior, longe do mar
    const uf = (nome, lat, lon) => { const [x, y] = m.xy(lat, lon); return `<text x="${x}" y="${y}" class="mapa-uf">${nome}</text>`; };
    const cartas = [.3, .62].map(t => emoji(pontoNaCurva(b, c, a, t).map((v, k) => v + (k ? -14 : 14)), '💌', 18, 'boia'));
    return `<div class="longe">
      <div class="mapa-cartao">
        <svg viewBox="${m.viewBox}" class="mapa longe-mapa" aria-label="mapa de ${esc(ela.nome)} até ${esc(eu.nome)}">
          ${m.fundo}
          ${ondas([m.xy(-24.6, -45.6), m.xy(-25.9, -46.6), m.xy(-27.3, -47.6), m.xy(-23.9, -44.6)])}
          ${uf('SP', -22.9, -48.4)}${uf('PR', -24.9, -51.2)}${uf('SC', -27.25, -50.6)}
          <text x="${m.xy(-25.1, -46.1).join('" y="')}" class="mapa-mar">oceano atlântico</text>
          ${emoji(m.xy(-26.6, -47.1), '⛵', 20, 'veleiro')}${emoji(m.xy(-24.9, -48.9), '🌸', 16)}${emoji(m.xy(-27.6, -48.0), '🐚', 16)}
          <path d="M${b} Q${c} ${a}" class="rota" pathLength="1"/>
          <path d="M${b} Q${c} ${a}" class="rastro" pathLength="1"/>
          ${cartas.join('')}
          ${emoji([a[0], a[1] - 4], '🏡', 28)}${emoji([b[0], b[1] - 4], '🏙️', 28)}
          ${emoji([a[0] + 16, a[1] - 24], '💖', 14, 'brilha')}${emoji([b[0] + 16, b[1] - 24], '💖', 14, 'brilha')}
          ${rotulo(a, eu.nome, 28)}${rotulo(b, ela.nome, -26)}
          <g class="aviao-mapa" transform="translate(${b})">${aviaoSvg(46)}</g>
        </svg>
        <span class="fita f1"></span><span class="fita f2"></span>
      </div>
      <p class="longe-km"><span class="km">0</span> km</p>
      <p class="longe-sub">em linha reta entre nós</p>
      <p class="dica">${esc(C.longe.dica || 'toque no avião')}</p>
      <p class="longe-chegou">${esc(C.longe.chegou || '')}</p>
      ${texto.map(t => `<p class="longe-txt">${esc(t)}</p>`).join('')}
    </div>`;
  },
  ligar: sec => {
    const { eu, ela } = C.longe;
    const alvo = distanciaKm([eu.lat, eu.lon], [ela.lat, ela.lon]);
    const m = enquadra([[eu.lat, eu.lon], [ela.lat, ela.lon]], 340, 300, .45);
    const a = m.xy(eu.lat, eu.lon), b = m.xy(ela.lat, ela.lon), c = [(a[0] + b[0]) / 2 - 80, (a[1] + b[1]) / 2 - 20];
    const km = $('.km', sec), aviao = $('.aviao-mapa', sec), rastro = $('.rastro', sec), box = $('.longe', sec);
    km.textContent = alvo.toLocaleString('pt-BR');
    let voou = false;
    $('.longe-mapa', sec).addEventListener('click', async () => {
      if (voou) return;
      voou = true;
      box.classList.add('voando');
      som.tocar('vuush');
      const t0 = performance.now(), dur = reduz ? 1 : 3600;
      await new Promise(fim => {
        const passo = t => {
          const p = Math.min(1, (t - t0) / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          const [x, y] = pontoNaCurva(b, c, a, e), [x2, y2] = pontoNaCurva(b, c, a, Math.min(1, e + .01));
          const ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
          aviao.setAttribute('transform', `translate(${x},${y}) rotate(${ang})${x2 < x ? ' scale(1,-1)' : ''}`);
          rastro.style.strokeDashoffset = 1 - e;
          km.textContent = Math.round(alvo * (1 - e)).toLocaleString('pt-BR');
          p < 1 ? requestAnimationFrame(passo) : fim();
        };
        requestAnimationFrame(passo);
      });
      km.textContent = '0';
      box.classList.add('chegou');
      som.tocar('acerto');
      explosaoEm(aviao, { n: 20, raio: 120 });
      reanimar($('.longe-km', sec), 'pulo');
      sequencia(sec, [...$$('.longe-txt', sec).map((p, i) => [900 + i * 900, () => p.classList.add('visivel')]),
        [900 + $$('.longe-txt', sec).length * 900, () => liberar(sec)]]);
    });
  },
};

// ---------------- 3. tropeços: tocar nas nuvens e virar sol ----------------
CAP[3] = {
  trava: true,
  html: () => {
    const t = C.tropecos;
    return `<p class="trop-intro">${esc(t.intro)}</p>
      <div class="estrada">
        <span class="carrinho">🚗</span>
        ${t.lista.map((x, i) => `<button class="tropeco" style="--r:${i % 2 ? 1.5 : -1.5}deg">
          <span class="nuvem">🌧️</span><span class="t-antes">${esc(x.antes)}</span><span class="t-depois">${esc(x.depois)}</span></button>`).join('')}
        <p class="trop-fim"><span class="arco">🌈</span> ${esc(t.fim)}</p>
      </div>
      <p class="dica">${esc(t.dica || 'toque nas nuvens')}</p>`;
  },
  ligar: sec => {
    const cards = $$('.tropeco', sec), carro = $('.carrinho', sec);
    cards.forEach(card => card.onclick = () => {
      if (card.classList.contains('riscado')) return;
      card.classList.add('riscado');
      $('.nuvem', card).textContent = '☀️';
      som.tocar('plim');
      explosaoEm($('.nuvem', card), { n: 8, raio: 60, itens: ['✦', '☀️', '✨'] });
      carro.style.translate = `0 ${card.offsetTop + 10}px`;
      if (cards.every(c => c.classList.contains('riscado'))) {
        setTimeout(() => {
          const fim = $('.trop-fim', sec);
          fim.classList.add('visivel');
          carro.style.translate = `0 ${fim.offsetTop}px`;
          $('.estrada', sec).classList.add('feito');
          som.tocar('acerto');
          explosaoEm(fim, { n: 16 });
          liberar(sec);
        }, 900);
      }
    });
  },
  entrar: sec => reanimar($('.estrada', sec), 'entra'),
};

// ---------------- 4. o dia 19: calendário de arrancar folhas ----------------
const MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const SEMANA = ['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
CAP[4] = {
  trava: true,
  html: () => {
    const d = C.dia19, alvo = +d.dia;
    const folhas = Array.from({ length: alvo }, (_, k) => alvo - k).map(n => {
      const sem = SEMANA[new Date(d.ano, d.mes - 1, n).getDay()];
      return `<div class="folha${n === alvo ? ' folha-19' : ''}" data-d="${n}">
        <span class="folha-mes">${MESES[d.mes - 1]} ${d.ano}</span>
        <span class="folha-num">${n}</span>
        <span class="folha-sem">${n === alvo ? '♥ ' + sem + ' ♥' : sem}</span></div>`;
    }).join('');
    const grade = calendario(d.ano, d.mes).map(n =>
      `<span class="mini-dia${n === alvo ? ' especial' : n && n < alvo ? ' foi' : ''}" style="--k:${n || 0}">${n ?? ''}</span>`).join('');
    return `<div class="cal19">
      <div class="bloco sem-arraste" role="button" aria-label="arrancar folha">
        <div class="bloco-argolas">${'<i></i>'.repeat(7)}</div>
        <div class="folhas">${folhas}</div>
      </div>
      <p class="dica">${esc(d.dica || 'toque pra arrancar as folhas')}</p>
      <p class="cal-pressa">${esc(d.pressa || '')}</p>
      <p class="frase19">${esc(d.frase)}</p>
      <div class="mini-cal">${['D','S','T','Q','Q','S','S'].map(s => `<span class="mini-sem">${s}</span>`).join('')}${grade}</div>
    </div>`;
  },
  ligar: sec => {
    const box = $('.cal19', sec);
    const restantes = () => $$('.folha:not(.foi):not(.folha-19)', sec).reverse();   // a de cima primeiro
    let arrancadas = 0, correndo = false;
    const arranca = f => {
      f.classList.add('foi');
      som.tocar('rasga');
      const lado = Math.random() < .5 ? -1 : 1;
      f.animate([{ transform: 'none', opacity: 1 },
        { transform: `translate(${lado * entre(80, 180)}px, -${entre(180, 320)}px) rotate(${lado * entre(25, 70)}deg)`, opacity: 0 }],
        { duration: 700, easing: 'cubic-bezier(.3,.6,.5,1)', fill: 'forwards' });
    };
    const chegou = async () => {
      box.classList.add('chegou');
      await espera(300);
      aviaoPassa({ y: .25, dur: 2600 });
      som.tocar('acerto');
      explosaoEm($('.folha-19', sec), { n: 26, raio: 170 });
      chuva({ n: 40 });
      await espera(1400);
      box.classList.add('mostra-mes');
      await espera(1600);
      liberar(sec);
    };
    $('.bloco', sec).onclick = async () => {
      if (correndo || box.classList.contains('chegou')) return;
      const r = restantes();
      if (!r.length) return chegou();
      arranca(r[0]); arrancadas++;
      if (arrancadas >= 3) {                      // depois de 3, os dias voam sozinhos
        correndo = true;
        box.classList.add('pressa');
        for (const f of restantes()) { await espera(140); arranca(f); }
        await espera(500);
        chegou();
      }
    };
  },
};

// ---------------- 5. o primeiro encontro: o carrinho passa por cada parada ----------------
CAP[5] = {
  trava: true,
  html: () => {
    const e = C.encontro, paradas = e.paradas || [];
    const topo = `<div class="encontro-topo">
      <div class="mapa-moldura">${foto(e.mapa, 'mapa do lugar')}</div>
      <p class="etiqueta">${esc(e.etiqueta)}</p>
      <p class="lugar">📍 ${esc(e.lugar)}</p>
      ${(e.fotos || []).length ? `<div class="encontro-fotos">${e.fotos.map((f, i) => `<div class="pola ef${i % 2}"><span class="fita"></span>${foto(f)}</div>`).join('')}</div>` : ''}
    </div>`;
    if (!paradas.length) return `<div class="encontro">${topo}</div>`;
    // paradas a até 15 km da primeira ganham um zoom (as praias de Penha ficam coladas)
    const perto = paradas.map(p => distanciaKm([p.lat, p.lon], [paradas[0].lat, paradas[0].lon]) <= 15);
    const temZoom = perto.filter(Boolean).length >= 2 && perto.some(x => !x);
    const m = enquadra(paradas.map(p => [p.lat, p.lon]), 340, 250, temZoom ? .5 : .3);
    const pts = paradas.map(p => m.xy(p.lat, p.lon));
    const z = temZoom ? enquadra(paradas.filter((_, i) => perto[i]).map(p => [p.lat, p.lon]), 340, 340, .45) : null;
    const zp = z ? paradas.map(p => z.xy(p.lat, p.lon)) : [];
    const centroPerto = temZoom ? pts.filter((_, i) => perto[i]).reduce((s, p, _, l) => [s[0] + p[0] / l.length, s[1] + p[1] / l.length], [0, 0]) : null;
    const pino = (xy, i, r = 13) => `<g class="parada-pino" data-i="${i}" transform="translate(${xy})">
      <circle r="${r + 10}" fill="transparent"/><circle r="${r}" class="pino-bola"/>
      <text font-size="${r * 1.2}" text-anchor="middle" dominant-baseline="central">${paradas[i].emoji || i + 1}</text>
      <text class="pino-num" x="${r * .8}" y="${-r * .8}" text-anchor="middle" dominant-baseline="central">${i + 1}</text></g>`;
    const longeIdx = paradas.map((_, i) => i).filter(i => !temZoom || !perto[i]);
    const linhaLonge = temZoom ? [centroPerto, ...longeIdx.map(i => pts[i])] : pts;
    const zoom = temZoom ? `
      <line x1="${centroPerto[0]}" y1="${centroPerto[1]}" x2="262" y2="118" class="zoom-linha"/>
      <circle cx="${centroPerto[0]}" cy="${centroPerto[1]}" r="12" class="zoom-alvo"/>
      <clipPath id="clip-zoom"><circle cx="262" cy="70" r="62"/></clipPath>
      <g clip-path="url(#clip-zoom)"><svg x="200" y="8" width="124" height="124" viewBox="${z.viewBox}">
        ${z.fundo}${ondas([z.xy(paradas[0].lat - .01, paradas[0].lon + .03)])}
        <polyline points="${zp.filter((_, i) => perto[i]).join(' ')}" class="rota-paradas"/>
        ${paradas.map((_, i) => perto[i] ? pino(zp[i], i, 26) : '').join('')}
        <text class="carro-zoom" font-size="44" text-anchor="middle" dominant-baseline="central" transform="translate(${zp[0]})">🚗</text>
      </svg></g>
      <circle cx="262" cy="70" r="62" class="zoom-borda"/>
      <text x="262" y="148" text-anchor="middle" class="zoom-nome">zoom em ${esc(paradas[0].legenda || '')}</text>` : '';
    return `<div class="encontro">${topo}
      <h3 class="paradas-titulo">${esc(e.paradasTitulo || 'nossas paradas')}</h3>
      <div class="mapa-cartao paradas-cartao sem-arraste">
        <svg viewBox="${m.viewBox}" class="mapa paradas-mapa" aria-label="mapa das nossas paradas">
          ${m.fundo}${ondas([[300, 200], [250, 230]])}
          <polyline points="${linhaLonge.map(p => p.join(',')).join(' ')}" class="rota-paradas"/>
          ${longeIdx.map(i => pino(pts[i], i)).join('')}
          <text class="carro-longe" font-size="24" text-anchor="middle" dominant-baseline="central" transform="translate(${temZoom ? centroPerto : pts[0]})" ${temZoom ? 'opacity="0"' : ''}>🚗</text>
          ${zoom}
        </svg>
        <span class="fita f1"></span>
      </div>
      <p class="dica">${esc(e.paradasDica || 'toque na próxima parada')}</p>
      <ol class="paradas">${paradas.map((p, i) => `<li class="parada" data-i="${i}"><span class="parada-n">${i + 1}</span>
        <span class="parada-nome">${esc(p.nome)}</span></li>`).join('')}</ol>
      <div class="parada-pop" hidden><div class="pop-cartao"><div class="pola"><span class="fita"></span><img alt=""></div>
        <p class="pop-nome"></p><p class="pop-leg"></p><p class="pop-fechar">toque pra continuar →</p></div></div>
    </div>`;
  },
  ligar: sec => {
    const paradas = C.encontro.paradas || [];
    if (!paradas.length) return;
    const perto = paradas.map(p => distanciaKm([p.lat, p.lon], [paradas[0].lat, paradas[0].lon]) <= 15);
    const temZoom = perto.filter(Boolean).length >= 2 && perto.some(x => !x);
    let proxima = 0;
    const marca = () => {
      $$('.parada-pino', sec).forEach(g => g.classList.toggle('proxima', +g.dataset.i === proxima));
      $$('.parada', sec).forEach(li => li.classList.toggle('feita', +li.dataset.i < proxima));
    };
    const pop = $('.parada-pop', sec);
    const visita = async i => {
      if (i !== proxima || !pop.hidden) { if (i > proxima) reanimar($('.dica', sec), 'chacoalha'); return; }
      const g = $(`.parada-pino[data-i="${i}"]`, sec), alvo = g.getAttribute('transform').match(/translate\(([^)]+)\)/)[1];
      const noZoom = temZoom && perto[i];
      const carro = $(noZoom ? '.carro-zoom' : '.carro-longe', sec);
      if (!noZoom) carro.setAttribute('opacity', '1');
      carro.style.transform = `translate(${alvo.split(',').map(v => v + 'px').join(',')})`;
      som.tocar('vuush');
      await espera(1100);
      som.tocar('pop');
      explosaoEm(g, { n: 10, raio: 60 });
      const p = paradas[i];
      $('img', pop).src = p.foto || '';
      $('img', pop).onerror = function () { this.classList.add('quebrada'); };
      $('.pop-nome', pop).textContent = `${i + 1}. ${p.nome}`;
      $('.pop-leg', pop).textContent = p.legenda || '';
      pop.hidden = false;
      reanimar(pop, 'abre');
      proxima++;
      marca();
    };
    pop.onclick = () => {
      pop.hidden = true;
      if (proxima >= paradas.length) {
        som.tocar('acerto');
        explosaoEm($('.paradas-cartao', sec), { n: 24, raio: 160 });
        liberar(sec);
      }
    };
    $$('.parada-pino', sec).forEach(g => g.addEventListener('click', () => visita(+g.dataset.i)));
    $$('.parada', sec).forEach(li => li.addEventListener('click', () => visita(+li.dataset.i)));
    marca();
  },
  entrar: sec => reanimar($('.encontro', sec), 'anima'),
};

// ---------------- 6. músicas: o disco voa até a vitrola ----------------
let notas = null;
CAP[6] = {
  trava: true,
  html: () => {
    const m = C.musicas;
    return `<div class="vitrola">
        <div class="vitrola-caixa">
          <div class="prato"><div class="disco-vitrola"><span class="rotulo"></span></div></div>
          <div class="braco"><i></i></div>
          <span class="botao-v b1"></span><span class="botao-v b2"></span>
        </div>
      </div>
      <p class="player-frase"></p>
      <div class="player"></div>
      <p class="dica">${esc(m.dica || 'toque num disco')}</p>
      <div class="caixote">${m.faixas.map((f, i) => `
        <button class="lp" data-i="${i}" style="--r:${[-3, 2, -1, 3, -2, 1][i % 6]}deg">
          <span class="lp-disco"></span><span class="lp-capa">${foto(f.capa)}</span>
          <span class="lp-titulo">${esc(f.titulo)}</span><span class="lp-artista">${esc(f.artista)}</span>
        </button>`).join('')}</div>
      <a class="playlist" href="${esc(m.playlist)}" target="_blank" rel="noopener">♫ ouvir nossa playlist</a>`;
  },
  ligar: sec => {
    const vit = $('.vitrola', sec), disco = $('.disco-vitrola', sec);
    $$('.lp', sec).forEach(b => b.onclick = async () => {
      if (vit.classList.contains('trocando')) return;
      const f = C.musicas.faixas[b.dataset.i];
      vit.classList.add('trocando');
      vit.classList.remove('tocando');
      $$('.lp', sec).forEach(x => x.classList.toggle('tirado', x === b));
      // o disco sai da capa e voa até o prato
      const r1 = $('.lp-disco', b).getBoundingClientRect(), r2 = disco.getBoundingClientRect();
      som.tocar('vuush');
      await voar(`<div class="disco-voando" style="width:${r1.width}px;height:${r1.width}px"></div>`,
        [r1.left + r1.width / 2, r1.top + r1.height / 2], [(r1.left + r2.left) / 2, Math.min(r1.top, r2.top) - 80],
        [r2.left + r2.width / 2, r2.top + r2.height / 2], { dur: 900, gira: false, escala: [1, r2.width / r1.width] });
      $('.rotulo', sec).innerHTML = foto(f.capa);
      vit.classList.add('tocando');
      vit.classList.remove('trocando');
      som.tocar('plim');
      $('.dica', sec).style.display = 'none';
      $('.player-frase', sec).textContent = `“${f.frase}”`;
      reanimar($('.player-frase', sec), 'aparece');
      $('.player', sec).innerHTML = `<iframe src="https://open.spotify.com/embed/track/${encodeURIComponent(f.spotifyId)}?utm_source=generator&theme=0"
          height="80" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
      clearInterval(notas);
      notas = setInterval(() => sobe($('.prato', sec)), 650);
      liberar(sec);
    });
  },
  sair: sec => {
    clearInterval(notas);
    $('.player', sec).innerHTML = '';
    $('.vitrola', sec).classList.remove('tocando');
  },
};

// ---------------- 7. meu coração ----------------
const CORES_FATIAS = ['#f3d9b1', '#ffd0e6', '#ff8cc6', '#ff4fa3'];
CAP[7] = {
  trava: true,
  html: () => {
    const c = C.coracao, cx = 100, cy = 92, r = 220;
    const total = c.fatias.reduce((s, f) => s + (+f.peso || 1), 0);
    let ang = 150;
    const pt = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    const cor = i => i === c.fatias.length - 1 ? '#ff4fa3' : CORES_FATIAS[i % 3];
    const fatias = c.fatias.map((f, i) => {
      const varre = Math.min(359.9, 360 * (+f.peso || 1) / total), [x0, y0] = pt(ang), [x1, y1] = pt(ang + varre);
      const d = `M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${varre > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z`;
      ang += varre;
      return `<path class="fatia" data-i="${i}" d="${d}" fill="${cor(i)}"/>`;
    }).join('');
    return `<p class="coracao-sub">${esc(c.subtitulo)}</p>
      <svg class="coracao" viewBox="0 0 200 190" role="img" aria-label="coração">
        <clipPath id="clip-coracao"><path d="M100 182C40 132 2 98 2 56 2 22 30 2 56 2c20 0 36 11 44 27C108 13 124 2 144 2c26 0 54 20 54 54 0 42-38 76-98 126z"/></clipPath>
        <g clip-path="url(#clip-coracao)">${fatias}</g>
        <path class="coracao-borda" d="M100 182C40 132 2 98 2 56 2 22 30 2 56 2c20 0 36 11 44 27C108 13 124 2 144 2c26 0 54 20 54 54 0 42-38 76-98 126z"/>
      </svg>
      <ul class="legenda">${c.fatias.map((f, i) => `
        <li data-i="${i}"><span class="bolinha" style="background:${cor(i)}"></span>
          <span class="leg-falso">${esc(f.falso)}</span> <span class="leg-real">${esc(f.real)}</span></li>`).join('')}</ul>
      <p class="dica">${esc(c.dica)}</p>
      <p class="coracao-fim">${esc(c.fim || '')}</p>`;
  },
  ligar: sec => {
    const revela = i => {
      const li = $(`.legenda li[data-i="${i}"]`, sec);
      if (li.classList.contains('revelado')) return;
      li.classList.add('revelado');
      const fatia = $(`.fatia[data-i="${i}"]`, sec);
      reanimar(fatia, 'pulo');
      som.tocar('pop');
      explosaoEm(li, { n: 8, raio: 50 });
      if ($$('.legenda li:not(.revelado)', sec).length === 0) {
        setTimeout(() => {
          sec.querySelector('.coracao').classList.add('batendo');
          $('.coracao-fim', sec).classList.add('visivel');
          som.tocar('acerto');
          chuva({ n: 30, itens: ['♥', '💗', '💖'] });
          liberar(sec);
        }, 700);
      }
    };
    $$('.fatia, .legenda li', sec).forEach(el => el.addEventListener('click', () => revela(el.dataset.i)));
  },
};

// ---------------- 8. A–Z em post-its ----------------
CAP[8] = {
  trava: true,
  html: () => `<p class="az-conta"><span class="az-cora">${CORACAO('#ff4fa3')}<i style="--p:0"></i></span><b>0</b>/${C.az.length}</p>
    <p class="dica">${esc(C.azDica || 'toque nos post-its')}</p>
    <div class="az">${C.az.map(([l, m], i) => `<button class="postit" style="--r:${[-3, 2, -1, 3, -2, 1, 2][i % 7]}deg;--c:${['#fff3a6', '#ffd0e6', '#cfe6f2', '#d8f5c4', '#ffe0c2', '#e6d9ff'][i % 6]}">
      <span class="frente">${esc(l)}</span><span class="verso"><b>${esc(l)}</b> ${esc(m)}</span></button>`).join('')}</div>`,
  ligar: sec => {
    const conta = $('.az-conta b', sec), barra = $('.az-cora i', sec), total = C.az.length;
    $$('.postit', sec).forEach(b => b.onclick = () => {
      if (b.classList.contains('revelado')) return;
      b.classList.add('revelado');
      som.tocar('folha');
      const n = $$('.postit.revelado', sec).length;
      conta.textContent = n;
      barra.style.setProperty('--p', n / total);
      if (n === total) { som.tocar('acerto'); chuva({ n: 50 }); liberar(sec); }
    });
  },
};

// ---------------- 9. jogo da velha + raspadinha ----------------
CAP[9] = {
  trava: true,
  html: () => {
    const v = C.velha;
    return `<div class="velha">
      <p class="dica velha-msg">${esc(v.dica)}</p>
      <div class="tabuleiro">
        <svg class="grade-velha" viewBox="0 0 300 300" aria-hidden="true">
          <path d="M102 12 Q98 150 104 288M198 10 Q202 150 196 290M12 102 Q150 98 288 104M10 198 Q150 202 290 196" pathLength="1"/>
          <line class="risco-vitoria" pathLength="1"/>
        </svg>
        <div class="velha-grade">${Array.from({ length: 9 }, (_, i) => `<button class="casa" data-i="${i}" aria-label="casa ${i + 1}"></button>`).join('')}</div>
      </div>
      <div class="raspadinha" hidden>
        <p class="rasp-titulo">🎟️ prêmio</p>
        <div class="rasp-area sem-arraste sem-brilho">
          <div class="rasp-premio"><p class="velha-topo">${esc(v.topo)}</p><p class="velha-base">${esc(v.base)} ♥</p><p class="rasp-vale">${esc(v.premio || '')}</p></div>
          <canvas class="rasp-tinta"></canvas>
        </div>
      </div>
      <button class="velha-denovo">${esc(v.denovo)}</button>
    </div>`;
  },
  ligar: sec => {
    const box = $('.velha', sec), casas = $$('.casa', sec), msg = $('.velha-msg', sec), risco = $('.risco-vitoria', sec);
    const rasp = $('.raspadinha', sec), cv = $('.rasp-tinta', sec);
    let t, travado;
    const desenha = () => casas.forEach((c, i) => {
      c.textContent = t[i] === '✕' ? '✕' : '';
      c.classList.toggle('coracao-casa', t[i] === '♥');
    });
    const novo = () => {
      t = Array(9).fill(''); travado = false;
      box.classList.remove('ganhou', 'premio'); rasp.hidden = true;
      msg.textContent = C.velha.dica; desenha();
      risco.removeAttribute('x1');
    };
    const ganhou = async () => {
      travado = true;
      const linha = LINHAS.find(([a, b, c]) => t[a] === '♥' && t[b] === '♥' && t[c] === '♥');
      const xy = i => [50 + (i % 3) * 100, 50 + Math.floor(i / 3) * 100];
      const [x1, y1] = xy(linha[0]), [x2, y2] = xy(linha[2]);
      const dx = Math.sign(x2 - x1) * 30, dy = Math.sign(y2 - y1) * 30;
      Object.entries({ x1: x1 - dx, y1: y1 - dy, x2: x2 + dx, y2: y2 + dy }).forEach(([k, v]) => risco.setAttribute(k, v));
      box.classList.add('ganhou');
      som.tocar('acerto');
      explosaoEm($('.tabuleiro', sec), { n: 30, raio: 180 });
      chuva({ n: 45 });
      await espera(1800);
      box.classList.add('premio');
      rasp.hidden = false;
      reanimar(rasp, 'chega');
      pintaRaspadinha();
    };
    // raspadinha: tinta prateada num canvas; raspar = apagar com destination-out
    let raspado = false;
    const pintaRaspadinha = () => {
      raspado = false;
      cv.style.opacity = 1;
      const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1, ctx = cv.getContext('2d');
      cv.width = r.width * dpr; cv.height = r.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, r.width, r.height);
      g.addColorStop(0, '#cfcfd6'); g.addColorStop(.5, '#f4f4f8'); g.addColorStop(1, '#b9b9c4');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
      ctx.fillStyle = 'rgba(224,38,43,.25)'; ctx.font = '18px serif';
      for (let y = 18; y < r.height; y += 30) for (let x = (y / 30 % 2) * 15; x < r.width; x += 30) ctx.fillText('♥', x, y);
      ctx.fillStyle = '#7a6a70'; ctx.font = '30px "Gochi Hand", cursive'; ctx.textAlign = 'center';
      ctx.fillText(C.velha.raspe || 'raspe aqui', r.width / 2, r.height / 2 + 10);
    };
    const raspa = (e, ctx) => {
      const r = cv.getBoundingClientRect();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(e.clientX - r.left, e.clientY - r.top, 24, 0, Math.PI * 2); ctx.fill();
    };
    const limpo = () => {
      const ctx = cv.getContext('2d'), d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      let vazio = 0, n = 0;
      for (let i = 3; i < d.length; i += 4 * 40) { n++; if (d[i] < 20) vazio++; }
      return vazio / n;
    };
    let raspando = false, movs = 0;
    cv.addEventListener('pointerdown', e => { raspando = true; captura(cv, e); raspa(e, cv.getContext('2d')); });
    cv.addEventListener('pointermove', e => {
      if (!raspando || raspado) return;
      raspa(e, cv.getContext('2d'));
      if (++movs % 6 === 0) som.tocar('tic');
      if (movs % 12 === 0 && limpo() > .5) {
        raspado = true;
        cv.style.opacity = 0;
        som.tocar('acerto');
        explosaoEm($('.rasp-area', sec), { n: 26, raio: 160 });
        liberar(sec);
      }
    });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { raspando = false; }));
    casas.forEach((c, i) => c.onclick = () => {
      if (travado || t[i]) return;
      t[i] = '♥'; desenha(); som.tocar('pop');
      const v = vencedor(t);
      if (v === '♥') return ganhou();
      if (v === 'empate') { travado = true; msg.textContent = C.velha.empate; setTimeout(novo, 1600); return; }
      travado = true;
      setTimeout(() => {
        const j = jogadaBurra(t);
        if (j >= 0) t[j] = '✕';
        desenha(); travado = false; som.tocar('tic');
        const v2 = vencedor(t);
        if (v2 === 'empate') { travado = true; msg.textContent = C.velha.empate; setTimeout(novo, 1600); }
      }, reduz ? 100 : 550);
    });
    $('.velha-denovo', sec).onclick = novo;
    novo();
  },
  entrar: sec => reanimar($('.tabuleiro', sec), 'desenha'),
};

// ---------------- 10. quebra-cabeça ----------------
CAP[10] = {
  trava: true,
  html: () => `<div class="quebra">
      <div class="pecas-moldura"><div class="pecas"></div><span class="brilho-foto"></span></div>
      <p class="dica">${esc(C.quebra.dica)}</p>
      <p class="quebra-frase">${esc(C.quebra.frase)}</p>
    </div>`,
  ligar: sec => {
    const box = $('.quebra', sec), grade = $('.pecas', sec);
    let ordemP = embaralhar(9), sel = null, trocadas = [];
    const desenha = () => {
      grade.innerHTML = ordemP.map((p, pos_) =>
        `<button class="peca${sel === pos_ ? ' sel' : ''}${trocadas.includes(pos_) ? ' troca' : ''}" data-pos="${pos_}" aria-label="peça"
           style="background-image:url(&quot;${esc(C.quebra.foto)}&quot;);background-position:${(p % 3) * 50}% ${Math.floor(p / 3) * 50}%"></button>`).join('');
    };
    grade.addEventListener('click', e => {
      const b = e.target.closest('.peca');
      if (!b || box.classList.contains('feito')) return;
      const p = +b.dataset.pos;
      trocadas = [];
      if (sel === null) { sel = p; som.tocar('tic'); }
      else {
        if (sel !== p) { [ordemP[sel], ordemP[p]] = [ordemP[p], ordemP[sel]]; trocadas = [sel, p]; som.tocar('pop'); }
        sel = null;
      }
      desenha();
      if (completo(ordemP)) {
        box.classList.add('feito');
        som.tocar('acerto');
        setTimeout(() => { explosaoEm(grade, { n: 28, raio: 180, itens: ['✨', '✦', '💖'] }); liberar(sec); }, 700);
      }
    });
    desenha();
  },
};

// ---------------- 11. outro universo: caça-níquel do multiverso ----------------
CAP[11] = {
  trava: true,
  html: () => {
    const u = C.universo, t = C.universoTexto || {};
    const item = x => `<div class="rolo-item">${foto(x.img, x.legenda)}</div>`;
    return `<div class="caca">
      <div class="caca-luzes">${'<i></i>'.repeat(9)}</div>
      <p class="caca-topo">✦ multiverso ✦</p>
      <div class="caca-janela"><div class="caca-rolo">${[...u, ...u, ...u, ...u].map(item).join('')}</div></div>
      <p class="caca-legenda">???</p>
      <button class="caca-alavanca sem-arraste" aria-label="puxar a alavanca"><span class="haste"></span><span class="bola"></span></button>
    </div>
    <p class="dica">${esc(t.dica || 'puxe a alavanca')}</p>
    <div class="vistos">${u.map((_, i) => `<span class="visto" data-i="${i}">?</span>`).join('')}</div>
    <p class="universo-fim">${esc(t.fim || '')}</p>`;
  },
  ligar: sec => {
    const u = C.universo, rolo = $('.caca-rolo', sec), leg = $('.caca-legenda', sec), alav = $('.caca-alavanca', sec);
    let atualU = 0, girando = false, vistos = 0;
    const H = () => $('.caca-janela', sec).clientHeight;
    alav.onclick = async () => {
      if (girando) return;
      girando = true;
      reanimar(alav, 'puxa');
      $('.caca', sec).classList.add('girando');
      const alvo = vistos % u.length, h = H();
      const de = atualU * h, ate = (u.length * 3 + alvo) * h;
      leg.textContent = '…';
      const tics = setInterval(() => som.tocar('tic'), 90);
      await rolo.animate([{ transform: `translateY(-${de}px)` }, { transform: `translateY(-${ate}px)` }],
        { duration: reduz ? 1 : 2200, easing: 'cubic-bezier(.15,.6,.25,1)' }).finished;
      clearInterval(tics);
      rolo.style.transform = `translateY(-${alvo * h}px)`;
      atualU = alvo;
      $('.caca', sec).classList.remove('girando');
      leg.textContent = u[alvo].legenda;
      som.tocar('plim');
      explosaoEm($('.caca-janela', sec), { n: 14, raio: 110, itens: ['✦', '⭐', '✨', '🪐'] });
      const v = $(`.visto[data-i="${alvo}"]`, sec);
      if (!v.classList.contains('ok')) { v.classList.add('ok'); v.innerHTML = foto(u[alvo].img); vistos++; }
      if (vistos >= u.length && !sec.dataset.livre) {
        $('.universo-fim', sec).classList.add('visivel');
        som.tocar('acerto');
        chuva({ n: 30, itens: ['✦', '⭐', '💖', '🪐'] });
        liberar(sec);
      }
      girando = false;
    };
  },
};

// ---------------- 12. a carta: segurar o selo de cera ----------------
CAP[12] = {
  trava: true,
  html: () => {
    const c = C.carta;
    return `<div class="carta">
      <div class="envelope">
        <span class="env-fundo"></span>
        <div class="papel-carta">
          ${c.paragrafos.map(p => `<p class="linha">${esc(p)}</p>`).join('')}
          <p class="linha assinatura">${esc(c.assinatura)}</p>
        </div>
        <span class="env-frente"></span><span class="env-aba"></span>
        <button class="selo sem-arraste" aria-label="segurar o selo">
          <svg viewBox="0 0 60 60"><circle class="selo-anel" cx="30" cy="30" r="28" pathLength="1"/></svg>
          <span class="selo-metade m1">♥</span><span class="selo-metade m2">♥</span>
        </button>
      </div>
      <p class="dica">${esc(c.dica)}</p>
    </div>`;
  },
  ligar: sec => {
    const box = $('.carta', sec), selo = $('.selo', sec);
    let timer = null;
    const solta = () => { clearTimeout(timer); selo.classList.remove('segurando'); };
    selo.addEventListener('pointerdown', e => {
      if (box.classList.contains('aberta')) return;
      captura(selo, e);
      selo.classList.add('segurando');
      som.tocar('tic');
      timer = setTimeout(abre, reduz ? 0 : 1300);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => selo.addEventListener(t, solta));
    selo.addEventListener('contextmenu', e => e.preventDefault());
    const abre = async () => {
      solta();
      box.classList.add('quebrou');
      som.tocar('rasga');
      explosaoEm(selo, { n: 12, raio: 80, itens: ['♥', '✦'] });
      await espera(500);
      box.classList.add('abrindo');
      som.tocar('folha');
      await espera(1300);
      box.classList.add('aberta');
      let t = 300;
      const linhas = $$('.linha', sec);
      sequencia(sec, [...linhas.map(l => {
        const passo = [t, () => { l.classList.add('escrita'); som.tocar('folha'); }];
        t += Math.min(3000, 600 + l.textContent.length * 22);
        return passo;
      }), [t + 400, () => { explosaoEm(linhas[linhas.length - 1], { n: 16 }); liberar(sec); }]]);
    };
  },
};

// ---------------- 13. fim? → plot twist ----------------
CAP[13] = {
  html: () => `<div class="twist">
      <p class="fim-palavra">Fim<span class="ponto">.</span><span class="interroga">?</span></p>
      <p class="pergunta">${esc(C.final.pergunta)}</p>
      <button class="twist-botao">${esc(C.final.botao)} →</button>
    </div>`,
  ligar: sec => { $('.twist-botao', sec).onclick = viradaFinal; },
  entrar: sec => reanimar($('.twist', sec), 'entra'),
};

async function viradaFinal() {
  if (document.body.classList.contains('final')) return;
  document.body.classList.add('final');            // esconde as setas e trava o swipe
  som.tocar('vuush');
  reanimar($('#livro'), 'treme');
  await espera(700);
  for (let p = pos - 1; p >= 0; p--) await irPara(p, { rapido: true });   // rebobina o livro
  virado = true;
  ordem = volume2();
  pos = 0;
  atualizarUI();                                   // vira noite
  const capa = $('.capa', paginas[0]);
  await espera(300);
  capa.classList.add('virada');                    // risca o título, derruba as fotos
  som.tocar('rasga');
  await espera(2400);
  fogos();
  chuva({ n: 60, itens: ['✦', '🎉', '♥', '✨'] });
  await espera(6000);
  document.body.classList.remove('final');         // devolve as setas
}

// ---------------- diagnóstico: abra o site com #debug ----------------
const VERSAO = '6';
if (location.hash.includes('debug')) {
  const caixa = document.createElement('pre');
  caixa.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99;max-height:40vh;overflow:auto;margin:0;padding:10px;' +
    'background:rgba(0,0,0,.88);color:#7f7;font:12px/1.35 monospace;white-space:pre-wrap;pointer-events:none';
  const log = m => { caixa.textContent += m + '\n'; };
  addEventListener('error', e => log('ERRO: ' + e.message + ' @' + (e.filename || '').split('/').pop() + ':' + e.lineno));
  addEventListener('unhandledrejection', e => log('ERRO promise: ' + (e.reason && e.reason.message || e.reason)));
  document.body.append(caixa);
  log('versão do site: ' + VERSAO + ' | ' + navigator.userAgent);
  log('tela: ' + innerWidth + 'x' + innerHeight + ' dpr ' + devicePixelRatio + ' | reduz movimento: ' + reduz);
  window.addEventListener('pagina', e => log('página ' + e.detail.para));
}

// ---------------- início (chamado no fim do index.html, depois do futuro.js) ----------------
function iniciar() {
  montarCeu();
  const comAbertura = montar();
  ligarNavegacao();
  if (comAbertura && !location.hash.includes('pular')) abertura();
  else { som.iniciar(); setTimeout(() => entrarPagina(ordem[pos]), 200); }
  // o áudio só liga depois de um toque (regra dos navegadores)
  addEventListener('pointerdown', () => som.iniciar(), { once: true });
}
