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
    sec.innerHTML = i ? cabecalho(i) : '';
    livro.append(sec);
    // um erro no conteudo.js quebra só o próprio capítulo, não o livro inteiro
    try {
      if (cap.html) sec.insertAdjacentHTML('beforeend', cap.html());
      cap.ligar && cap.ligar(sec);
    } catch (e) { console.error(`capítulo ${i}: confira o conteudo.js`, e); }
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
    if (document.body.classList.contains('final')) return;
    if (e.key === 'ArrowRight') irPara(atual + 1);
    if (e.key === 'ArrowLeft') irPara(atual - 1);
  });
  // swipe: só conta arrasto horizontal > 50px e maior que o vertical
  let x0 = null, y0 = 0;
  const livro = $('#livro');
  livro.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; });
  livro.addEventListener('pointercancel', () => { x0 = null; });
  livro.addEventListener('pointerup', e => {
    if (x0 === null || document.body.classList.contains('final')) return;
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
    const [t1, t2 = ''] = C.titulo.split(/:(.*)/);
    return `<div class="capa">
      <div class="capa-fotos">${C.capa.fotos.map((f, i) => `<div class="perolas cf${i}">${foto(f)}</div>`).join('')}</div>
      <h1 class="capa-titulo"><span class="t1">${esc(t1)}${t2 ? ':' : ''}</span><span class="t2">${esc(t2.trim())} <span class="r">♥</span></span></h1>
      <button class="capa-abrir">${esc(C.capa.convite)} ↓</button>
      <div class="capa-final" aria-live="polite">
        ${(() => { const [a, b = ''] = C.final.titulo2027.split('—'); return `<p class="n1">${esc(a.trim())}</p><p class="n2">${esc(b.trim())}</p>`; })()}
        <p class="feliz">${esc(C.final.feliz)}</p>
        <p class="mensagem">${esc(C.final.mensagem)}</p>
      </div>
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

// ---------------- 6. músicas ----------------
CAP[6] = {
  html: () => {
    const m = C.musicas;
    return `<div class="vinis">${m.faixas.map((f, i) => `
        <button class="vinil-item" data-i="${i}">
          <span class="vinil"><span class="vinil-capa">${foto(f.capa)}</span></span>
          <span class="vinil-titulo">${esc(f.titulo)}</span>
          <span class="vinil-artista">${esc(f.artista)}</span>
        </button>`).join('')}</div>
      <p class="dica">toque num disco ♪</p>
      <div class="player"></div>
      <a class="playlist" href="${esc(m.playlist)}" target="_blank" rel="noopener">♫ ouvir nossa playlist</a>`;
  },
  ligar: sec => {
    $$('.vinil-item', sec).forEach(b => b.onclick = () => {
      const f = C.musicas.faixas[b.dataset.i];
      $$('.vinil-item', sec).forEach(x => x.classList.toggle('tocando', x === b));
      $('.dica', sec).style.display = 'none';
      $('.player', sec).innerHTML = `<p class="player-frase">“${esc(f.frase)}”</p>
        <iframe src="https://open.spotify.com/embed/track/${encodeURIComponent(f.spotifyId)}?utm_source=generator&theme=0"
          height="80" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>`;
    });
  },
  // sair do capítulo para a música
  sair: sec => {
    $('.player', sec).innerHTML = '';
    $$('.vinil-item', sec).forEach(x => x.classList.remove('tocando'));
    $('.dica', sec).style.display = '';
  },
};

// ---------------- 7. meu coração ----------------
const CORES_FATIAS = ['#e8e6ee', '#ffd0e6', '#ff8cc6', '#ff4fa3'];
CAP[7] = {
  html: () => {
    const c = C.coracao, cx = 100, cy = 92, r = 220;
    const total = c.fatias.reduce((s, f) => s + f.peso, 0);
    let ang = 150;  // começa à esquerda, as fatias pequenas ficam do lado esquerdo
    const pt = a => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)];
    const fatias = c.fatias.map((f, i) => {
      const varre = 360 * f.peso / total, [x0, y0] = pt(ang), [x1, y1] = pt(ang + varre);
      const d = `M${cx} ${cy} L${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${varre > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z`;
      ang += varre;
      const cor = i === c.fatias.length - 1 ? '#ff4fa3' : CORES_FATIAS[i % 3];
      return `<path class="fatia" data-i="${i}" d="${d}" fill="${cor}"/>`;
    }).join('');
    return `<p class="coracao-sub">${esc(c.subtitulo)}</p>
      <svg class="coracao" viewBox="0 0 200 190" role="img" aria-label="coração">
        <clipPath id="clip-coracao"><path d="M100 182C40 132 2 98 2 56 2 22 30 2 56 2c20 0 36 11 44 27C108 13 124 2 144 2c26 0 54 20 54 54 0 42-38 76-98 126z"/></clipPath>
        <g clip-path="url(#clip-coracao)">${fatias}</g>
      </svg>
      <ul class="legenda">${c.fatias.map((f, i) => `
        <li data-i="${i}"><span class="bolinha" style="background:${i === c.fatias.length - 1 ? '#ff4fa3' : CORES_FATIAS[i % 3]}"></span>
          <span class="leg-falso">${esc(f.falso)}</span> <span class="leg-real">${esc(f.real)}</span></li>`).join('')}</ul>
      <p class="dica">${esc(c.dica)}</p>`;
  },
  ligar: sec => {
    const revela = i => {
      $(`.legenda li[data-i="${i}"]`, sec).classList.add('revelado');
      reanimar($(`.fatia[data-i="${i}"]`, sec), 'pulo');
    };
    $$('.fatia, .legenda li', sec).forEach(el => el.addEventListener('click', () => revela(el.dataset.i)));
  },
};

// ---------------- 8. A–Z ----------------
CAP[8] = {
  html: () => `<p class="az-conta"><span>0</span>/${C.az.length}</p>
    <div class="az">${C.az.map(([l, m]) => `<button class="az-item"><b>${esc(l)}</b><span class="az-motivo">${esc(m)}</span></button>`).join('')}</div>`,
  ligar: sec => {
    const conta = $('.az-conta span', sec);
    $$('.az-item', sec).forEach(b => b.onclick = () => {
      b.classList.add('revelado');
      conta.textContent = $$('.az-item.revelado', sec).length;
    });
  },
};

// ---------------- 9. jogo da velha ----------------
CAP[9] = {
  html: () => {
    const v = C.velha;
    return `<div class="velha">
      <p class="velha-topo">${esc(v.topo)}</p>
      <div class="velha-grade">${Array.from({ length: 9 }, (_, i) => `<button class="casa" data-i="${i}" aria-label="casa ${i + 1}"></button>`).join('')}</div>
      <p class="velha-base">${esc(v.base)}</p>
      <p class="dica velha-msg">${esc(v.dica)}</p>
      <button class="velha-denovo">${esc(v.denovo)}</button>
    </div>`;
  },
  ligar: sec => {
    const box = $('.velha', sec), casas = $$('.casa', sec), msg = $('.velha-msg', sec);
    let t, travado;
    const desenha = () => casas.forEach((c, i) => {
      c.textContent = t[i] === '✕' ? '✕' : '';
      c.classList.toggle('coracao-casa', t[i] === '♥');
    });
    const novo = () => { t = Array(9).fill(''); travado = false; box.classList.remove('ganhou'); msg.textContent = C.velha.dica; desenha(); };
    const fim = v => {
      if (v === '♥') { travado = true; box.classList.add('ganhou'); return true; }
      if (v === 'empate') { travado = true; msg.textContent = C.velha.empate; setTimeout(novo, 1600); return true; }
      return false;
    };
    casas.forEach((c, i) => c.onclick = () => {
      if (travado || t[i]) return;
      t[i] = '♥'; desenha();
      if (fim(vencedor(t))) return;
      travado = true;
      setTimeout(() => {
        const j = jogadaBurra(t);
        if (j >= 0) t[j] = '✕';
        desenha(); travado = false;
        fim(vencedor(t));
      }, reduz ? 100 : 500);
    });
    $('.velha-denovo', sec).onclick = novo;
    novo();
  },
};

// ---------------- 10. quebra-cabeça ----------------
CAP[10] = {
  html: () => `<div class="quebra">
      <div class="pecas"></div>
      <p class="dica">${esc(C.quebra.dica)}</p>
      <p class="quebra-frase">${esc(C.quebra.frase)}</p>
    </div>`,
  ligar: sec => {
    const box = $('.quebra', sec), grade = $('.pecas', sec);
    let ordem = embaralhar(9), sel = null;
    const desenha = () => {
      grade.innerHTML = ordem.map((p, pos) =>
        `<button class="peca${sel === pos ? ' sel' : ''}" data-pos="${pos}" aria-label="peça"
           style="background-image:url('${esc(C.quebra.foto)}');background-position:${(p % 3) * 50}% ${Math.floor(p / 3) * 50}%"></button>`).join('');
    };
    grade.addEventListener('click', e => {
      const b = e.target.closest('.peca');
      if (!b || box.classList.contains('feito')) return;
      const pos = +b.dataset.pos;
      if (sel === null) sel = pos;
      else {
        if (sel !== pos) [ordem[sel], ordem[pos]] = [ordem[pos], ordem[sel]];
        sel = null;
      }
      desenha();
      if (completo(ordem)) box.classList.add('feito');
    });
    desenha();
  },
};

// ---------------- 11. outro universo ----------------
CAP[11] = {
  html: () => `<div class="universo">${C.universo.map((u, i) =>
    `<figure class="colado c${i % 4}"><div class="moldura">${foto(u.img, u.legenda)}</div><figcaption>${esc(u.legenda)}</figcaption></figure>`).join('')}</div>`,
};

// ---------------- 12. a carta ----------------
CAP[12] = {
  html: () => {
    const c = C.carta;
    return `<div class="carta">
      <button class="envelope coracoes branco" aria-label="abrir a carta"><span class="aba"></span><span class="selo">♥</span></button>
      <p class="dica">${esc(c.dica)}</p>
      <div class="papel-carta">
        ${c.paragrafos.map(p => `<p class="linha">${esc(p)}</p>`).join('')}
        <p class="linha assinatura">${esc(c.assinatura)}</p>
      </div>
    </div>`;
  },
  ligar: sec => {
    $('.envelope', sec).onclick = () => {
      const box = $('.carta', sec);
      if (box.classList.contains('aberta')) return;
      box.classList.add('aberta');
      let t = 900;
      sequencia(sec, $$('.linha', sec).map(l => {
        const passo = [t, () => l.classList.add('escrita')];
        t += Math.min(2600, 500 + l.textContent.length * 18);
        return passo;
      }));
    };
  },
};

// ---------------- 13. plot twist ----------------
CAP[13] = {
  html: () => `<div class="twist">
      <p class="pergunta">${esc(C.final.pergunta)}</p>
      <button class="twist-botao">${esc(C.final.botao)} →</button>
    </div>`,
  ligar: sec => { $('.twist-botao', sec).onclick = viradaFinal; },
};

async function viradaFinal() {
  if (document.body.classList.contains('final')) return;
  document.body.classList.add('final');            // esconde setas e indicador
  if (reduz) await irPara(0);
  else for (let i = atual - 1; i >= 0; i--) await irPara(i, { rapido: true });  // rebobina o livro
  const capa = $('.capa', paginas[0]);
  await espera(reduz ? 0 : 400);
  capa.classList.add('virada');                    // risca o título, derruba as fotos
  await espera(reduz ? 0 : 2600);
  fogos();
  await espera(8000);
  document.body.classList.remove('final');         // devolve as setas para reler
}

// Fogos em canvas: ~8s intensos, depois uma explosão a cada 2s.
function fogos() {
  const cv = $('#fogos'), ctx = cv.getContext('2d'), dpr = devicePixelRatio || 1;
  const cores = ['#e0262b', '#f2c94c', '#ff4fa3', '#f6e7b0', '#ffffff', '#ff8cc6'];
  const ajusta = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  ajusta(); addEventListener('resize', ajusta);
  cv.hidden = false;
  const parts = [];
  const explode = () => {
    const x = innerWidth * (.15 + Math.random() * .7), y = innerHeight * (.12 + Math.random() * .4);
    const cor = cores[Math.floor(Math.random() * cores.length)], n = 60 + Math.random() * 40;
    for (let i = 0; i < n; i++) {
      const a = Math.PI * 2 * i / n, v = 1.5 + Math.random() * 3.2;
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 1, cor });
    }
  };
  if (reduz) {  // sem movimento: desenha algumas explosões paradas
    for (let k = 0; k < 5; k++) explode();
    parts.forEach(p => { ctx.fillStyle = p.cor; ctx.fillRect(p.x + p.vx * 22, p.y + p.vy * 22, 2.5, 2.5); });
    return;
  }
  const t0 = performance.now();
  let ultima = 0;
  const quadro = t => {
    const decorrido = t - t0;
    if (t - ultima > (decorrido < 8000 ? 380 : 2000)) { explode(); ultima = t; }
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,.22)';
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.x += p.vx; p.y += p.vy; p.vy += .045; p.vx *= .985; p.vy *= .985; p.vida -= .012;
      if (p.vida <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = p.vida; ctx.fillStyle = p.cor;
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(quadro);
  };
  requestAnimationFrame(quadro);
}

// ---------------- início ----------------
montar();
ligarNavegacao();
