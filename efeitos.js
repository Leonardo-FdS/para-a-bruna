// Efeitos que atravessam a tela: avião, corações, confete, sons, céu, fogos.
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const espera = ms => new Promise(r => setTimeout(r, reduz ? 0 : ms));
const sorteia = a => a[Math.floor(Math.random() * a.length)];
const entre = (a, b) => a + Math.random() * (b - a);

// ---------------- desenhos reutilizáveis ----------------
const AVIAO = `<svg class="aviao-svg" viewBox="0 0 66 34" aria-hidden="true">
  <path d="M9 13 L4 2 L11 2 L19 12Z" fill="#e0262b" stroke="#3a2a2a" stroke-width="1.4" stroke-linejoin="round"/>
  <path d="M6 17 Q6 12 14 12 L50 12 Q61 12 63 17 Q61 22 50 22 L14 22 Q6 22 6 17Z" fill="#fff" stroke="#3a2a2a" stroke-width="1.5"/>
  <path d="M27 18 L21 31 L28 31 L39 18Z" fill="#fde2ea" stroke="#3a2a2a" stroke-width="1.4" stroke-linejoin="round"/>
  <g fill="#8cc4e6">${[22, 28, 34, 40, 46].map(x => `<circle cx="${x}" cy="16" r="1.7"/>`).join('')}</g>
  <path d="M55 14 Q60 14 61 17 L55 17Z" fill="#8cc4e6"/>
  <path d="M12 7.5c-.8-1.4-2.9-.6-2 1l2 2 2-2c.9-1.6-1.2-2.4-2-1z" fill="#fff"/>
</svg>`;

const CORACAO = cor => `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21C5 15 0 11 0 6.5 0 3 2.7 0 6.2 0 8.6 0 10.8 1.4 12 3.5 13.2 1.4 15.4 0 17.8 0 21.3 0 24 3 24 6.5 24 11 19 15 12 21z" fill="${cor}"/></svg>`;

// ---------------- sons (sintetizados, sem arquivos) ----------------
const som = (() => {
  let ctx = null, ligado = true;
  const ruido = (dur) => {
    const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = b; return s;
  };
  const env = (g, t, ataque, vol, dur) => {
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  };
  const tom = (freq, dur, vol = .2, tipo = 'sine', atraso = 0, ate) => {
    const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(freq, t);
    if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur * .6);
    env(g, t, .01, vol, dur); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + .05);
  };
  const filtrado = (dur, tipo, f0, f1, vol, atraso = 0) => {
    const t = ctx.currentTime + atraso, s = ruido(dur), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = tipo; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, dur * .25, vol, dur); s.connect(f).connect(g).connect(ctx.destination); s.start(t);
  };
  const SONS = {
    folha: () => filtrado(.28, 'bandpass', 1400, 3800, .25),
    rasga: () => { filtrado(.16, 'highpass', 2500, 5000, .35); filtrado(.12, 'highpass', 3000, 6000, .25, .08); },
    vuush: () => filtrado(.7, 'lowpass', 300, 3500, .35),
    pop: () => tom(520, .12, .25, 'sine', 0, 1100),
    plim: () => { tom(1318, .9, .12); tom(1976, .7, .07, 'sine', .05); },
    acerto: () => [523, 659, 784, 1046].forEach((f, i) => tom(f, .5, .12, 'triangle', i * .09)),
    erro: () => { tom(220, .25, .2, 'square'); tom(180, .3, .18, 'square', .15); },
    sino: () => [1, 2.76, 5.4, 8.9].forEach((k, i) => tom(392 * k, 2.4 - i * .4, .14 / (i + 1))),
    beijo: () => tom(900, .18, .2, 'sine', 0, 2200),
    au: () => { tom(420, .12, .25, 'sawtooth', 0, 260); tom(460, .14, .22, 'sawtooth', .18, 280); },
    tic: () => tom(1800, .03, .08, 'square'),
    buzina: () => [0, .26].forEach(d => { tom(440, .18, .1, 'square', d); tom(554, .18, .08, 'square', d); }),
  };
  return {
    iniciar() { if (!ctx) try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} ctx?.resume?.(); },
    tocar(nome) { if (ligado && ctx && ctx.state === 'running') try { SONS[nome](); } catch (e) {} },
    alternar() { ligado = !ligado; return ligado; },
  };
})();

// ---------------- palco: camada fixa por cima do livro ----------------
const palco = () => $('#palco');

// Faz um elemento voar por uma curva (a → controle → b), em px da tela.
// opts: dur, gira (aponta na direção do voo), escala [ini, fim], som, sai (remove no fim)
function voar(html, a, c, b, { dur = 2400, gira = true, escala = [1, 1], classe = '', easing = 'ease-in-out', sai = true } = {}) {
  const el = document.createElement('div');
  el.className = 'voador ' + classe;
  el.innerHTML = html;
  palco().append(el);
  const n = 40, quadros = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, [x, y] = pontoNaCurva(a, c, b, t);
    const [x2, y2] = pontoNaCurva(a, c, b, Math.min(1, t + .02)), [x1, y1] = pontoNaCurva(a, c, b, Math.max(0, t - .02));
    const ang = gira ? Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI : 0;
    const s = escala[0] + (escala[1] - escala[0]) * t;
    quadros.push({ transform: `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${ang}deg) scale(${s})` });
  }
  if (reduz) { el.remove(); return Promise.resolve(); }
  const anim = el.animate(quadros, { duration: dur, easing, fill: 'forwards' });
  return anim.finished.then(() => { if (sai) el.remove(); return el; });
}

// O avião atravessando a tela, opcionalmente puxando uma faixa.
function aviaoPassa({ faixa = '', y = .3, dur = 3200, daDireita = false } = {}) {
  const w = innerWidth, h = innerHeight, yy = h * y;
  const html = `<div class="aviao-voo">${faixa ? `<span class="faixa-corda"></span><span class="faixa">${esc(faixa)}</span>` : ''}${AVIAO}</div>`;
  som.tocar('vuush');
  const ida = daDireita ? [[w + 160, yy + 40], [w / 2, yy - 70], [-260, yy]] : [[-260, yy + 40], [w / 2, yy - 70], [w + 160, yy]];
  return voar(html, ...ida, { dur, classe: daDireita ? 'espelhado' : '' });
}

// Explosão de corações/emoji saindo de um ponto (x, y em px da tela).
function explosao(x, y, { n = 14, itens = ['💗', '💖', '♥', '✨', '💕'], raio = 120, dur = 1100, tam = [14, 26] } = {}) {
  if (reduz) return;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('span');
    el.className = 'particula';
    el.textContent = sorteia(itens);
    el.style.cssText = `left:${x}px;top:${y}px;font-size:${entre(...tam)}px;color:${sorteia(['#e0262b', '#ff4fa3', '#f2c94c'])}`;
    palco().append(el);
    const a = Math.PI * 2 * i / n + entre(-.3, .3), r = raio * entre(.5, 1);
    el.animate([
      { transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * r}px), calc(-50% + ${Math.sin(a) * r}px)) scale(1) rotate(${entre(-40, 40)}deg)`, opacity: 1, offset: .6 },
      { transform: `translate(calc(-50% + ${Math.cos(a) * r * 1.15}px), calc(-50% + ${Math.sin(a) * r + 40}px)) scale(.8)`, opacity: 0 },
    ], { duration: dur * entre(.8, 1.2), easing: 'cubic-bezier(.2,.7,.4,1)' }).finished.then(() => el.remove());
  }
}
const explosaoEm = (el, opts) => { const r = el.getBoundingClientRect(); explosao(r.left + r.width / 2, r.top + r.height / 2, opts); };

// Chuva de confete, corações ou pétalas caindo pela tela.
function chuva({ n = 50, itens = ['♥', '💗', '✦', '🎉', '💖'], dur = 3500, cores = ['#e0262b', '#ff4fa3', '#f2c94c', '#8cc4e6'] } = {}) {
  if (reduz) return;
  for (let i = 0; i < n; i++) {
    const el = document.createElement('span');
    el.className = 'particula';
    el.textContent = sorteia(itens);
    const x = entre(0, innerWidth);
    el.style.cssText = `left:${x}px;top:-30px;font-size:${entre(12, 26)}px;color:${sorteia(cores)}`;
    palco().append(el);
    el.animate([
      { transform: `translate(0,0) rotate(0)`, opacity: 1 },
      { transform: `translate(${entre(-80, 80)}px, ${innerHeight + 60}px) rotate(${entre(-360, 360)}deg)`, opacity: .9 },
    ], { duration: dur * entre(.6, 1.3), delay: entre(0, 900), easing: 'cubic-bezier(.3,.2,.6,1)', fill: 'backwards' }).finished.then(() => el.remove());
  }
}

// Corações subindo devagar de um elemento (notas musicais, carinho no cachorro…).
function sobe(el, itens = ['♪', '♫', '♥']) {
  if (reduz) return;
  const r = el.getBoundingClientRect(), p = document.createElement('span');
  p.className = 'particula';
  p.textContent = sorteia(itens);
  p.style.cssText = `left:${r.left + entre(.2, .8) * r.width}px;top:${r.top + r.height * .3}px;font-size:${entre(16, 26)}px;color:${sorteia(['#e0262b', '#ff4fa3', '#d4a017'])}`;
  palco().append(p);
  p.animate([
    { transform: 'translate(-50%,0) scale(.5)', opacity: 0 },
    { transform: `translate(calc(-50% + ${entre(-20, 20)}px), -40px) scale(1)`, opacity: 1, offset: .3 },
    { transform: `translate(calc(-50% + ${entre(-50, 50)}px), -120px) scale(.9)`, opacity: 0 },
  ], { duration: 1800, easing: 'ease-out' }).finished.then(() => p.remove());
}

// ---------------- céu: corações e brilhos flutuando o tempo todo ----------------
function montarCeu() {
  const ceu = $('#ceu');
  if (reduz) return;
  for (let i = 0; i < 16; i++) {
    const el = document.createElement('span');
    const estrela = i % 2;
    el.className = estrela ? 'brilho' : 'flutua';
    el.textContent = estrela ? '✦' : sorteia(['♥', '♡', '💗']);
    el.style.cssText = `left:${entre(2, 96)}%;top:${entre(4, 94)}%;font-size:${entre(9, estrela ? 16 : 20)}px;` +
      `animation-delay:${entre(-12, 0)}s;animation-duration:${entre(estrela ? 2 : 9, estrela ? 4 : 16)}s`;
    ceu.append(el);
  }
  // cada toque solta corações pequenos (menos em áreas de arrastar/raspar)
  addEventListener('pointerdown', e => {
    if (e.target.closest('.sem-brilho')) return;
    explosao(e.clientX, e.clientY, { n: 5, raio: 40, dur: 700, tam: [9, 15], itens: ['♥', '✦', '♡'] });
  }, { passive: true });
}

// ---------------- máquina do tempo (entre capítulos do volume 2) ----------------
function maquinaTempo(de, para) {
  const el = $('#tempo');
  if (!el || de === para || reduz) return;
  el.hidden = false;
  const num = $('.tempo-ano', el), t0 = performance.now(), dur = 1300;
  som.tocar('vuush');
  reanimar(el, 'gira');
  const passo = t => {
    const p = Math.min(1, (t - t0) / dur), v = Math.round(de + (para - de) * (1 - Math.pow(1 - p, 3)));
    if (num.textContent !== String(v)) { num.textContent = v; som.tocar('tic'); }
    if (p < 1) requestAnimationFrame(passo);
    else setTimeout(() => { el.hidden = true; }, 700);
  };
  num.textContent = de;
  requestAnimationFrame(passo);
}

// Segura o dedo no elemento enquanto arrasta (alguns navegadores recusam; aí segue sem).
const captura = (el, e) => { try { el.setPointerCapture(e.pointerId); } catch (_) {} };

// Reinicia uma animação CSS: tira a classe, força reflow, recoloca.
function reanimar(el, classe) { if (!el) return; el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe); }

// ---------------- fogos em canvas ----------------
// Devolve uma função que para os fogos. Só um show por vez.
let pararFogos = null;
function fogos({ intenso = 7000, intervalo = 1600 } = {}) {
  pararFogos?.();
  const cv = $('#fogos'), ctx = cv.getContext('2d'), dpr = devicePixelRatio || 1;
  const cores = ['#e0262b', '#f2c94c', '#ff4fa3', '#f6e7b0', '#ffffff', '#ff8cc6', '#8cc4e6'];
  const ajusta = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  ajusta(); addEventListener('resize', ajusta);
  cv.hidden = false;
  const parts = [];
  let vivo = true;
  const explode = () => {
    const x = innerWidth * entre(.12, .88), y = innerHeight * entre(.1, .45);
    const cor = sorteia(cores), n = 70 + Math.random() * 40, coracao = Math.random() < .35;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 2 * i / n;
      // fogos em formato de coração de vez em quando
      const v = coracao ? 0.22 : entre(1.5, 4.2);
      const vx = coracao ? v * 16 * Math.sin(a) ** 3 : Math.cos(a) * v;
      const vy = coracao ? -v * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) : Math.sin(a) * v;
      parts.push({ x, y, vx, vy, vida: 1, cor });
    }
    som.tocar('pop');
  };
  if (reduz) {
    for (let k = 0; k < 5; k++) explode();
    parts.forEach(p => { ctx.fillStyle = p.cor; ctx.fillRect(p.x + p.vx * 22, p.y + p.vy * 22, 2.5, 2.5); });
    return (pararFogos = () => { ctx.clearRect(0, 0, innerWidth, innerHeight); cv.hidden = true; });
  }
  const t0 = performance.now();
  let ultima = 0;
  const quadro = t => {
    if (!vivo) return;
    if (t - ultima > (t - t0 < intenso ? 420 : intervalo)) { explode(); ultima = t; }
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx; p.y += p.vy; p.vy += .045; p.vx *= .985; p.vy *= .985; p.vida -= .011;
      if (p.vida <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = p.vida; ctx.fillStyle = p.cor;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
  return (pararFogos = () => {
    vivo = false; pararFogos = null;
    removeEventListener('resize', ajusta);
    ctx.clearRect(0, 0, innerWidth, innerHeight); cv.hidden = true;
  });
}
