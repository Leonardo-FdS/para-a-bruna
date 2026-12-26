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

// brilho e sombra que correm pelo papel enquanto a folha vira
function brilhoFolha(pg, dur, easing, ida) {
  const s = document.createElement('i');
  s.className = 'sombra-folha';
  s.style.top = pg.scrollTop + 'px';
  pg.append(s);
  s.animate([{ opacity: 0, backgroundPosition: ida ? '100% 0' : '0 0' }, { opacity: 1, offset: .5 }, { opacity: .5, backgroundPosition: ida ? '0 0' : '100% 0' }],
    { duration: dur, easing }).finished.finally(() => s.remove());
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
    if (!rapido) brilhoFolha(velha, dur, easing, true);
    await velha.animate(quadros, { duration: dur, easing }).finished;
    velha.classList.remove('saindo', 'virando', 'atual');
    nova.classList.remove('sob');
  } else {
    nova.classList.add('entrando', 'virando');
    velha.classList.add('sob');
    if (!rapido) brilhoFolha(nova, dur, easing, false);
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
  await espera(800);
  som.tocar('vuush');
  voar(comFaixa(a.faixa1), [cx, cy], [cx + 60, cy - 300], [w + 260, h * .1], { dur: 3600, escala: [.25, 1] });
  await espera(1600);
  ab.classList.add('sem-envelope');
  await espera(2400);
  som.tocar('vuush');
  // segunda passagem, devagar; no meio do caminho (t = .5) o avião está em (w/2, .22h)
  voar(comFaixa(a.faixa2), [-300, h * .34], [w / 2, h * .12], [w + 300, h * .3], { dur: 6000 });
  await espera(3000);
  // o avião solta um coração, que cai e vira o livro
  const coracao = await voar(`<div class="ab-coracao">${CORACAO('#e0262b')}</div>`,
    [w / 2, h * .22], [w / 2 + 30, h * .28], [w / 2, h * .52], { dur: 1300, gira: false, easing: 'cubic-bezier(.5,0,.9,.5)', sai: false });
  som.tocar('pop');
  explosao(w / 2, h * .52, { n: 18, raio: 140 });
  if (coracao) {
    const cora = $('.ab-coracao', coracao);
    await cora.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)', offset: .3 }, { transform: 'scale(1)', offset: .5 }, { transform: 'scale(1.25)', offset: .7 }, { transform: 'scale(1)' }], 1000).finished;
    som.tocar('vuush');
    // a capa começa a entrar por baixo agora (as animações dela escondem tudo até a vez de cada parte)
    entrarPagina(0);
    ab.classList.add('saindo');
    await cora.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(45)', opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.6,0,.4,1)', fill: 'forwards' }).finished;
    coracao.remove();
  } else entrarPagina(0);
  ab.remove();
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
    const pola = (src, leg, cls, foco) => `<div class="a-pola ${cls}"><div class="pola"><span class="fita"></span>${foco ? `<div class="recorte" role="img" style="background-image:url(&quot;${esc(src)}&quot;);background-position:${esc(foco)}"></div>` : foto(src)}</div><p>${esc(leg)}</p></div>`;
    return `<div class="antes">
      <p class="antes-txt">dois mundos, ainda sem saber um do outro…</p>
      <div class="antes-campo sem-arraste">
        <svg class="antes-fio" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M22 18 C 70 30, 20 70, 78 82" pathLength="1"/></svg>
        ${pola(a.eu, a.euLegenda, 'a-eu', a.euFoco)}${pola(a.voce, a.voceLegenda, 'a-voce', a.voceFoco)}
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
        el.style.transform = '';                   // não chegou perto: volta pro lugar
        if (!moveu) reanimar(el.querySelector('.pola'), 'chacoalha');   // só tocar não junta: tem que arrastar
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
    fundo: `<rect width="${largura}" height="${altura}" fill="url(#g-terra)"/>
      <polygon points="${mar}" fill="none" stroke="#e6f4f9" stroke-width="14" stroke-linejoin="round" opacity=".9"/>
      <polygon points="${mar}" fill="url(#g-mar)" stroke="#6fa9cc" stroke-width="1.4" stroke-linejoin="round"/>
      <polygon points="${mar}" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="2 5" stroke-linejoin="round" transform="translate(4 3)" opacity=".8"/>`,
    viewBox: `0 0 ${largura} ${altura}`,
  };
}
const ondas = (pts) => pts.map(([x, y]) => `<path class="onda-mar" d="M${x} ${y} q6 -5 12 0 t12 0" />`).join('');
const emoji = (xy, e, tam = 24, cls = '') => `<text x="${xy[0]}" y="${xy[1]}" font-size="${tam}" text-anchor="middle" dominant-baseline="central" class="${cls}">${e}</text>`;
const rotulo = (xy, nome, dy = 0) => `<text x="${xy[0]}" y="${xy[1] + dy}" text-anchor="middle" class="mapa-rotulo">${esc(nome)}</text>`;
const aviaoSvg = (w = 44) => AVIAO.replace('<svg ', `<svg x="${-w / 2}" y="${-w * .26}" width="${w}" height="${w * .52}" `);

// ---------------- cenas 3D (CSS): tabuleiro inclinado com coisas "em pé" ----------------
// Dentro de um .mesa3d, um .em-pe fica de frente para a câmera (desfaz a inclinação da mesa).
// --rx/--rz são registradas no CSS (@property), então a câmera pode girar com transição.
const emPe = (x, y, html, { cls = '', alto = 0, tam = 0 } = {}) =>
  `<span class="em-pe ${cls}" style="left:${x}px;top:${y}px;--alto:${alto}px;${tam ? `font-size:${tam}px` : ''}">${html}</span>`;


// ---------------- 2. de longe: voo 3D de SP até Timbó, os km chegam a zero ----------------
const LONGE = { w: 340, h: 300 };
function geoLonge() {
  const { eu, ela } = C.longe;
  const m = enquadra([[eu.lat, eu.lon], [ela.lat, ela.lon]], LONGE.w, LONGE.h, .45);
  const a = m.xy(eu.lat, eu.lon), b = m.xy(ela.lat, ela.lon);
  return { m, a, b, c: [(a[0] + b[0]) / 2 - 80, (a[1] + b[1]) / 2 - 20] };   // curva pelo interior, longe do mar
}
CAP[2] = {
  trava: true,
  html: () => {
    const { eu, ela, texto } = C.longe;
    const { m, a, b, c } = geoLonge();
    const uf = (nome, lat, lon) => { const [x, y] = m.xy(lat, lon); return `<text x="${x}" y="${y}" class="mapa-uf">${nome}</text>`; };
    const arvores = [[-24.4, -49.6], [-25.6, -50.4], [-26.2, -49.0], [-23.2, -47.4], [-27.4, -50.0], [-24.9, -48.1]]
      .map(([la, lo], i) => emPe(...m.xy(la, lo), i % 2 ? MINI.arvore() : MINI.pinheiro(), { cls: 'mini-pe' })).join('');
    const nuvens = [[60, 70, 70, 0], [250, 120, 95, 1], [150, 220, 60, 2], [40, 250, 85, 3]]
      .map(([x, y, alto, i]) => emPe(x, y, MINI.nuvem(), { cls: `nuvem3d n${i}`, alto }) + `<span class="sombra-nuvem n${i}" style="left:${x}px;top:${y}px"></span>`).join('');
    return `<div class="longe">
      <div class="cena3d sem-arraste" role="button" aria-label="toque para o avião decolar">
        <div class="mesa3d" style="width:${LONGE.w}px;height:${LONGE.h}px">
          <svg viewBox="${m.viewBox}" class="mapa longe-mapa" aria-hidden="true">
            ${m.fundo}
            ${ondas([m.xy(-24.6, -45.6), m.xy(-25.9, -46.6), m.xy(-27.3, -47.6), m.xy(-23.9, -44.6)])}
            ${uf('SP', -22.9, -48.4)}${uf('PR', -24.9, -51.2)}${uf('SC', -27.25, -50.6)}
            <text x="${m.xy(-25.1, -46.1).join('" y="')}" class="mapa-mar">oceano atlântico</text>
            <path d="M${b} Q${c} ${a}" class="rota" pathLength="1"/>
            <path d="M${b} Q${c} ${a}" class="rastro" pathLength="1"/>
            <circle cx="${b[0]}" cy="${b[1]}" r="16" class="pista"/><circle cx="${a[0]}" cy="${a[1]}" r="16" class="pista destino"/>
          </svg>
          ${arvores}
          ${emPe(...m.xy(-26.4, -47.0), MINI.veleiro(), { cls: 'barco3d mini-pe' })}
          ${emPe(b[0] - 22, b[1] + 6, MINI.predios(), { cls: 'mini-pe mini-cidade' })}${emPe(a[0] + 22, a[1] + 8, MINI.casinha(), { cls: 'mini-pe mini-casa' })}
          ${emPe(b[0] - 22, b[1] - 46, MINI.coracao(), { cls: 'cora3d', alto: 10 })}${emPe(a[0] + 22, a[1] - 34, MINI.coracao(), { cls: 'cora3d', alto: 10 })}
          ${emPe(b[0] + 30, b[1] + 26, `<b>${esc(ela.nome)}</b>`, { cls: 'placa3d' })}${emPe(a[0], a[1] + 40, `<b>${esc(eu.nome)}</b>`, { cls: 'placa3d' })}
          ${nuvens}
          <span class="sombra3d">${AVIAO_TOPO}</span>
          <span class="aviao3d">${AVIAO_TOPO}</span>
        </div>
      </div>
      <div class="painel" aria-live="polite">
        <div class="painel-topo"><span>✈ partidas</span><span class="painel-relogio">19:12</span></div>
        <div class="painel-linha"><span class="painel-voo">LB 1912</span><span class="painel-rota">${esc(ela.nome.split('/')[0])} → ${esc(eu.nome.split('/')[0])}</span></div>
        <div class="painel-linha"><span class="km"></span><span class="painel-un">km entre nós</span></div>
        <div class="painel-status">embarque imediato</div>
      </div>
      <p class="dica">${esc(C.longe.dica || 'toque no avião')}</p>
      <p class="longe-chegou">${esc(C.longe.chegou || '')}</p>
      ${texto.map(t => `<p class="longe-txt">${esc(t)}</p>`).join('')}
    </div>`;
  },
  ligar: sec => {
    const { eu, ela } = C.longe;
    const alvo = distanciaKm([eu.lat, eu.lon], [ela.lat, ela.lon]);
    const { a, b, c } = geoLonge();
    const box = $('.longe', sec), cena = $('.cena3d', sec), mesa = $('.mesa3d', sec);
    const km = $('.km', sec), aviao = $('.aviao3d', sec), sombra = $('.sombra3d', sec), rastro = $('.rastro', sec);
    // placas que viram, uma por dígito
    const poeKm = n => { const t = String(n).padStart(String(alvo).length, ' ');
      if (km.dataset.v === t) return; km.dataset.v = t;
      km.innerHTML = [...t].map(d => `<i>${d.trim()}</i>`).join(''); };
    const status = txt => { const st = $('.painel-status', sec); st.textContent = txt; reanimar(st, 'vira-placa'); };
    poeKm(alvo);
    // posiciona o avião: (x, y) no mapa, z = altura, ang = direção, incl = inclinação nas curvas
    const poe = (x, y, z, ang, incl = 0) => {
      aviao.style.transform = `translate3d(${x}px, ${y}px, ${z}px) translate(-50%, -50%) rotateZ(${ang}deg) rotateX(${incl}deg) scale(${1 + z / 220})`;
      sombra.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotateZ(${ang}deg) scale(${Math.max(.45, 1 - z / 200)})`;
      sombra.style.opacity = Math.max(.12, .38 - z / 500);
    };
    const angIni = Math.atan2(c[1] - b[1], c[0] - b[0]) * 180 / Math.PI;
    poe(b[0], b[1], 0, angIni);
    let voou = false;
    cena.addEventListener('click', async () => {
      if (voou) return;
      voou = true;
      box.classList.add('voando');
      status('em voo ✈');
      som.tocar('vuush');
      const t0 = performance.now(), dur = reduz ? 1 : 6500;
      let ultimoRastro = 0;
      await new Promise(fim => {
        const passo = t => {
          const p = Math.min(1, (t - t0) / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          const [x, y] = pontoNaCurva(b, c, a, e), [x2, y2] = pontoNaCurva(b, c, a, Math.min(1, e + .01));
          const ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
          // decola, sobe, cruza e pousa; balança um pouco as asas no caminho
          const z = 90 * Math.pow(Math.sin(Math.PI * Math.min(1, e * 1.08)), .6);
          poe(x, y, z, ang, 14 * Math.sin(e * Math.PI * 3));
          rastro.style.strokeDashoffset = 1 - e;
          poeKm(Math.round(alvo * (1 - e)));
          if (t - ultimoRastro > 70 && z > 8 && p < .96) {        // fumacinha que fica no ar
            ultimoRastro = t;
            const f = document.createElement('span');
            f.className = 'fumaca3d';
            f.style.transform = `translate3d(${x}px, ${y}px, ${z}px) translate(-50%, -50%)`;
            mesa.append(f);
            setTimeout(() => f.remove(), 1600);
          }
          p < 1 ? requestAnimationFrame(passo) : fim();
        };
        requestAnimationFrame(passo);
      });
      poeKm(0);
      status('pousou ♥ chegamos');
      box.classList.add('chegou');
      som.tocar('acerto');
      explosaoEm(aviao, { n: 22, raio: 130 });
      reanimar($('.painel', sec), 'pulo');
      sequencia(sec, [...$$('.longe-txt', sec).map((p, i) => [900 + i * 900, () => p.classList.add('visivel')]),
        [900 + $$('.longe-txt', sec).length * 900, () => liberar(sec)]]);
    });
  },
  // a câmera sai do mapa "de cima" e inclina para o 3D
  entrar: sec => { const c = $('.cena3d', sec); c.classList.remove('em3d'); void c.offsetWidth; requestAnimationFrame(() => c.classList.add('em3d')); },
};

// ---------------- 3. tropeços: desembaçar a janela com o dedo ----------------
// Os tropeços estão escritos no vidro embaçado; ao limpar cada um, aparece o "depois" e a chuva vai passando.
const LINHAS_JANELA = [.13, .32, .66, .86];   // duas frases em cima e duas embaixo da barra da janela
CAP[3] = {
  trava: true,
  html: () => {
    const t = C.tropecos;
    return `<p class="trop-intro">${esc(t.intro)}</p>
      <div class="janela">
        <div class="vidro sem-arraste sem-brilho">
          <div class="ceu-chuva"></div><div class="ceu-sol"><span class="sol"></span><span class="arco-iris"></span></div>
          ${t.lista.map((x, i) => `<p class="depois" style="top:${LINHAS_JANELA[i % 4] * 100}%">${esc(x.depois)}</p>`).join('')}
          <div class="pingos">${Array.from({ length: 26 }, (_, k) =>
            `<i style="left:${(k * 37) % 100}%;--d:${(2.4 + (k % 5) * .7).toFixed(1)}s;--a:${((k * 0.53) % 3).toFixed(2)}s;--t:${3 + (k % 3)}px"></i>`).join('')}</div>
          <canvas class="embacado"></canvas>
          <span class="caixilho"></span>
        </div>
        <div class="peitoril"><span class="vasinho">${MINI.arvore()}</span></div>
      </div>
      <p class="dica">${esc(t.dica)}</p>
      <p class="trop-fim">${esc(t.fim)}</p>`;
  },
  ligar: sec => {
    const t = C.tropecos, vidro = $('.vidro', sec), cv = $('.embacado', sec), ctx = cv.getContext('2d');
    const feitos = new Set();
    let pronto = false, ultimo = null, w = 0, h = 0, dpr = 1;
    const linhaY = i => h * LINHAS_JANELA[i % 4];
    // embaça o vidro e escreve os tropeços "com o dedo"
    const embaca = () => {
      const r = vidro.getBoundingClientRect();
      if (!r.width) return;
      dpr = Math.min(2, devicePixelRatio || 1); w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(214,222,230,.94)'); g.addColorStop(1, 'rgba(190,200,212,.96)');
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      for (let k = 0; k < 260; k++) {           // gotinhas de condensação
        ctx.fillStyle = `rgba(255,255,255,${Math.random() * .35})`;
        ctx.beginPath(); ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 1.8 + .3, 0, 7); ctx.fill();
      }
      ctx.globalCompositeOperation = 'destination-out';   // letras "riscadas" no embaçado
      ctx.font = `700 ${Math.min(34, w / 9)}px Caveat, cursive`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      t.lista.forEach((x, i) => { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillText(x.antes, w / 2, linhaY(i)); });
      pronto = true;
    };
    // quanto da faixa de cada tropeço já foi limpo
    const confere = () => {
      t.lista.forEach((x, i) => {
        if (feitos.has(i)) return;
        const y = linhaY(i), y0 = Math.max(0, (y - h * .07) * dpr), alt = h * .14 * dpr, x0 = w * .12 * dpr, larg = w * .76 * dpr;
        const px = ctx.getImageData(x0, y0, larg, alt).data;
        let limpo = 0, total = 0;
        for (let k = 3; k < px.length; k += 4 * 23) { total++; if (px[k] < 60) limpo++; }
        if (limpo / total > .5) {
          feitos.add(i);
          $$('.depois', sec)[i].classList.add('visivel');
          vidro.style.setProperty('--sol', feitos.size / t.lista.length);
          som.tocar('plim');
          const r = vidro.getBoundingClientRect();
          explosao(r.left + r.width / 2, r.top + y, { n: 8, raio: 60, itens: ['✦', '✨', '☀️'] });
        }
      });
      if (feitos.size === t.lista.length && !sec.dataset.livre) {
        setTimeout(() => {
          ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, w, h);
          $('.janela', sec).classList.add('limpa');
          $('.trop-fim', sec).classList.add('visivel');
          som.tocar('acerto');
          explosaoEm(vidro, { n: 18, raio: 150, itens: ['☀️', '✨', '♥'] });
          liberar(sec);
        }, 500);
      }
    };
    const limpa = (x, y) => {
      ctx.globalCompositeOperation = 'destination-out';
      const g = ctx.createRadialGradient(x, y, 0, x, y, 26);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.6, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 26, 0, 7); ctx.fill();
    };
    const ponto = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    let conta = 0;
    cv.addEventListener('pointerdown', e => { if (!pronto) embaca(); captura(cv, e); ultimo = ponto(e); limpa(...ultimo); });
    cv.addEventListener('pointermove', e => {
      if (!ultimo) return;
      const p = ponto(e), d = Math.hypot(p[0] - ultimo[0], p[1] - ultimo[1]);
      for (let s = 0; s <= d; s += 8) limpa(ultimo[0] + (p[0] - ultimo[0]) * s / (d || 1), ultimo[1] + (p[1] - ultimo[1]) * s / (d || 1));
      ultimo = p;
      if (++conta % 6 === 0) confere();
    });
    ['pointerup', 'pointercancel'].forEach(tp => cv.addEventListener(tp, () => { ultimo = null; confere(); }));
    sec._embaca = () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (!pronto) embaca(); });
  },
  entrar: sec => { sec._embaca?.(); reanimar($('.janela', sec), 'entra'); },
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
        <span class="bloco-papelao"></span>
        <div class="bloco-argolas">${'<i></i>'.repeat(7)}</div>
        <div class="folhas">${folhas}</div>
      </div>
      <p class="dica">${esc(d.dica || 'toque pra arrancar as folhas')}</p>
      <div class="monte" aria-hidden="true"></div>
      <p class="cal-pressa">${esc(d.pressa || '')}</p>
      <p class="frase19">${esc(d.frase)}</p>
      <div class="mini-cal">${['D','S','T','Q','Q','S','S'].map(s => `<span class="mini-sem">${s}</span>`).join('')}${grade}</div>
    </div>`;
  },
  ligar: sec => {
    const box = $('.cal19', sec);
    const restantes = () => $$('.folha:not(.foi):not(.folha-19)', sec).reverse();   // a de cima primeiro
    let arrancadas = 0, correndo = false;
    const monte = $('.monte', sec);
    const noMonte = n => monte.insertAdjacentHTML('beforeend',   // a folha cai num montinho bagunçado
      `<span class="folhinha" style="--x:${entre(-95, 95).toFixed(0)}px;--y:${entre(-8, 12).toFixed(0)}px;--r:${entre(-38, 38).toFixed(0)}deg"><b>${n}</b></span>`);
    const arranca = f => {
      f.classList.add('foi');
      setTimeout(() => noMonte(f.dataset.d), reduz ? 0 : 450);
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

// ---------------- 5a. a saga da garagem: GPS dando voltas no quarteirão + a rua desenhada ----------------
// quarteirão desenhado a partir do mapa (viewBox 340x250): avenida, R. Alberto Werner, R. Roberto Hartke e a volta
const SAGA_ROTA = [[125, -10], [119, 30], [108, 110], [301, 158], [313, 12], [119, 30], [108, 110], [301, 158], [313, 12], [119, 30], [108, 110], [205, 134]];
const trechos = pts => { let L = 0; return pts.slice(1).map((p, i) => { const a = pts[i], l = Math.hypot(p[0] - a[0], p[1] - a[1]), t = { a, p, ini: L, l }; L += l; return t; }); };
const pontoEm = (tr, L) => {
  const t = tr.find(t => L <= t.ini + t.l) || tr[tr.length - 1], k = Math.min(1, Math.max(0, (L - t.ini) / t.l));
  return [t.a[0] + (t.p[0] - t.a[0]) * k, t.a[1] + (t.p[1] - t.a[1]) * k];
};
const GPS_MAPA = `<svg class="gps-mapa" viewBox="0 0 340 250" aria-hidden="true">
  <rect width="340" height="250" fill="#1b2838"/>
  <g fill="#243548">
    <path d="M131 42 L300 26 L290 142 L122 101Z"/><path d="M-5 -5 H112 L107 18 L-5 -2Z" opacity=".7"/>
    <path d="M-5 14 L106 36 L96 118 L-5 112Z"/><path d="M-5 128 L94 132 L90 196 L-5 186Z"/>
    <path d="M122 124 L340 180 V255 H92Z"/><path d="M-5 206 L88 232 L86 255 H-5Z"/><path d="M326 -5 H345 V160 L318 156Z"/>
  </g>
  <g fill="#2c4058"><rect x="150" y="50" width="30" height="22" transform="rotate(-5 150 50)"/><rect x="196" y="44" width="40" height="28" transform="rotate(-5 196 44)"/>
    <rect x="250" y="40" width="30" height="40" transform="rotate(-5 250 40)"/><rect x="150" y="84" width="44" height="22" transform="rotate(12 150 84)"/>
    <rect x="220" y="96" width="50" height="26" transform="rotate(12 220 96)"/><rect x="150" y="160" width="40" height="30" transform="rotate(14 150 160)"/>
    <rect x="230" y="186" width="56" height="34" transform="rotate(14 230 186)"/><rect x="20" y="50" width="54" height="40"/><rect x="18" y="140" width="50" height="34"/></g>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <g stroke="#34495f" stroke-width="17"><path d="M125 -10 L85 270"/><path d="M-10 8 L119 30 L340 10"/><path d="M108 110 L345 169"/><path d="M318 -10 L300 180"/><path d="M-10 196 L92 222"/></g>
    <g stroke="#4a6382" stroke-width="12"><path d="M125 -10 L85 270"/><path d="M-10 8 L119 30 L340 10"/><path d="M108 110 L345 169"/><path d="M318 -10 L300 180"/><path d="M-10 196 L92 222"/></g>
  </g>
  <g class="gps-nome"><text x="22" y="15" transform="rotate(9.7 22 15)">R. Alberto Werner</text>
    <text x="226" y="160" transform="rotate(14 226 160)">R. Roberto Hartke</text>
    <text x="8" y="203" transform="rotate(14.3 8 203)">R. Eduardo J. Pereira</text></g>
  <path class="gps-rastro" d="M${SAGA_ROTA.join(' L')}"/>
  <circle class="gps-onda" cx="205" cy="134" r="10"/>
  <g transform="translate(193 102)"><path d="M12 32 C12 32 1 20 1 12 a11 11 0 0 1 22 0 C23 20 12 32 12 32Z" fill="url(#g-pino)"/><circle cx="12" cy="12" r="4.5" fill="#fff"/></g>
</svg>`;
// a rua vista da calçada da frente, desenhada a partir da foto
const RUA_CENA = `<svg class="rua-svg" viewBox="0 0 340 240" aria-hidden="true">
  <defs>
    <linearGradient id="r-ceu" x2="0" y2="1"><stop offset="0" stop-color="#7dbcec"/><stop offset="1" stop-color="#e2f2fb"/></linearGradient>
    <pattern id="r-paver" width="14" height="12" patternUnits="userSpaceOnUse"><rect width="14" height="12" fill="#a79c8b"/><path d="M0 6 L3.5 .6 H10.5 L14 6 L10.5 11.4 H3.5Z" fill="#c4b8a5"/></pattern>
    <pattern id="r-azulejo" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#2a3650"/><path d="M0 0 H9 M0 0 V9" stroke="#1b2438" stroke-width=".8"/></pattern>
    <pattern id="r-cobogo" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#d08f5d"/><circle cx="4.5" cy="4.5" r="2.8" fill="#7a4526"/><rect x="3.5" y="3.5" width="2" height="2" fill="#d08f5d"/></pattern>
    <pattern id="r-janela-b" width="16" height="18" patternUnits="userSpaceOnUse"><rect x="3" y="3" width="10" height="11" fill="#9cc3df" stroke="#fff" stroke-width="1.2"/><path d="M2 15 H14" stroke="#c8b08b" stroke-width="1.6"/></pattern>
    <pattern id="r-janela-w" width="18" height="20" patternUnits="userSpaceOnUse"><rect x="3" y="3" width="12" height="12" fill="#a9cbe3" stroke="#d9dde2" stroke-width="1"/><path d="M5 5 L9 9" stroke="#fff" stroke-width="1" opacity=".7"/></pattern>
    <linearGradient id="r-portao" x2="0" y2="1"><stop offset="0" stop-color="#e3e5e8"/><stop offset="1" stop-color="#b3b7bd"/></linearGradient>
    <radialGradient id="r-luz-garagem" cy="0"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffe2a0" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="340" height="190" fill="url(#r-ceu)"/>
  <g fill="#fff" opacity=".9"><ellipse cx="60" cy="26" rx="26" ry="8"/><ellipse cx="78" cy="21" rx="16" ry="9"/><ellipse cx="190" cy="14" rx="20" ry="6"/></g>
  <!-- prédio branco do fundo e prédio bege com sacadas -->
  <rect x="150" y="24" width="62" height="166" fill="#eef1f4"/><rect x="154" y="30" width="54" height="120" fill="url(#r-janela-w)" opacity=".7"/>
  <rect x="112" y="6" width="94" height="180" fill="#e9d2ae"/><rect x="112" y="6" width="94" height="6" fill="#d9bf96"/>
  <rect x="118" y="16" width="82" height="128" fill="url(#r-janela-b)"/><rect x="112" y="148" width="94" height="38" fill="#d7bd95"/>
  <g class="portao-desenho p-b"><rect x="136" y="154" width="46" height="32" fill="#8a5a36"/>
    <path d="M141 154 V186 M147 154 V186 M153 154 V186 M159 154 V186 M165 154 V186 M171 154 V186 M177 154 V186" stroke="#6a4227" stroke-width="1.2"/></g>
  <!-- casa de telhado laranja com muro e grade -->
  <rect x="0" y="118" width="104" height="40" fill="#f3ead2"/><rect x="64" y="126" width="18" height="14" fill="#9cc3df" stroke="#fff" stroke-width="1.5"/>
  <path d="M-6 121 L18 96 H88 L112 121Z" fill="url(#g-telhado)"/>
  <path d="M4 112 H104 M12 104 H96" stroke="#9c3526" stroke-width=".8" opacity=".6"/>
  <rect x="0" y="150" width="108" height="36" fill="#ece2c8"/><rect x="0" y="147" width="108" height="4" fill="#d7caa8"/>
  <g class="portao-desenho p-a"><rect x="34" y="146" width="44" height="40" fill="#2b2b2b" opacity=".12"/>
    <path d="M34 148 H78 M34 184 H78 M38 148 V186 M44 148 V186 M50 148 V186 M56 148 V186 M62 148 V186 M68 148 V186 M74 148 V186" stroke="#222" stroke-width="1.6"/></g>
  <!-- coqueiro -->
  <path d="M100 187 Q94 132 109 74" fill="none" stroke="url(#g-tronco)" stroke-width="6" stroke-linecap="round"/>
  <path d="M98 170 h6 M97 156 h6 M97 142 h6 M99 128 h6 M101 114 h6 M104 100 h6 M106 88 h5" stroke="#6b4428" stroke-width="1" opacity=".5"/>
  <g class="folhas-coqueiro" fill="#4f9a4c">
    <path d="M109 74 Q84 62 70 76 Q90 68 109 76Z"/><path d="M109 74 Q90 52 72 56 Q94 60 109 76Z"/><path d="M109 74 Q112 48 100 38 Q112 54 111 76Z"/>
    <path d="M109 74 Q130 50 146 56 Q126 60 111 76Z"/><path d="M109 74 Q136 64 148 80 Q128 70 110 77Z"/><path d="M109 74 Q100 90 92 104 Q104 88 111 77Z"/>
    <path d="M109 74 Q124 88 128 104 Q118 88 110 77Z"/></g>
  <circle cx="106" cy="78" r="3" fill="#8a6a2a"/><circle cx="111" cy="79" r="3" fill="#7a5a22"/>
  <!-- prédio branco com faixa laranja, base de azulejo, cobogó, portão cinza e floreira -->
  <rect x="206" y="-4" width="134" height="190" fill="#fbfbf8"/><rect x="206" y="-4" width="5" height="190" fill="#e4e4de"/>
  <rect x="211" y="-4" width="16" height="146" fill="#d98a5f"/>
  <path d="M211 12 H227 M211 34 H227 M211 56 H227 M211 78 H227 M211 100 H227 M211 122 H227" stroke="#a8593a" stroke-width="2"/>
  <rect x="234" y="4" width="102" height="126" fill="url(#r-janela-w)"/>
  <rect x="206" y="140" width="134" height="46" fill="url(#r-azulejo)"/><rect x="206" y="138" width="134" height="3" fill="#d8d8d2"/>
  <rect x="300" y="144" width="36" height="22" fill="url(#r-cobogo)"/>
  <g class="portao-desenho p-pedestre"><rect x="226" y="152" width="18" height="34" fill="#16202e"/><rect x="228" y="154" width="14" height="30" fill="#2e4256" opacity=".7"/><rect x="239" y="168" width="1.6" height="6" fill="#ccc"/></g>
  <rect x="250" y="148" width="46" height="38" fill="#12161d"/><rect x="250" y="148" width="46" height="38" fill="url(#r-luz-garagem)"/>
  <g class="porta-garagem"><rect x="250" y="148" width="46" height="38" fill="url(#r-portao)"/>
    <path d="M250 152.5 H296 M250 157 H296 M250 161.5 H296 M250 166 H296 M250 170.5 H296 M250 175 H296 M250 179.5 H296 M250 184 H296" stroke="#9ca1a8" stroke-width=".9"/>
    <rect x="270" y="160" width="6" height="4" rx="1" fill="#fff" stroke="#999" stroke-width=".5"/></g>
  <rect x="300" y="172" width="40" height="15" fill="#1c2431"/>
  <g fill="url(#g-folha)"><circle cx="306" cy="170" r="7"/><circle cx="316" cy="166" r="8"/><circle cx="327" cy="169" r="7"/><circle cx="337" cy="166" r="8"/></g>
  <!-- poste, fios e placa da rua -->
  <path d="M0 34 Q130 64 340 22 M0 44 Q150 80 340 34" fill="none" stroke="#3a3a3a" stroke-width=".7"/>
  <rect x="201" y="112" width="3" height="76" fill="#8d939b"/>
  <g transform="translate(166 112)"><rect width="74" height="15" rx="3" fill="#1f4fa0" stroke="#fff" stroke-width="1.2"/><text x="37" y="10.5" class="placa-rua">R. Roberto Hartke</text></g>
  <!-- calçada e rua de bloquete -->
  <rect y="186" width="340" height="10" fill="#d9d3c7"/><rect y="195" width="340" height="2" fill="#a59e90"/>
  <rect y="197" width="340" height="43" fill="url(#r-paver)"/>
</svg>`;
const sagaHTML = s => `<div class="saga">
    <h3 class="saga-titulo">${esc(s.titulo)}</h3>
    <div class="celular"><div class="cel-tela">
      <div class="gps-faixa"><span class="gps-seta">↱</span><span class="gps-msg">${esc(s.gps.inicio)}</span></div>
      <div class="gps-area">${GPS_MAPA}<span class="gps-carro">${CARRO_TOPO}</span></div>
      <div class="gps-rodape"><span>🔁 voltas no quarteirão: <b class="voltas">0</b></span><span>chegada: 19/12</span></div>
      <button class="saga-comecar">▶ ${esc(s.botao)}</button>
    </div></div>
    <div class="rua">
      <p class="rua-pergunta">${esc(s.pergunta)}</p>
      <div class="rua-palco">${RUA_CENA}
        <button class="portao" data-x="16.5" data-e="0" style="left:10%;top:60.8%;width:12.9%;height:16.7%" aria-label="portão da casa"></button>
        <button class="portao" data-x="46.8" data-e="1" style="left:40%;top:64.2%;width:13.5%;height:13.3%" aria-label="portão do prédio bege"></button>
        <button class="portao" data-x="80.3" data-certo="1" style="left:73.5%;top:61.7%;width:13.5%;height:15.8%" aria-label="portão cinza do prédio branco"></button>
        <span class="carro-rua">${CARRO_LADO}</span>
        <p class="rua-balao" hidden></p>
      </div>
      <p class="rua-achou">${esc(s.achou)}<small>${esc(s.depois)}</small></p>
    </div>
  </div>`;
function ligarSaga(sec, aoFim) {
  const s = C.encontro.saga, box = $('.saga', sec);
  if (!s || !box) return;
  const carro = $('.gps-carro', sec), rastro = $('.gps-rastro', sec), faixa = $('.gps-faixa', sec), voltas = $('.voltas', sec);
  const tr = trechos(SAGA_ROTA), total = tr[tr.length - 1].ini + tr[tr.length - 1].l;
  rastro.style.strokeDasharray = total;
  const poe = L => {
    const [x, y] = pontoEm(tr, L), [x0, y0] = pontoEm(tr, Math.max(0, L - 7)), [x1, y1] = pontoEm(tr, Math.min(total, L + 7));
    carro.style.left = x / 3.4 + '%'; carro.style.top = y / 2.5 + '%';
    carro.style.transform = `translate(-50%, -50%) rotate(${Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI + 90}deg)`;
    rastro.style.strokeDashoffset = total - L;
  };
  const fala = (txt, cls = '', seta = '↱') => {
    $('.gps-msg', faixa).textContent = txt; $('.gps-seta', faixa).textContent = seta;
    faixa.className = 'gps-faixa ' + cls; reanimar(faixa, 'troca');
  };
  poe(0);
  const meio = (i, k) => tr[i].ini + tr[i].l * k;   // ponto do trecho i (0..1)
  const eventos = [
    [meio(2, .5), () => { fala(s.gps.chegou, 'chegou', '🏁'); som.tocar('plim'); }],
    [meio(2, .85), () => { fala(s.gps.cade, 'alerta', '?'); som.tocar('erro'); }],
    [meio(3, 0), () => { fala(s.gps.recalcula, 'alerta', '↺'); voltas.textContent = 1; reanimar(voltas, 'pulo'); }],
    [meio(6, .5), () => { fala(s.gps.deNovo, 'alerta', '😅'); som.tocar('buzina'); }],
    [meio(7, 0), () => { fala(s.gps.recalcula, 'alerta', '↺'); voltas.textContent = 2; reanimar(voltas, 'pulo'); }],
  ];
  $('.saga-comecar', sec).onclick = async e => {
    e.currentTarget.hidden = true;
    box.classList.add('dirigindo');
    som.tocar('vuush');
    let feitos = 0;
    await new Promise(fim => {
      const t0 = performance.now(), vel = .16;   // px do mapa por ms
      const passo = t => {
        const L = reduz ? total : Math.min(total, (t - t0) * vel);
        while (feitos < eventos.length && L >= eventos[feitos][0]) eventos[feitos++][1]();
        poe(L);
        L < total ? requestAnimationFrame(passo) : fim();
      };
      requestAnimationFrame(passo);
    });
    fala(s.gps.fim, 'chegou', '📍');
    box.classList.remove('dirigindo');
    await espera(1300);
    box.classList.add('na-rua');
    setTimeout(() => $('.rua', sec).scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'center' }), 300);
  };
  // a rua: ela escolhe o portão, o carrinho vai até lá
  const carroRua = $('.carro-rua', sec), balao = $('.rua-balao', sec);
  let indo = false, errou = 0;
  const fala2 = (b, txt) => { balao.textContent = txt; balao.style.left = b.dataset.x + '%'; balao.hidden = false; reanimar(balao, 'abre'); };
  $$('.portao', sec).forEach(b => b.onclick = async () => {
    if (indo || b.classList.contains('tentado') || box.classList.contains('achou')) return;
    indo = true;
    balao.hidden = true;
    carroRua.style.left = b.dataset.x + '%';
    carroRua.classList.add('andando');
    som.tocar('vuush');
    await espera(reduz ? 0 : 1250);
    carroRua.classList.remove('andando');
    if (!b.dataset.certo) {
      errou++;
      b.classList.add('tentado');
      som.tocar('buzina');
      fala2(b, s.errados[+b.dataset.e] || '🙃');
      indo = false;
      return;
    }
    $('.porta-garagem', sec).classList.add('aberta');
    som.tocar('plim');
    if (!errou) fala2(b, s.deCara);
    await espera(reduz ? 0 : 1100);
    carroRua.classList.add('entra');
    await espera(reduz ? 0 : 1300);
    box.classList.add('achou');
    som.tocar('acerto');
    explosaoEm(b, { n: 30, raio: 150 });
    chuva({ n: 30 });
    await espera(900);
    aoFim();
  });
}

// ---------------- 5. o primeiro encontro: maquete 3D com o carrinho passando por cada parada ----------------
const MAQ = { w: 340, ini: [170, 60], passo: 240 };
function geoParadas(n) {
  const pts = Array.from({ length: n }, (_, i) => [i % 2 ? 232 : 108, 230 + i * MAQ.passo]);
  const h = pts.length ? pts[pts.length - 1][1] + 170 : 300;
  let d = `M${MAQ.ini}`, ant = MAQ.ini;
  pts.forEach(p => { const my = (ant[1] + p[1]) / 2; d += ` C${ant[0]},${my} ${p[0]},${my} ${p[0]},${p[1]}`; ant = p; });
  return { pts, h, d };
}
// o que abre em cada parada: vídeo ("foto viva"), várias fotos em leque, ou uma foto
const ehVideo = src => /\.(mp4|webm|mov)$/i.test(src || '');
const midiaUma = src => ehVideo(src)
  ? `<div class="pola viva"><span class="fita"></span><video src="${esc(src)}" autoplay muted loop playsinline preload="metadata"></video><span class="ao-vivo">● ao vivo</span></div>`
  : `<div class="pola"><span class="fita"></span>${foto(src)}</div>`;
const midia = p => (p.fotos || []).length > 1
  ? `<div class="leque">${p.fotos.map((f, k) => `<div class="leque-item" style="--k:${k}">${midiaUma(f)}</div>`).join('')}</div><p class="leque-dica">toque numa foto pra ver de perto</p>`
  : midiaUma(p.foto);
CAP[5] = {
  trava: true,
  html: () => {
    const e = C.encontro, paradas = e.paradas || [];
    const topo = `${e.saga ? sagaHTML(e.saga) : ''}<div class="encontro-topo">
      <p class="etiqueta">${esc(e.etiqueta)}</p>
      <p class="lugar">📍 ${esc(e.lugar)}${e.cidade ? `<small>${esc(e.cidade)}</small>` : ''}</p>
      ${(e.fotos || []).length ? `<div class="encontro-fotos">${e.fotos.map((f, i) => `<div class="pola ef${i % 2}"><span class="fita"></span>${foto(f)}</div>`).join('')}</div>` : ''}
    </div>`;
    if (!paradas.length) return `<div class="encontro garagem-ok">${topo}</div>`;
    const { pts, h, d } = geoParadas(paradas.length);
    const marAte = h - 260;   // o mar acompanha as primeiras paradas; a última é "voltando pra casa"
    const enfeites = [];
    for (let y = 40; y < marAte; y += 105) enfeites.push(emPe(282, y, MINI.coqueiro(), { cls: 'mini-pe' }));
    for (let y = 90; y < h - 20; y += 95) enfeites.push(emPe(28 + (y % 3) * 8, y, [MINI.arvore, MINI.pinheiro, MINI.casinha, MINI.arvore][Math.floor(y / 95) % 4](), { cls: 'mini-pe' }));
    pts.forEach(([x, y], i) => enfeites.push(emPe(x + (i % 2 ? -70 : 70), y - 60, MINI.flor(['#ff7aa8', '#ffb84d', '#c48bff'][i % 3]), { cls: 'mini-pe' })));
    for (let y = 120; y < marAte - 40; y += 230) enfeites.push(emPe(318, y, MINI.veleiro(), { cls: 'barco3d mini-pe' }));
    return `<div class="encontro">${topo}
      <div class="paradas-bloco"><h3 class="paradas-titulo">${esc(e.paradasTitulo || 'nossas paradas')}</h3>
      <div class="palco3d sem-arraste">
        <div class="tabuleiro3d" style="width:${MAQ.w}px;height:${h}px">
          <svg width="${MAQ.w}" height="${h}" viewBox="0 0 ${MAQ.w} ${h}" aria-hidden="true">
            <rect width="${MAQ.w}" height="${h}" fill="#cfe8b5"/>
            <rect x="272" width="20" height="${marAte}" fill="#f6e2b3"/>
            <rect x="290" width="50" height="${marAte}" fill="#8cc4e6"/>
            <path d="M272 ${marAte} Q300 ${marAte + 30} 340 ${marAte + 10} V${marAte} Z" fill="#f6e2b3"/>
            ${Array.from({ length: Math.floor(marAte / 60) }, (_, k) => `<path class="onda-mar" d="M300 ${30 + k * 60} q6 -5 12 0 t12 0" />`).join('')}
            <path d="${d}" class="estrada3d-borda"/><path d="${d}" class="estrada3d"/><path d="${d}" class="estrada3d-faixa"/>
            ${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30" class="disco-parada"/>`).join('')}
            <circle cx="${MAQ.ini[0]}" cy="${MAQ.ini[1]}" r="18" class="disco-inicio"/>
          </svg>
          ${enfeites.join('')}
          ${emPe(MAQ.ini[0] + 44, MAQ.ini[1] + 6, '<b>início ♥</b>', { cls: 'placa3d' })}
          ${paradas.map((p, i) => emPe(pts[i][0], pts[i][1] - 6, `<span class="selo-parada">${p.emoji || '♥'}</span>${MINI.pino()}`, { cls: 'parada3d' }) +
            emPe(pts[i][0] + (i % 2 ? -10 : 10), pts[i][1] + 52, `<b>${i + 1}. ${esc(p.nome)}</b>`, { cls: 'placa3d' })).join('')}
          ${emPe(...MAQ.ini, `<span>${CARRO_LADO}</span>`, { cls: 'carro3d' })}
        </div>
      </div>
      <button class="dirigir">🚗 <span></span></button>
      <ol class="paradas">${paradas.map((p, i) => `<li class="parada" data-i="${i}"><span class="parada-n">${i + 1}</span>
        <span class="parada-nome">${esc(p.nome)}</span></li>`).join('')}</ol>
      <div class="parada-pop" hidden><div class="pop-cartao"><div class="pop-midia"></div>
        <p class="pop-nome"></p><p class="pop-leg"></p><p class="pop-fechar">toque pra continuar →</p></div></div>
    </div></div>`;
  },
  ligar: sec => {
    const paradas = C.encontro.paradas || [];
    ligarSaga(sec, () => {
      $('.encontro', sec).classList.add('garagem-ok');
      CAP[5].entrar(sec, true);
      setTimeout(() => $('.encontro-topo', sec).scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'start' }), 600);
    });
    if (!paradas.length) return;
    const { pts, h } = geoParadas(paradas.length);
    const palco3 = $('.palco3d', sec), tab = $('.tabuleiro3d', sec), carro = $('.carro3d', sec), botao = $('.dirigir', sec);
    const estrada = $('.estrada3d', sec), pop = $('.parada-pop', sec);
    // comprimento da estrada até cada parada (o ponto do caminho mais perto dela)
    const total = estrada.getTotalLength(), amostras = Array.from({ length: 401 }, (_, k) => {
      const p = estrada.getPointAtLength(total * k / 400); return [total * k / 400, p.x, p.y];
    });
    const ate = pts.map(([x, y]) => amostras.reduce((m, s) => Math.hypot(s[1] - x, s[2] - y) < Math.hypot(m[1] - x, m[2] - y) ? s : m)[0]);
    const camera = (x, y) => { tab.style.transform = `scale(var(--zoom)) rotateX(var(--rx)) rotateZ(var(--rz)) translate(${-x}px, ${-y}px)`; };
    camera(...MAQ.ini);
    let proxima = 0, andando = false, L = 0;
    const marca = () => {
      $$('.parada', sec).forEach(li => li.classList.toggle('feita', +li.dataset.i < proxima));
      $$('.parada3d', sec).forEach((el, i) => el.classList.toggle('proxima', i === proxima));
      if (proxima < paradas.length) $('span', botao).textContent = `próxima parada: ${paradas[proxima].nome}`;
      botao.hidden = proxima >= paradas.length;
    };
    const dirige = async () => {
      if (andando || proxima >= paradas.length || !pop.hidden) return;
      andando = true;
      botao.disabled = true;
      som.tocar('vuush');
      const de = L, para = ate[proxima], dur = reduz ? 1 : Math.min(3400, Math.max(1600, (para - de) * 7)), t0 = performance.now();
      await new Promise(fim => {
        const passo = t => {
          const p = Math.min(1, (t - t0) / dur), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          L = de + (para - de) * e;
          const q = estrada.getPointAtLength(L), q2 = estrada.getPointAtLength(Math.min(total, L + 4));
          carro.style.left = q.x + 'px'; carro.style.top = q.y + 'px';
          if (Math.abs(q2.x - q.x) > .4) carro.classList.toggle('direita', q2.x > q.x);   // o emoji olha pra esquerda
          camera(q.x, q.y);
          p < 1 ? requestAnimationFrame(passo) : fim();
        };
        requestAnimationFrame(passo);
      });
      const i = proxima, p = paradas[i];
      som.tocar('pop');
      explosaoEm($$('.parada3d', sec)[i], { n: 14, raio: 80 });
      $('.pop-midia', pop).innerHTML = midia(p);
      $('.pop-nome', pop).textContent = `${i + 1}. ${p.nome}`;
      $('.pop-leg', pop).textContent = p.legenda || '';
      await espera(500);
      pop.hidden = false;
      reanimar(pop, 'abre');
      proxima++;
      marca();
      andando = false;
      botao.disabled = false;
    };
    pop.onclick = e => {
      const item = e.target.closest('.leque-item');   // no leque, tocar numa foto traz ela pra frente
      if (item && !item.classList.contains('frente')) {
        $$('.leque-item', pop).forEach(el => el.classList.toggle('frente', el === item));
        som.tocar('folha');
        return;
      }
      pop.hidden = true;
      $('.pop-midia', pop).innerHTML = '';   // para o vídeo
      if (proxima >= paradas.length && !sec.dataset.livre) {
        // a câmera se afasta e mostra o caminho inteiro
        palco3.classList.add('visao');
        camera(MAQ.w / 2, h / 2);
        som.tocar('acerto');
        setTimeout(() => { explosaoEm(palco3, { n: 24, raio: 160 }); liberar(sec); }, 1200);
      }
    };
    botao.onclick = dirige;
    palco3.addEventListener('click', dirige);
    marca();
  },
  entrar: (sec, soMaquete) => {
    if (!soMaquete) reanimar($('.encontro', sec), 'anima');
    const p = $('.palco3d', sec);
    if (p && !p.classList.contains('visao')) { p.classList.remove('em3d'); void p.offsetWidth; requestAnimationFrame(() => p.classList.add('em3d')); }
  },
};

// ---------------- 6. músicas: o disco voa até a vitrola ----------------
let notas = null;
CAP[6] = {
  trava: true,
  html: () => {
    const m = C.musicas;
    return `<div class="vitrola">
        <div class="vitrola-caixa">
          <div class="prato"><span class="tapete"></span>
            <div class="disco-vitrola"><span class="rotulo"></span><i class="pino-v"></i></div>
            <span class="brilho-disco"></span>
          </div>
          <div class="braco"><i class="peso"></i><i class="tubo"></i><i class="cabeca"></i><span class="pivo"></span></div>
          <div class="controles"><span class="led"></span><span class="rpm">33⅓</span>
            <span class="visor"><span class="visor-txt">escolha um disco ♥</span></span></div>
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
      ${m.playlist ? `<a class="playlist" href="${esc(m.playlist)}" target="_blank" rel="noopener">♫ ouvir nossa playlist</a>` : ''}`;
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
      $('.visor', sec).innerHTML = `<span class="visor-txt rola">${esc(f.titulo)} · ${esc(f.artista)}</span>`;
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

// ---------------- 7. meu coração: diagrama + monitor cardíaco ----------------
const CORES_FATIAS = ['#f3d9b1', '#ffd0e6', '#ff8cc6', '#ff4fa3'];
const FORMA_CORACAO = 'M100 182C40 132 2 98 2 56 2 22 30 2 56 2c20 0 36 11 44 27C108 13 124 2 144 2c26 0 54 20 54 54 0 42-38 76-98 126z';
// um batimento do eletrocardiograma a cada 100px
const ECG = Array.from({ length: 7 }, (_, k) => { const x = k * 100; return `L${x + 40} 30 L${x + 46} 24 L${x + 52} 30 L${x + 58} 30 L${x + 62} 38 L${x + 68} 4 L${x + 74} 50 L${x + 79} 30 L${x + 100} 30`; }).join(' ');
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
      const meio = (ang + varre / 2) * Math.PI / 180;
      const d = `M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${varre > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z`;
      ang += varre;
      // ao revelar, a fatia salta para fora na direção do meio dela
      return `<path class="fatia" clip-path="url(#clip-coracao)" data-i="${i}" d="${d}" fill="${cor(i)}" style="--dx:${(Math.cos(meio) * 9).toFixed(1)}px;--dy:${(Math.sin(meio) * 9).toFixed(1)}px"/>`;
    }).join('');
    return `<div class="monitor">
        <div class="monitor-tela"><svg viewBox="0 0 300 54" preserveAspectRatio="none" aria-hidden="true"><path class="ecg" d="M0 30 ${ECG}"/></svg></div>
        <p class="bpm"><span class="bpm-cora">♥</span> <b>72</b> bpm</p>
      </div>
      <p class="coracao-sub">${esc(c.subtitulo)}</p>
      <div class="coracao-box">
        <svg class="coracao" viewBox="-12 -12 224 210" role="img" aria-label="coração">
          <clipPath id="clip-coracao"><path d="${FORMA_CORACAO}"/></clipPath>
          <g class="fatias">${fatias}</g>
          <path class="coracao-cheio" d="${FORMA_CORACAO}"/>
          <path class="coracao-borda" d="${FORMA_CORACAO}"/>
          <text class="cem" x="100" y="96" text-anchor="middle">100%</text>
          <text class="cem-voce" x="100" y="126" text-anchor="middle">VOCÊ</text>
        </svg>
      </div>
      <ul class="legenda">${c.fatias.map((f, i) => `
        <li data-i="${i}"><span class="bolinha" style="background:${cor(i)}"></span>
          <span class="leg-falso">${esc(f.falso)}</span> <span class="leg-real">${esc(f.real)}</span></li>`).join('')}</ul>
      <p class="dica">${esc(c.dica)}</p>
      <p class="coracao-fim">${esc(c.fim || '')}</p>`;
  },
  ligar: sec => {
    const n = C.coracao.fatias.length, bpmEl = $('.bpm b', sec), mon = $('.monitor', sec);
    let bpm = 72, alvoBpm = 72;
    const ritmo = v => {                     // a linha corre e o coraçãozinho pisca no ritmo
      alvoBpm = v;
      mon.style.setProperty('--batida', (60 / v).toFixed(3) + 's');
      clearInterval(mon._conta);
      mon._conta = setInterval(() => {
        bpm += Math.sign(alvoBpm - bpm) * Math.max(1, Math.round(Math.abs(alvoBpm - bpm) / 8));
        bpmEl.textContent = bpm;
        if (bpm === alvoBpm) clearInterval(mon._conta);
      }, 40);
    };
    ritmo(72);
    const revela = i => {
      const li = $(`.legenda li[data-i="${i}"]`, sec);
      if (li.classList.contains('revelado')) return;
      li.classList.add('revelado');
      $(`.fatia[data-i="${i}"]`, sec).classList.add('saiu');
      som.tocar('pop');
      reanimar(mon, 'pico');
      explosaoEm($(`.fatia[data-i="${i}"]`, sec), { n: 10, raio: 60 });
      const feitas = $$('.legenda li.revelado', sec).length;
      ritmo(72 + Math.round(feitas / n * 50));
      if (feitas === n) {
        setTimeout(async () => {
          // as fatias falsas somem e o coração inteiro vira "você"
          $('.coracao-box', sec).classList.add('tudo-voce');
          som.tocar('acerto');
          ritmo(180);
          reanimar(mon, 'pico');
          await espera(1300);
          $('.coracao-fim', sec).classList.add('visivel');
          chuva({ n: 40, itens: ['♥', '💗', '💖', '💓'] });
          explosaoEm($('.coracao', sec), { n: 26, raio: 170 });
          liberar(sec);
        }, 900);
      }
    };
    $$('.fatia, .legenda li', sec).forEach(el => el.addEventListener('click', () => revela(el.dataset.i)));
  },
  sair: sec => clearInterval($('.monitor', sec)._conta),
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
      <div class="pecas-moldura"><div class="pecas"></div><span class="brilho-foto"></span>
        <span class="espiada" style="background-image:url(&quot;${esc(C.quebra.foto)}&quot;)"></span></div>
      <p class="dica">${esc(C.quebra.dica)}</p>
      <button class="espiar sem-arraste">👀 segure pra espiar a foto</button>
      <p class="quebra-frase">${esc(C.quebra.frase)}</p>
    </div>`,
  ligar: sec => {
    const box = $('.quebra', sec), grade = $('.pecas', sec);
    let ordemP = embaralhar(9), sel = null, trocadas = [];
    const desenha = () => {
      grade.innerHTML = ordemP.map((p, pos_) =>
        `<button class="peca${sel === pos_ ? ' sel' : ''}${trocadas.includes(pos_) ? ' troca' : ''}${p === pos_ ? ' certa' : ''}" data-pos="${pos_}" aria-label="peça"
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
    // segurar o botão mostra a foto inteira por cima das peças
    const espiar = $('.espiar', sec), mostra = v => box.classList.toggle('espiando', v);
    espiar.addEventListener('pointerdown', e => { captura(espiar, e); mostra(true); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => espiar.addEventListener(t, () => mostra(false)));
    espiar.addEventListener('contextmenu', e => e.preventDefault());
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
const VERSAO = '11';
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
// reflexo nas fotos: acompanha a inclinação do celular (ou o dedo/mouse)
function ligarReflexo() {
  const raiz = document.documentElement.style;
  const poe = v => raiz.setProperty('--reflexo', Math.max(-30, Math.min(30, v)).toFixed(1) + '%');
  addEventListener('deviceorientation', e => { if (e.gamma != null) poe(e.gamma * .8); });
  addEventListener('pointermove', e => poe((e.clientX / innerWidth - .5) * 50), { passive: true });
}

function iniciar() {
  montarDefs();
  montarCeu();
  const comAbertura = montar();
  ligarNavegacao();
  ligarReflexo();
  if (comAbertura && !location.hash.includes('pular')) abertura();
  else { som.iniciar(); setTimeout(() => entrarPagina(ordem[pos]), 200); }
  // o áudio só liga depois de um toque (regra dos navegadores)
  addEventListener('pointerdown', () => som.iniciar(), { once: true });
}
