// Volume 2: a história que ainda vamos escrever (páginas 14+, depois do plot twist).
const F = C.futuro;

// ---------------- desenhos ----------------
// Uma pessoinha com os pés em (x, y), ~100 de altura.
function pessoa({ x = 0, y = 0, escala = 1, cabelo = '#3a2418', pele = '#f1c6a6', roupa = '#2b2b3a', vestido = false,
  veu = false, longo = false, oculos = false, laco = false, gravata = true, cls = '' } = {}) {
  // cabelo comprido fica atrás da cabeça; na frente só a franja
  const atras = longo ? `<path d="M-17 -84 Q-19 -101 0 -99 Q19 -101 17 -84 L19 -54 Q0 -48 -19 -54Z" fill="${cabelo}"/>` : '';
  const cab = longo
    ? `<path d="M-14 -84 Q-14 -98 0 -97 Q14 -98 14 -84 Q8 -91 0 -90 Q-8 -91 -14 -84Z" fill="${cabelo}"/>`
    : `<path d="M-15 -80 Q-16 -99 0 -98 Q16 -99 15 -80 Q8 -90 0 -89 Q-8 -90 -15 -80Z" fill="${cabelo}"/>`;
  const corpo = vestido
    ? `<path d="M-10 -66 L10 -66 L28 0 L-28 0Z" fill="${roupa}" stroke="#e6d9c7" stroke-width="1.2"/>`
    : `<path d="M-13 -66 h26 l2 38 h-30z" fill="${roupa}"/>
       <path d="M-9 -28 l-1 28 M9 -28 l1 28" stroke="${roupa}" stroke-width="7" stroke-linecap="round"/>
       ${gravata ? `<path d="M-5 -66 L0 -56 L5 -66Z" fill="#fff"/><path d="M-4 -60 L0 -57 L4 -60 L0 -63Z" fill="#e0262b"/>` : ''}`;
  return `<g class="pessoa ${cls}" transform="translate(${x},${y}) scale(${escala})">
    ${veu ? `<path d="M-12 -94 Q-30 -60 -26 -20 L-6 -60Z" fill="rgba(255,255,255,.75)"/>` : ''}
    ${atras}
    ${corpo}
    <path class="braco braco-e" d="M-12 -62 L-20 -36" stroke="${pele}" stroke-width="5" stroke-linecap="round"/>
    <path class="braco braco-d" d="M12 -62 L20 -36" stroke="${pele}" stroke-width="5" stroke-linecap="round"/>
    <rect x="-4" y="-70" width="8" height="6" fill="${pele}"/>
    <circle cx="0" cy="-82" r="14" fill="${pele}"/>
    ${cab}
    <circle cx="-5" cy="-82" r="1.6" fill="#3a2a2a"/><circle cx="5" cy="-82" r="1.6" fill="#3a2a2a"/>
    <path d="M-4 -76 Q0 -73 4 -76" stroke="#3a2a2a" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <circle cx="-9" cy="-77" r="2.3" fill="#ff9db5" opacity=".7"/><circle cx="9" cy="-77" r="2.3" fill="#ff9db5" opacity=".7"/>
    ${oculos ? `<g fill="none" stroke="#3a2a2a" stroke-width="1.1"><circle cx="-5" cy="-82" r="4"/><circle cx="5" cy="-82" r="4"/><path d="M-1 -82h2"/></g>` : ''}
    ${laco ? `<path d="M6 -96 l8 -5 v10z M6 -96 l-2 -8 l8 3z" fill="#ff4fa3"/>` : ''}
    ${veu ? `<path d="M-10 -96 Q0 -102 10 -96" stroke="#fff" stroke-width="3" fill="none"/>` : ''}
  </g>`;
}

// O shih-tzu: cabeça peluda, orelhas compridas, lacinho no topete.
const CACHORRO = `<svg class="cachorro-svg" viewBox="0 0 200 200" aria-hidden="true">
  <path class="rabo" d="M156 140 C186 128 190 98 172 92 C186 108 170 122 152 128Z" fill="#fff4e3" stroke="#c9a27e" stroke-width="2"/>
  <ellipse cx="100" cy="152" rx="60" ry="36" fill="#fff4e3" stroke="#c9a27e" stroke-width="2"/>
  <ellipse cx="68" cy="182" rx="12" ry="9" fill="#fff4e3" stroke="#c9a27e" stroke-width="2"/><ellipse cx="132" cy="182" rx="12" ry="9" fill="#fff4e3" stroke="#c9a27e" stroke-width="2"/>
  <ellipse cx="50" cy="102" rx="18" ry="38" fill="#b07a4f" transform="rotate(10 50 102)"/>
  <ellipse cx="150" cy="102" rx="18" ry="38" fill="#b07a4f" transform="rotate(-10 150 102)"/>
  <circle cx="100" cy="90" r="50" fill="#fff4e3" stroke="#c9a27e" stroke-width="2"/>
  <path d="M62 70 Q80 52 100 60 Q120 52 138 70 Q120 66 100 74 Q80 66 62 70Z" fill="#b07a4f"/>
  <g class="olhos-abertos"><circle cx="82" cy="88" r="7" fill="#2a1a14"/><circle cx="118" cy="88" r="7" fill="#2a1a14"/>
    <circle cx="84.5" cy="85.5" r="2.2" fill="#fff"/><circle cx="120.5" cy="85.5" r="2.2" fill="#fff"/></g>
  <g class="olhos-felizes" stroke="#2a1a14" stroke-width="3" fill="none" stroke-linecap="round"><path d="M75 90 Q82 82 89 90"/><path d="M111 90 Q118 82 125 90"/></g>
  <ellipse cx="100" cy="104" rx="7" ry="5" fill="#2a1a14"/>
  <path d="M90 112 Q95 118 100 112 Q105 118 110 112" stroke="#2a1a14" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  <path class="lingua" d="M96 115 Q100 126 104 115Z" fill="#ff8fa8"/>
  <circle cx="72" cy="106" r="6" fill="#ff9db5" opacity=".55"/><circle cx="128" cy="106" r="6" fill="#ff9db5" opacity=".55"/>
  <path d="M100 42 q-6 -12 0 -16 q6 4 0 16" fill="#fff4e3" stroke="#c9a27e" stroke-width="2"/>
  <path d="M100 40 L84 30 L86 48Z M100 40 L116 30 L114 48Z" fill="#e0262b"/><circle cx="100" cy="40" r="5" fill="#ff4fa3"/>
  <rect class="coleira" x="70" y="134" width="60" height="8" rx="4" fill="#e0262b"/>
  <circle cx="100" cy="148" r="8" fill="#f2c94c" stroke="#d4a017" stroke-width="1.5"/>
</svg>`;

// Bebê enroladinho na manta.
const bebe = (cor, laco) => `<svg class="bebe-svg" viewBox="0 0 100 110" aria-hidden="true">
  <path d="M20 60 Q18 104 50 106 Q82 104 80 60 Q50 46 20 60Z" fill="${cor}" stroke="rgba(0,0,0,.15)" stroke-width="1.5"/>
  <path d="M26 66 Q50 80 74 66" stroke="rgba(255,255,255,.7)" stroke-width="3" fill="none"/>
  <circle cx="50" cy="42" r="24" fill="#f6d2b8"/>
  <path d="M38 24 Q50 14 60 22" stroke="#7a5236" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M40 44 q4 -3 8 0 M52 44 q4 -3 8 0" stroke="#3a2a2a" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M45 52 Q50 56 55 52" stroke="#3a2a2a" stroke-width="1.8" fill="none" stroke-linecap="round"/>
  <circle cx="36" cy="50" r="4" fill="#ff9db5" opacity=".6"/><circle cx="64" cy="50" r="4" fill="#ff9db5" opacity=".6"/>
  ${laco ? `<path d="M58 20 l12 -8 v16z M58 20 l-4 -12 l12 4z" fill="#ff4fa3"/><circle cx="59" cy="20" r="3" fill="#e0262b"/>` : ''}
</svg>`;

// ---------------- 1. 2027: cada vez menos km ----------------
CAP[14] = {
  ano: F.km.ano, titulo: F.km.titulo, trava: true,
  html: () => `<div class="km2">
      <div class="km2-cidades">
        <span class="cid c1"><i>🏙️</i><b>${esc(F.km.cidades[0])}</b></span>
        <svg class="km2-arco" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M10 50 Q100 -20 190 50"/></svg>
        <span class="cid c2"><i>🏡</i><b>${esc(F.km.cidades[1])}</b></span>
      </div>
      <ul class="km2-viagens"></ul>
      <button class="km2-botao">🎟️ ${esc(F.km.botao)}</button>
      <p class="km2-fim">${esc(F.km.fim)}</p>
    </div>`,
  ligar: sec => {
    const lista = $('.km2-viagens', sec), botao = $('.km2-botao', sec), c1 = $('.c1 i', sec), c2 = $('.c2 i', sec);
    let n = 0, voando = false;
    botao.onclick = async () => {
      if (voando || n >= F.km.viagens.length) return;
      voando = true;
      const ida = n % 2 === 0, [de, para] = ida ? [c1, c2] : [c2, c1];
      const r1 = de.getBoundingClientRect(), r2 = para.getBoundingClientRect();
      const a = [r1.left + r1.width / 2, r1.top + r1.height / 2], b = [r2.left + r2.width / 2, r2.top + r2.height / 2];
      som.tocar('vuush');
      await voar(`<div class="aviao-pequeno${ida ? '' : ' volta'}">${AVIAO}</div>`, a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 110], b, { dur: 1300 });
      explosaoEm(para, { n: 8, raio: 50 });
      som.tocar('pop');
      lista.insertAdjacentHTML('beforeend', `<li class="ticket" style="--r:${n % 2 ? 2 : -2}deg"><span>✈ ${esc(F.km.viagens[n])}</span><small>${ida ? 'SP → SC' : 'SC → SP'}</small></li>`);
      n++;
      voando = false;
      if (n === F.km.viagens.length) {
        botao.hidden = true;
        await espera(500);
        $('.km2', sec).classList.add('juntos');
        som.tocar('acerto');
        await espera(900);
        explosaoEm($('.c2', sec), { n: 24, raio: 140 });
        liberar(sec);
      }
    };
  },
};

// ---------------- 2. nosso apê em Timbó: montar a casa ----------------
const MOVEIS = [
  ['🛋️', 'sofa'], ['🪴', 'planta'], ['🖼️', 'quadro'], ['💡', 'luz'], ['📺', 'tv'], ['🧸', 'urso'], ['🐾', 'tapete'],
];
CAP[15] = {
  ano: F.ape.ano, titulo: F.ape.titulo, trava: true,
  html: () => `<div class="ape">
      <div class="sala">
        <div class="parede"><span class="janela-sala"><i></i></span><span class="placa-ape">apto 💕</span></div>
        <div class="chao"></div>
        ${MOVEIS.map(([e, k]) => `<span class="vaga vaga-${k}" data-k="${k}">${e}</span>`).join('')}
        <span class="ape-cora">${CORACAO('#ff4fa3')}</span>
      </div>
      <p class="dica">${esc(F.ape.dica)}</p>
      <div class="moveis">${MOVEIS.map(([e, k]) => `<button class="movel" data-k="${k}">${e}</button>`).join('')}</div>
      <p class="ape-fim">${esc(F.ape.fim)}</p>
    </div>`,
  ligar: sec => {
    $$('.movel', sec).forEach(b => b.onclick = async () => {
      if (b.classList.contains('usado')) return;
      b.classList.add('usado');
      const vaga = $(`.vaga[data-k="${b.dataset.k}"]`, sec);
      const r1 = b.getBoundingClientRect(), r2 = vaga.getBoundingClientRect();
      som.tocar('vuush');
      await voar(`<span class="movel-voando">${b.textContent}</span>`, [r1.left + r1.width / 2, r1.top + r1.height / 2],
        [(r1.left + r2.left) / 2 + 40, Math.min(r1.top, r2.top) - 60], [r2.left + r2.width / 2, r2.top + r2.height / 2], { dur: 800, gira: false });
      vaga.classList.add('posto');
      som.tocar('pop');
      if ($$('.movel:not(.usado)', sec).length === 0) {
        await espera(500);
        $('.ape', sec).classList.add('pronta');
        som.tocar('acerto');
        explosaoEm($('.sala', sec), { n: 24, raio: 160 });
        liberar(sec);
      }
    });
  },
};

// ---------------- 3. o pedido: o "não" foge ----------------
CAP[16] = {
  ano: F.pedido.ano, titulo: F.pedido.titulo, trava: true,
  html: () => `<div class="pedido">
      <button class="caixinha" aria-label="abrir a caixinha">
        <span class="cx-tampa"></span><span class="cx-base"></span><span class="anel">💍</span><span class="cx-brilho"></span>
      </button>
      <p class="dica">${esc(F.pedido.dica)}</p>
      <p class="pedido-pergunta">${esc(F.pedido.pergunta)}</p>
      <div class="pedido-botoes sem-arraste">
        <button class="sim">${esc(F.pedido.sim)}</button><button class="nao">${esc(F.pedido.nao)}</button>
      </div>
      <p class="pedido-fuga"></p>
      <p class="disse-sim">${esc(F.pedido.disseSim)}</p>
    </div>`,
  ligar: sec => {
    const box = $('.pedido', sec), nao = $('.nao', sec), sim = $('.sim', sec), fuga = $('.pedido-fuga', sec), area = $('.pedido-botoes', sec);
    let fugas = 0;
    $('.caixinha', sec).onclick = () => {
      if (box.classList.contains('aberta')) return;
      box.classList.add('aberta');
      som.tocar('plim');
      setTimeout(() => explosaoEm($('.anel', sec), { n: 16, raio: 100, itens: ['✨', '✦', '💎'] }), 600);
    };
    const foge = e => {
      e.preventDefault();
      const w = area.clientWidth - nao.offsetWidth, h = area.clientHeight - nao.offsetHeight;
      nao.style.left = entre(0, w) + 'px';
      nao.style.top = entre(0, h) + 'px';
      fuga.textContent = F.pedido.fugas[fugas % F.pedido.fugas.length];
      reanimar(fuga, 'aparece');
      sim.style.transform = `scale(${Math.min(1.8, 1 + ++fugas * .12)})`;
      som.tocar('tic');
    };
    nao.addEventListener('pointerdown', foge);
    nao.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') foge(e); });
    nao.addEventListener('click', foge);
    sim.onclick = () => {
      if (box.classList.contains('sim-dito')) return;
      box.classList.add('sim-dito');
      som.tocar('acerto');
      explosaoEm(sim, { n: 30, raio: 200 });
      chuva({ n: 70, itens: ['♥', '💍', '🎉', '💖', '✨'] });
      setTimeout(() => liberar(sec), 1500);
    };
  },
};

// ---------------- 4. o casamento: sino, igreja e o beijo no altar ----------------
CAP[17] = {
  ano: F.casamento.ano, titulo: F.casamento.titulo, trava: true,
  html: () => `<div class="casamento">
      <svg class="igreja" viewBox="0 0 300 260" aria-label="igreja">
        <g class="fora">
          <rect x="0" y="230" width="300" height="30" fill="#5b8c5a"/>
          <path d="M60 230 V120 L150 62 L240 120 V230Z" fill="#fffaf0" stroke="#c9a27e" stroke-width="2"/>
          <rect x="128" y="14" width="44" height="66" fill="#fffaf0" stroke="#c9a27e" stroke-width="2"/>
          <path d="M122 16 L150 -6 L178 16Z" fill="#e0262b" transform="translate(0 4)"/>
          <path d="M150 -14 v-14 M144 -22 h12" stroke="#d4a017" stroke-width="3" transform="translate(0 10)"/>
          <g class="sino"><text x="150" y="58" font-size="26" text-anchor="middle">🔔</text></g>
          <circle cx="150" cy="128" r="16" fill="#ffd0e6" stroke="#c9a27e" stroke-width="2"/>
          <text x="150" y="134" font-size="16" text-anchor="middle" fill="#e0262b">♥</text>
          <rect x="122" y="166" width="56" height="64" rx="28" ry="28" fill="#3a2418"/>
          <rect class="porta porta-e" x="122" y="166" width="28" height="64" fill="#8b5a3c" stroke="#5c3a24"/>
          <rect class="porta porta-d" x="150" y="166" width="28" height="64" fill="#8b5a3c" stroke="#5c3a24"/>
          <text x="40" y="226" font-size="22">🌳</text><text x="240" y="226" font-size="22">🌳</text>
          <text x="96" y="228" font-size="14">🌷</text><text x="192" y="228" font-size="14">🌷</text>
        </g>
        <g class="dentro">
          <rect width="300" height="260" fill="#fff4e8"/>
          <path d="M0 160 H300 V260 H0Z" fill="#f3e2cc"/>
          <path d="M120 160 L180 160 L230 260 L70 260Z" fill="#e0262b" opacity=".85"/>
          <path d="M100 160 V70 Q150 20 200 70 V160" fill="none" stroke="#d4a017" stroke-width="5"/>
          <text x="106" y="84" font-size="16">🌸</text><text x="178" y="84" font-size="16">🌸</text><text x="142" y="46" font-size="18">💐</text>
          <rect x="126" y="140" width="48" height="20" fill="#fffaf0" stroke="#c9a27e"/>
          <text x="20" y="200" font-size="20">🕯️</text><text x="262" y="200" font-size="20">🕯️</text>
          ${[0, 1, 2].map(k => `<rect x="${10 + k * 4}" y="${185 + k * 24}" width="${50 - k * 4}" height="10" rx="3" fill="#a87652"/><rect x="${240 - k * 4 + k * 4}" y="${185 + k * 24}" width="${50 - k * 4}" height="10" rx="3" fill="#a87652"/>`).join('')}
          <g class="casal">
            <g class="noivo-g">${pessoa({ x: 127, y: 250, escala: 1.05, cls: 'noivo' })}</g>
            <g class="noiva-g">${pessoa({ x: 175, y: 250, escala: 1.05, roupa: '#ffffff', vestido: true, veu: true, longo: true, cabelo: '#6b3e26', cls: 'noiva' })}</g>
            <text class="cora-beijo" x="151" y="132" font-size="34" text-anchor="middle">💖</text>
          </g>
        </g>
      </svg>
      <p class="dica">${esc(F.casamento.dica)}</p>
      <button class="beijar">${esc(F.casamento.beijo)}</button>
      <div class="save-date"><small>${esc(F.casamento.convite)}</small><b>${esc(F.casamento.nomes)}</b><span>${esc(F.casamento.data)}</span></div>
    </div>`,
  ligar: sec => {
    const box = $('.casamento', sec);
    $('.sino', sec).closest('svg').addEventListener('click', async () => {
      if (box.classList.contains('tocou')) return;
      box.classList.add('tocou');
      som.tocar('sino');
      await espera(1600);
      box.classList.add('portas');
      await espera(900);
      box.classList.add('dentro-ok');       // entra na igreja e o casal caminha até o altar
      await espera(2600);
      box.classList.add('no-altar');
    });
    $('.beijar', sec).onclick = async () => {
      if (box.classList.contains('beijou')) return;
      box.classList.add('beijou');
      som.tocar('beijo');
      await espera(700);
      som.tocar('sino');
      chuva({ n: 70, itens: ['🌸', '💮', '♥', '🤍'], cores: ['#ff9db5', '#fff', '#ff4fa3'] });
      explosaoEm($('.cora-beijo', sec), { n: 20, raio: 140 });
      await espera(1500);
      liberar(sec);
    };
  },
};

// ---------------- 5. lua de mel na Grécia: carimbo + cartão-postal ----------------
const SANTORINI = `<svg class="santorini" viewBox="0 0 300 190" aria-hidden="true">
  <defs><linearGradient id="ceu-gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9eb5"/><stop offset=".6" stop-color="#ffcf9e"/><stop offset="1" stop-color="#ffe9b8"/></linearGradient></defs>
  <rect width="300" height="190" fill="url(#ceu-gr)"/>
  <circle cx="226" cy="112" r="26" fill="#fff2a8" opacity=".95"/>
  <rect y="118" width="300" height="72" fill="#2f7fc1"/>
  <path d="M190 128 h70 M200 140 h50 M210 152 h30" stroke="#ffe9b8" stroke-width="2" opacity=".7"/>
  <path d="M0 190 L0 84 Q50 74 110 96 Q150 112 168 190Z" fill="#c9a27e"/>
  ${[[8, 70, 30, 24], [42, 62, 28, 30], [74, 76, 26, 22], [20, 100, 34, 22], [60, 104, 30, 22], [100, 100, 24, 24], [30, 126, 30, 22], [80, 128, 34, 22], [120, 130, 22, 22]]
    .map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" stroke="#e6d9c7"/><rect x="${x + w / 2 - 3}" y="${y + h - 10}" width="6" height="10" fill="#1f5fb0"/>`).join('')}
  <path d="M46 62 a12 12 0 0 1 24 0Z" fill="#1f5fb0"/><path d="M58 50 v-6 M55 47 h6" stroke="#fff" stroke-width="1.5"/>
  <path d="M100 100 a10 10 0 0 1 20 0Z" fill="#1f5fb0"/>
  <path d="M12 70 a10 10 0 0 1 20 0Z" fill="#1f5fb0"/>
  <text x="290" y="180" text-anchor="end" font-family="Gochi Hand" font-size="18" fill="#fff">Santorini</text>
  <text x="250" y="40" font-size="14">🕊️</text>
</svg>`;
CAP[18] = {
  ano: F.luaDeMel.ano, titulo: F.luaDeMel.titulo, trava: true,
  html: () => `<div class="lua">
      <div class="passaporte sem-arraste" role="button" aria-label="carimbar">
        <span class="pass-capa">PASSAPORTE<small>🌍</small></span>
        <span class="pass-pagina"><span class="carimbo-gr">✈ ${esc(F.luaDeMel.destino)}<small>${F.luaDeMel.ano}</small></span></span>
      </div>
      <p class="dica">${esc(F.luaDeMel.dica)}</p>
      <div class="postal sem-arraste" role="button" aria-label="virar o cartão-postal">
        <div class="postal-frente">${SANTORINI}</div>
        <div class="postal-verso">
          <div class="postal-texto">${F.luaDeMel.postal.map(l => `<p>${esc(l)}</p>`).join('')}<p class="postal-ass">${esc(F.luaDeMel.assinatura)}</p></div>
          <div class="postal-lado"><span class="selo-postal">🏛️</span><span class="postal-carimbo">GRÉCIA</span><i></i><i></i><i></i></div>
        </div>
      </div>
      <p class="dica dica2">${esc(F.luaDeMel.dica2)}</p>
    </div>`,
  ligar: sec => {
    const box = $('.lua', sec);
    $('.passaporte', sec).onclick = () => {
      if (box.classList.contains('carimbado')) return;
      box.classList.add('carimbado');
      setTimeout(() => { som.tocar('erro'); reanimar($('.passaporte', sec), 'treme'); explosaoEm($('.carimbo-gr', sec), { n: 10, raio: 70, itens: ['✦', '✈️', '🏛️'] }); }, 350);
    };
    $('.postal', sec).onclick = () => {
      if (!box.classList.contains('carimbado')) return reanimar($('.dica', sec), 'chacoalha');
      reanimar($('.postal', sec), 'vira');
      setTimeout(() => box.classList.toggle('virado'), reduz ? 0 : 300);
      som.tocar('folha');
      if (box.classList.contains('virado')) setTimeout(() => liberar(sec), 1200);
    };
  },
  entrar: () => setTimeout(() => aviaoPassa({ faixa: 'rumo à Grécia 🏛️', y: .18 }), 900),
};

// ---------------- 6. nosso shih-tzu: carinho e nome ----------------
CAP[19] = {
  ano: F.pet.ano, titulo: F.pet.titulo, trava: true,
  html: () => `<div class="pet">
      <div class="cachorro sem-arraste sem-brilho">${CACHORRO}<span class="balao">au au! ♥</span></div>
      <div class="medidor"><i></i><span>❤️</span></div>
      <p class="dica">${esc(F.pet.dica)}</p>
      <form class="pet-nome" autocomplete="off">
        <label>${esc(F.pet.pergunta)}</label>
        <div><input maxlength="16" placeholder="${esc(F.pet.padrao)}"><button>✓</button></div>
      </form>
      <p class="pet-plaquinha"></p>
    </div>`,
  ligar: sec => {
    const box = $('.pet', sec), dog = $('.cachorro', sec), barra = $('.medidor i', sec);
    let carinho = 0, ultimo = null;
    dog.addEventListener('pointerdown', e => { ultimo = [e.clientX, e.clientY]; captura(dog, e); });
    dog.addEventListener('pointermove', e => {
      if (!ultimo || box.classList.contains('feliz')) return;
      carinho += Math.hypot(e.clientX - ultimo[0], e.clientY - ultimo[1]);
      ultimo = [e.clientX, e.clientY];
      dog.style.setProperty('--abana', Math.max(.12, .5 - carinho / 3000) + 's');
      barra.style.width = Math.min(100, carinho / 18) + '%';
      if (Math.random() < .15) sobe(dog, ['♥', '💗', '✨']);
      if (carinho > 1800) {
        box.classList.add('feliz');
        som.tocar('au');
        explosaoEm(dog, { n: 18, raio: 130 });
      }
    });
    ['pointerup', 'pointercancel'].forEach(t => dog.addEventListener(t, () => { ultimo = null; }));
    dog.addEventListener('click', () => { if (!box.classList.contains('feliz')) reanimar(dog, 'pula'); });
    $('.pet-nome', sec).onsubmit = e => {
      e.preventDefault();
      const nome = $('input', sec).value.trim() || F.pet.padrao;
      estado.cachorro = nome;
      $('.pet-plaquinha', sec).textContent = `🦴 ${nome} 🦴`;
      box.classList.add('nomeado');
      $('input', sec).blur();
      som.tocar('acerto');
      explosaoEm($('.pet-plaquinha', sec), { n: 16 });
      liberar(sec);
    };
  },
  entrar: sec => reanimar($('.cachorro', sec), 'chega'),
};

// ---------------- 7. nossos filhos: escolha os nomes (menos os proibidos) ----------------
CAP[20] = {
  ano: F.filhos.ano, titulo: F.filhos.titulo, trava: true,
  html: () => {
    const card = (k, rot, cor, laco) => `<form class="bebe ${k}" data-k="${k}" autocomplete="off">
      ${bebe(cor, laco)}<span class="carimbo-proibido"></span>
      <p class="bebe-rot">${esc(rot)}</p>
      <div class="bebe-campo"><input maxlength="14" placeholder="nome…"><button>✓</button></div>
      <p class="bebe-nome"></p>
    </form>`;
    return `<p class="regra">${esc(F.filhos.regra)}</p>
      <div class="bebes">${card('menino', F.filhos.menino, '#a9d3f0', false)}${card('menina', F.filhos.menina, '#ffc6dd', true)}</div>
      <div class="retrato">
        <p class="retrato-titulo">${esc(F.filhos.familia)}</p>
        <div class="moldura-retrato">
          <svg viewBox="0 0 300 150" aria-hidden="true">
            <rect width="300" height="150" fill="#fff4e8"/>
            <text x="150" y="30" font-size="16" text-anchor="middle">🏠 ✦ ♥ ✦ 🏠</text>
            ${pessoa({ x: 50, y: 140, escala: .95 })}
            ${pessoa({ x: 100, y: 140, escala: .92, roupa: '#ff4fa3', vestido: true, longo: true, cabelo: '#6b3e26' })}
            ${pessoa({ x: 150, y: 140, escala: .6, roupa: '#5aa3d8', gravata: false })}
            ${pessoa({ x: 196, y: 140, escala: .58, roupa: '#ffb0d0', vestido: true, longo: true, laco: true, cabelo: '#6b3e26' })}
            <svg x="222" y="92" width="56" height="56" viewBox="0 0 200 200">${CACHORRO.replace(/<\/?svg[^>]*>/g, '')}</svg>
          </svg>
        </div>
        <div class="retrato-nomes"><span>Léo</span><span>Bruna</span><span class="n-menino">?</span><span class="n-menina">?</span><span class="n-dog">?</span></div>
      </div>`;
  },
  ligar: sec => {
    const nomes = {};
    $$('.bebe', sec).forEach(f => f.onsubmit = e => {
      e.preventDefault();
      const input = $('input', f), nome = input.value.trim(), carimbo = $('.carimbo-proibido', f);
      if (!nome) return reanimar(f, 'treme');
      if (nomeProibido(nome, F.filhos.proibidos)) {
        carimbo.textContent = sorteia(F.filhos.reacoes);
        reanimar(carimbo, 'bate');
        reanimar(f, 'treme');
        som.tocar('erro');
        input.value = '';
        return;
      }
      nomes[f.dataset.k] = nome;
      $('.bebe-nome', f).textContent = nome;
      f.classList.add('aceito');
      input.blur();
      som.tocar('acerto');
      explosaoEm(f, { n: 14, raio: 90 });
      if (nomes.menino && nomes.menina) {
        Object.assign(estado, nomes);
        $('.n-menino', sec).textContent = nomes.menino;
        $('.n-menina', sec).textContent = nomes.menina;
        $('.n-dog', sec).textContent = estado.cachorro || F.pet.padrao;
        setTimeout(() => {
          $('.retrato', sec).classList.add('visivel');
          som.tocar('plim');
          $('.retrato', sec).scrollIntoView({ behavior: reduz ? 'auto' : 'smooth', block: 'center' });
          setTimeout(() => { explosaoEm($('.moldura-retrato', sec), { n: 24, raio: 170 }); liberar(sec); }, 900);
        }, 900);
      }
    });
  },
  entrar: sec => { $('.n-dog', sec).textContent = estado.cachorro || F.pet.padrao; },
};

// ---------------- 8. velhinhos: as mãos se encontram ----------------
CAP[21] = {
  ano: F.velhinhos.ano, titulo: F.velhinhos.titulo, trava: true,
  html: () => `<div class="velhinhos">
      <svg class="varanda" viewBox="0 0 300 230" aria-label="varanda">
        <defs><linearGradient id="por-sol" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5b2a5e"/><stop offset=".55" stop-color="#ff8a7a"/><stop offset="1" stop-color="#ffd59e"/></linearGradient></defs>
        <rect width="300" height="150" fill="url(#por-sol)"/>
        <circle cx="236" cy="118" r="22" fill="#fff2a8" opacity=".9"/>
        <text x="40" y="40" font-size="10" fill="#fff">✦</text><text x="120" y="24" font-size="8" fill="#fff">✦</text>
        <rect y="140" width="300" height="90" fill="#a87652"/>
        ${Array.from({ length: 6 }, (_, k) => `<path d="M0 ${150 + k * 14} H300" stroke="#8b5a3c" stroke-width="1"/>`).join('')}
        <path d="M0 136 H300" stroke="#fffaf0" stroke-width="6"/>
        ${Array.from({ length: 11 }, (_, k) => `<rect x="${6 + k * 28}" y="100" width="6" height="38" fill="#fffaf0"/>`).join('')}
        <path d="M0 100 H300" stroke="#fffaf0" stroke-width="5"/>
        <g class="cadeira c-ele">
          <path d="M40 210 Q80 226 120 210" stroke="#5c3a24" stroke-width="5" fill="none"/>
          <path d="M56 212 V150 M104 212 V150 M50 176 H110" stroke="#5c3a24" stroke-width="5"/>
          ${pessoa({ x: 80, y: 204, escala: .85, cabelo: '#d9d9d9', roupa: '#4a6fa5', oculos: true })}
        </g>
        <g class="cadeira c-ela">
          <path d="M180 210 Q220 226 260 210" stroke="#5c3a24" stroke-width="5" fill="none"/>
          <path d="M196 212 V150 M244 212 V150 M190 176 H250" stroke="#5c3a24" stroke-width="5"/>
          ${pessoa({ x: 220, y: 204, escala: .85, cabelo: '#e8e8e8', roupa: '#c45a8a', vestido: true, longo: true, oculos: true })}
        </g>
        <text class="cora-maos" x="150" y="168" font-size="30" text-anchor="middle">💗</text>
        <text x="150" y="222" font-size="18" text-anchor="middle">🐶</text>
      </svg>
      <p class="dica">${esc(F.velhinhos.dica)}</p>
      <p class="velhinhos-txt">${esc(F.velhinhos.texto)}</p>
    </div>`,
  ligar: sec => {
    const box = $('.velhinhos', sec);
    $('.varanda', sec).addEventListener('click', async () => {
      if (box.classList.contains('maos')) return;
      box.classList.add('maos');
      som.tocar('plim');
      await espera(1200);
      explosaoEm($('.cora-maos', sec), { n: 16, raio: 110 });
      await espera(1800);
      liberar(sec);
    });
  },
};

// ---------------- 9. continua… ----------------
CAP[22] = {
  ano: F.velhinhos.ano, titulo: F.fim.titulo, sub: '∞',
  html: () => `<div class="fim2">
      <div class="livro-fechado">
        <span class="lf-capa"><b>${esc(C.titulo)}</b><small>e todos os capítulos que ainda vêm</small><span class="cadeado">🔒</span></span>
      </div>
      <p class="fim-txt">${esc(F.fim.texto)}</p>
      <p class="fim-familia"></p>
      <p class="fim-ass">${esc(F.fim.assinatura)}</p>
      <button class="reler">↺ ${esc(F.fim.botao)}</button>
    </div>`,
  ligar: sec => { $('.reler', sec).onclick = () => { location.href = location.pathname; }; },
  entrar: sec => {
    const nomes = ['Léo', 'Bruna', estado.menino, estado.menina, estado.cachorro].filter(Boolean);
    $('.fim-familia', sec).textContent = nomes.length > 2 ? nomes.join(' · ') : '';
    reanimar($('.fim2', sec), 'entra');
    sequencia(sec, [[1800, () => { $('.cadeado', sec).textContent = '💖'; som.tocar('plim'); explosaoEm($('.cadeado', sec), { n: 20 }); }],
      [2600, () => fogos({ intenso: 5000, intervalo: 1800 })]]);
  },
  sair: sec => { limparSequencia(sec); pararFogos?.(); },
};
