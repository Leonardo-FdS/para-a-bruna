// Miniaturas desenhadas (SVG com luz, sombra e volume) no lugar dos emojis das maquetes.
// Os degradês ficam num <svg> escondido, uma vez só (montarDefs), e todas as miniaturas usam.
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <radialGradient id="g-folha" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b6e39a"/><stop offset=".45" stop-color="#5fa956"/><stop offset="1" stop-color="#2e6b34"/></radialGradient>
  <linearGradient id="g-pinho" x1="0" x2="1"><stop offset="0" stop-color="#6fbf6c"/><stop offset=".55" stop-color="#3f8a47"/><stop offset="1" stop-color="#275c30"/></linearGradient>
  <linearGradient id="g-tronco" x1="0" x2="1"><stop offset="0" stop-color="#b88356"/><stop offset="1" stop-color="#6b4428"/></linearGradient>
  <linearGradient id="g-parede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#eedfc4"/></linearGradient>
  <linearGradient id="g-parede-lado" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6d3b3"/><stop offset="1" stop-color="#cdb48e"/></linearGradient>
  <linearGradient id="g-telhado" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f07a5f"/><stop offset="1" stop-color="#b13f2e"/></linearGradient>
  <linearGradient id="g-luz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#ffc561"/></linearGradient>
  <linearGradient id="g-predio-a" x1="0" x2="1"><stop offset="0" stop-color="#e6edf5"/><stop offset="1" stop-color="#b3c0d2"/></linearGradient>
  <linearGradient id="g-predio-b" x1="0" x2="1"><stop offset="0" stop-color="#f6eadb"/><stop offset="1" stop-color="#cdb89c"/></linearGradient>
  <linearGradient id="g-predio-c" x1="0" x2="1"><stop offset="0" stop-color="#c9d8e6"/><stop offset="1" stop-color="#7f94ad"/></linearGradient>
  <linearGradient id="g-metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dee6"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".7" stop-color="#e4e8ee"/><stop offset="1" stop-color="#aab2bf"/></linearGradient>
  <linearGradient id="g-asa" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f7f8fb"/><stop offset="1" stop-color="#c2c9d4"/></linearGradient>
  <linearGradient id="g-cauda" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7088"/><stop offset="1" stop-color="#c81e3a"/></linearGradient>
  <radialGradient id="g-pino" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#ff9a9a"/><stop offset=".5" stop-color="#e0262b"/><stop offset="1" stop-color="#9c0f14"/></radialGradient>
  <linearGradient id="g-vela" x1="0" x2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e2d9c8"/></linearGradient>
  <linearGradient id="g-casco" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c0794a"/><stop offset="1" stop-color="#7a4424"/></linearGradient>
  <radialGradient id="g-nuvem" cx=".5" cy=".45" r=".55"><stop offset="0" stop-color="#fff"/><stop offset=".7" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <linearGradient id="g-terra" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f7f0dc"/><stop offset=".5" stop-color="#efe4c6"/><stop offset="1" stop-color="#e6d8b4"/></linearGradient>
  <linearGradient id="g-mar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cbe9f4"/><stop offset="1" stop-color="#7fb8da"/></linearGradient>
</defs></svg>`;
function montarDefs() { document.body.insertAdjacentHTML('afterbegin', DEFS); }

const sombraChao = (cx, cy, rx, ry = rx * .32) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="rgba(40,25,10,.22)"/>`;

const MINI = {
  // árvore redonda, fofinha
  arvore: () => `<svg class="mini mini-arvore" viewBox="0 0 30 40" aria-hidden="true">${sombraChao(15, 37, 9)}
    <rect x="13" y="22" width="4" height="15" rx="1.5" fill="url(#g-tronco)"/>
    <circle cx="9" cy="21" r="7.5" fill="url(#g-folha)"/><circle cx="21" cy="21" r="7.5" fill="url(#g-folha)"/>
    <circle cx="15" cy="14" r="10" fill="url(#g-folha)"/><circle cx="11.5" cy="10" r="3" fill="#fff" opacity=".28"/></svg>`,

  // pinheiro em camadas
  pinheiro: () => `<svg class="mini mini-pinheiro" viewBox="0 0 30 44" aria-hidden="true">${sombraChao(15, 41, 8)}
    <rect x="13.5" y="32" width="3" height="9" fill="url(#g-tronco)"/>
    <path d="M15 14 L26 34 H4Z" fill="url(#g-pinho)"/><path d="M15 8 L23 24 H7Z" fill="url(#g-pinho)"/><path d="M15 2 L20 14 H10Z" fill="url(#g-pinho)"/>
    <path d="M15 2 L12 14 L10 14Z M15 14 L9 34 L4 34Z" fill="#fff" opacity=".15"/></svg>`,

  // coqueiro balançando
  coqueiro: () => `<svg class="mini mini-coqueiro" viewBox="0 0 40 54" aria-hidden="true">${sombraChao(18, 51, 10)}
    <path d="M17 51 C17 38 19 26 24 14" stroke="url(#g-tronco)" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M17 46 h3 M18 40 h3 M19 34 h3 M20 28 h3 M22 22 h3" stroke="#6b4428" stroke-width="1" opacity=".5"/>
    <g class="folhas-coqueiro">
      <path d="M24 14 C16 8 8 10 3 17 C10 13 17 13 24 15Z" fill="url(#g-pinho)"/>
      <path d="M24 14 C30 6 37 7 40 13 C34 10 29 11 24 15Z" fill="url(#g-pinho)"/>
      <path d="M24 14 C20 4 13 1 8 4 C14 5 19 9 24 15Z" fill="url(#g-pinho)"/>
      <path d="M24 14 C29 3 35 2 38 5 C33 6 28 9 24 15Z" fill="url(#g-pinho)"/>
      <path d="M24 14 C25 22 22 28 17 30 C21 25 22 20 24 15Z" fill="url(#g-pinho)"/></g>
    <circle cx="23" cy="16" r="2" fill="#7a4a24"/><circle cx="26" cy="16.5" r="2" fill="#8a5a2e"/></svg>`,

  // casinha com chaminé, janela acesa e coração na porta
  casinha: () => `<svg class="mini mini-casinha" viewBox="0 0 52 50" aria-hidden="true">${sombraChao(26, 46, 22, 5)}
    <path d="M36 24 L48 18 L48 40 L36 46Z" fill="url(#g-parede-lado)"/>
    <rect x="6" y="24" width="30" height="22" fill="url(#g-parede)"/>
    <rect x="38" y="6" width="5" height="10" fill="#b13f2e"/>
    <circle class="fumo f1" cx="40.5" cy="3" r="2.4" fill="#fff"/><circle class="fumo f2" cx="42" cy="0" r="1.8" fill="#fff"/>
    <path d="M21 8 L48 18 L36 24 L3 26Z" fill="url(#g-telhado)"/><path d="M21 8 L3 26 L6 26 L21 11.5Z" fill="#fff" opacity=".2"/>
    <path d="M21 8 L36 24 L48 18Z" fill="#8f2f22" opacity=".55"/>
    <rect x="10" y="30" width="8" height="7" rx="1" fill="url(#g-luz)" class="janela-acesa"/><path d="M14 30 v7 M10 33.5 h8" stroke="#fff" stroke-width="1"/>
    <rect x="23" y="32" width="8" height="14" rx="4 4 0 0" fill="#8b5a3c"/><path d="M27 37c-.6-1.2-2.4-.5-1.7.8l1.7 1.7 1.7-1.7c.7-1.3-1.1-2-1.7-.8z" fill="#ff8fb1"/>
    <rect x="40" y="28" width="5" height="6" fill="url(#g-luz)" opacity=".8" transform="skewY(-26)" transform-origin="40 28"/></svg>`,

  // mini cidade: prédios com janelas acesas e uma antena piscando
  predios: () => {
    const bloco = (x, w, h, g, lado) => {
      const y = 54 - h, jan = [];
      for (let yy = y + 4; yy < 50; yy += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4)
        if ((xx * 7 + yy * 3) % 5 > 1) jan.push(`<rect x="${xx}" y="${yy}" width="2" height="2.4" fill="${(xx + yy) % 3 ? '#ffe19a' : '#9fb3c8'}"/>`);
      return `<path d="M${x + w} ${y} l${lado} -3 v${h} l${-lado} 3Z" fill="#7d8ea6" opacity=".75"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${g})"/>${jan.join('')}`;
    };
    return `<svg class="mini mini-predios" viewBox="0 0 70 60" aria-hidden="true">${sombraChao(35, 56, 32, 4)}
      ${bloco(4, 12, 26, 'g-predio-b', 3)}${bloco(17, 13, 44, 'g-predio-a', 3)}${bloco(32, 11, 34, 'g-predio-c', 3)}${bloco(45, 14, 22, 'g-predio-b', 4)}${bloco(29, 6, 14, 'g-predio-a', 2)}
      <path d="M23.5 10 V3" stroke="#555" stroke-width="1"/><circle class="pisca" cx="23.5" cy="2.5" r="1.6" fill="#ff3b3b"/></svg>`;
  },

  // veleirinho
  veleiro: () => `<svg class="mini mini-veleiro" viewBox="0 0 34 34" aria-hidden="true">
    <ellipse cx="17" cy="30" rx="14" ry="2.5" fill="#fff" opacity=".45"/>
    <path d="M4 25 H30 L26 30 H8Z" fill="url(#g-casco)"/><path d="M16 4 V25" stroke="#6b4428" stroke-width="1.2"/>
    <path d="M16.6 5 L28 23 H16.6Z" fill="url(#g-vela)"/><path d="M15.4 9 L7 23 H15.4Z" fill="url(#g-vela)" opacity=".9"/>
    <path d="M16 4 l5 1.6 -5 1.6Z" fill="#e0262b"/></svg>`,

  // pino de mapa brilhante
  pino: (cor = 'url(#g-pino)') => `<svg class="mini mini-pino" viewBox="0 0 30 42" aria-hidden="true">${sombraChao(15, 39, 6, 2)}
    <path d="M15 38 C15 38 3 24 3 15 a12 12 0 0 1 24 0 C27 24 15 38 15 38Z" fill="${cor}"/>
    <circle cx="15" cy="15" r="5" fill="#fff"/><path d="M15 17.6c-.8-1.6-3.3-.8-2.4 1.1l2.4 2.4 2.4-2.4c.9-1.9-1.6-2.7-2.4-1.1z" transform="translate(0 -4)" fill="#e0262b"/>
    <ellipse cx="10" cy="9" rx="3" ry="2" fill="#fff" opacity=".45" transform="rotate(-30 10 9)"/></svg>`,

  // nuvem macia (bolhas com borda esfumada)
  nuvem: () => `<svg class="mini mini-nuvem" viewBox="0 0 70 40" aria-hidden="true">
    <circle cx="20" cy="26" r="13" fill="url(#g-nuvem)"/><circle cx="36" cy="18" r="17" fill="url(#g-nuvem)"/>
    <circle cx="52" cy="26" r="12" fill="url(#g-nuvem)"/><ellipse cx="35" cy="30" rx="27" ry="9" fill="url(#g-nuvem)"/></svg>`,

  // coração brilhante
  coracao: () => `<svg class="mini mini-coracao" viewBox="0 0 24 22" aria-hidden="true">
    <path d="M12 21C5 15 0 11 0 6.5 0 3 2.7 0 6.2 0 8.6 0 10.8 1.4 12 3.5 13.2 1.4 15.4 0 17.8 0 21.3 0 24 3 24 6.5 24 11 19 15 12 21z" fill="url(#g-pino)"/>
    <ellipse cx="6.5" cy="5.5" rx="3" ry="2" fill="#fff" opacity=".55" transform="rotate(-30 6.5 5.5)"/></svg>`,
};

// avião visto de cima, apontando para a direita: fuselagem metálica, asas, motores, cauda com coração
const AVIAO_TOPO = `<svg class="aviao-topo" viewBox="0 0 80 80" aria-hidden="true">
  <path d="M12 36 L4 22 L10 22 L20 35Z M12 44 L4 58 L10 58 L20 45Z" fill="url(#g-cauda)"/>
  <path d="M32 35 L46 6 L53 6 L50 35Z M32 45 L46 74 L53 74 L50 45Z" fill="url(#g-asa)"/>
  <path d="M46 6 L50 35 M46 74 L50 45" stroke="#9aa4b3" stroke-width="1"/>
  <rect x="40" y="19" width="10" height="5" rx="2.5" fill="#9aa4b3"/><rect x="40" y="56" width="10" height="5" rx="2.5" fill="#9aa4b3"/>
  <path d="M8 40 Q8 34 16 34 L60 34 Q74 35.5 77 40 Q74 44.5 60 46 L16 46 Q8 46 8 40Z" fill="url(#g-metal)" stroke="#9aa4b3" stroke-width=".6"/>
  <path d="M66 36.2 Q73 37.6 74.5 40 L66 40Z" fill="#2b3b55"/>
  <path d="M20 37.5 H58" stroke="#5b6b85" stroke-width="1.1" stroke-dasharray="1.4 2.2"/>
  <path d="M10.5 38.2c-.9-1.8-3.6-.9-2.6 1.2l2.6 2.4 2.6-2.4c1-2.1-1.7-3-2.6-1.2z" fill="#fff"/>
</svg>`;

// carrinho vermelho de lado (olhando pra direita): lataria brilhante, vidros, rodas com calota que giram
const CARRO_LADO = `<svg class="carro-lado" viewBox="0 0 84 44" aria-hidden="true">
  <ellipse cx="42" cy="40" rx="36" ry="3.5" fill="rgba(0,0,0,.25)"/>
  <path d="M6 30 Q4 22 12 20 L22 19 Q28 8 40 7 L52 7 Q60 7 66 18 L74 20 Q81 22 80 30 L80 33 Q80 35 77 35 L9 35 Q6 35 6 32Z" fill="url(#g-pino)"/>
  <path d="M25 19 Q30 10 40 9.5 L45 9.5 L45 19Z" fill="#bfe3f5"/><path d="M48 9.5 L52 9.5 Q58 10 63 19 L48 19Z" fill="#a9d6ee"/>
  <path d="M28 17 L33 11" stroke="#fff" stroke-width="1.6" opacity=".8"/>
  <path d="M12 24 H76" stroke="#fff" stroke-width="1.2" opacity=".35"/>
  <rect x="44" y="22" width="6" height="1.6" rx=".8" fill="#7d0b10"/>
  <path d="M33 25.5c-.7-1.4-2.8-.7-2 .9l2 1.9 2-1.9c.8-1.6-1.3-2.3-2-.9z" fill="#fff"/>
  <path d="M75 23 Q79 24 79.5 27 L75 27Z" fill="#fff6c2"/><rect x="6" y="24" width="3" height="4" rx="1" fill="#ffb3b3"/>
  <g class="roda" style="transform-origin:22px 34px"><circle cx="22" cy="34" r="7" fill="#222"/><circle cx="22" cy="34" r="3.6" fill="url(#g-metal)"/><path d="M22 30.6 V37.4 M18.6 34 H25.4" stroke="#8a93a0" stroke-width="1"/></g>
  <g class="roda" style="transform-origin:64px 34px"><circle cx="64" cy="34" r="7" fill="#222"/><circle cx="64" cy="34" r="3.6" fill="url(#g-metal)"/><path d="M64 30.6 V37.4 M60.6 34 H67.4" stroke="#8a93a0" stroke-width="1"/></g>
</svg>`;

// o mesmo carrinho visto de cima, apontando pra cima (pro GPS)
const CARRO_TOPO = `<svg class="carro-topo" viewBox="0 0 20 34" aria-hidden="true">
  <rect x="1" y="1" width="18" height="32" rx="7" fill="url(#g-pino)" stroke="#7d0b10" stroke-width=".8"/>
  <path d="M4 9 Q10 5 16 9 L15 13 H5Z" fill="#2b3b55"/><path d="M5 24 H15 L16 28 Q10 30 4 28Z" fill="#2b3b55"/>
  <path d="M10 18.2c-.7-1.4-2.8-.7-2 .9l2 1.9 2-1.9c.8-1.6-1.3-2.3-2-.9z" fill="#fff"/>
  <rect x="3" y="1.6" width="3" height="2" rx="1" fill="#fff6c2"/><rect x="14" y="1.6" width="3" height="2" rx="1" fill="#fff6c2"/>
</svg>`;

// florzinha de canteiro
MINI.flor = (cor = '#ff7aa8') => `<svg class="mini mini-flor" viewBox="0 0 20 26" aria-hidden="true">${sombraChao(10, 24, 6, 1.6)}
  <path d="M10 23 V12" stroke="#3f8a47" stroke-width="1.6"/><path d="M10 18 q-5 -1 -6 -5 q5 0 6 5Z" fill="#5fa956"/>
  ${[0, 72, 144, 216, 288].map(a => `<ellipse cx="10" cy="5.5" rx="3" ry="4" fill="${cor}" transform="rotate(${a} 10 9)"/>`).join('')}
  <circle cx="10" cy="9" r="2.6" fill="#ffd34d"/></svg>`;
