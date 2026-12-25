// Volume 2: a história que ainda vamos escrever (páginas 14+, depois do plot twist).
// Visual de filme: cada capítulo é um "plano" com uma foto real (sem pessoas: objetos e lugares);
// nós dois só aparecemos nas nossas fotos de verdade.
const F = C.futuro;
const FF = 'fotos/futuro/';

// um plano de cinema: foto com movimento lento de câmera, granulado e vinheta
const plano = (img, cls = '', extra = '') =>
  `<div class="plano ${cls}"><img class="plano-img" src="${FF}${img}" alt="" onerror="this.classList.add('quebrada')"><span class="grao"></span>${extra}</div>`;

// "segure para…": chama fim() quando o anel enche; soltar antes faz o anel voltar
function segurar(botao, { dur = 2200, aoMudar = () => {}, fim }) {
  let p = 0, segurando = false, ultimo = 0, feito = false;
  const anel = $('.anel-progresso', botao);
  const passo = t => {
    if (feito) return;
    const dt = t - ultimo; ultimo = t;
    p = Math.max(0, Math.min(1, p + (segurando ? dt / dur : -dt / 600)));
    anel?.style.setProperty('--p', p);
    aoMudar(p);
    if (p >= 1) { feito = true; botao.classList.add('feito'); fim(); return; }
    if (segurando || p > 0) requestAnimationFrame(passo);
  };
  const solta = () => { segurando = false; botao.classList.remove('segurando'); };
  botao.addEventListener('pointerdown', e => {
    if (feito) return;
    e.preventDefault();
    captura(botao, e);
    const parado = !segurando && p === 0;
    segurando = true;
    botao.classList.add('segurando');
    if (parado) { ultimo = performance.now(); requestAnimationFrame(passo); }
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => botao.addEventListener(t, solta));
  botao.addEventListener('contextmenu', e => e.preventDefault());
}
const botaoSegurar = (txt, cls = '') =>
  `<button class="segurar sem-arraste ${cls}"><svg class="anel-progresso" viewBox="0 0 44 44" aria-hidden="true"><circle class="trilho" cx="22" cy="22" r="19"/><circle cx="22" cy="22" r="19" pathLength="1"/></svg><span>${esc(txt)}</span></button>`;

// ---------------- 1. 2027: cada vez menos km ----------------
CAP[14] = {
  ano: F.km.ano, titulo: F.km.titulo, trava: true,
  html: () => `<div class="km2">
      ${plano('voo.jpg', 'plano-alto', `<div class="km2-cidades">
        <span class="cid c1"><i></i><b>${esc(F.km.cidades[0])}</b></span>
        <svg class="km2-arco" viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M10 50 Q100 -20 190 50"/></svg>
        <span class="cid c2"><i></i><b>${esc(F.km.cidades[1])}</b></span>
      </div>`)}
      <ul class="km2-viagens"></ul>
      <button class="km2-botao">✈ ${esc(F.km.botao)}</button>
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
      await voar(`<div class="aviao-pequeno${ida ? '' : ' volta'}">${AVIAO}</div>`, a, [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 90], b, { dur: 1300 });
      som.tocar('pop');
      lista.insertAdjacentHTML('beforeend', `<li class="ticket"><span>${esc(F.km.viagens[n])}</span><small>${ida ? 'GRU ✈ NVT' : 'NVT ✈ GRU'}</small></li>`);
      n++;
      voando = false;
      if (n === F.km.viagens.length) {
        botao.hidden = true;
        await espera(500);
        $('.km2', sec).classList.add('juntos');
        som.tocar('acerto');
        await espera(900);
        explosaoEm($('.c2', sec), { n: 18, raio: 120, itens: ['✦', '✨', '♥'] });
        liberar(sec);
      }
    };
  },
};

// ---------------- 2. nosso apê em Timbó: segurar a chave e abrir a porta ----------------
CAP[15] = {
  ano: F.ape.ano, titulo: F.ape.titulo, trava: true,
  html: () => `<div class="ape">
      ${plano('chave.jpg', 'plano-alto', `<span class="porta-luz"></span><p class="ape-fim">${esc(F.ape.fim)}</p>`)}
      <p class="dica">${esc(F.ape.dica)}</p>
      ${botaoSegurar('🔑 segure')}
    </div>`,
  ligar: sec => {
    const box = $('.ape', sec);
    segurar($('.segurar', sec), {
      aoMudar: p => box.style.setProperty('--giro', p),
      fim: async () => {
        som.tocar('plim');
        box.classList.add('aberta');
        await espera(1600);
        som.tocar('acerto');
        explosaoEm($('.plano', sec), { n: 16, raio: 140, itens: ['✦', '✨', '♥'] });
        liberar(sec);
      },
    });
  },
};

// ---------------- 3. o pedido: caixinha de veludo, e o "não" foge ----------------
CAP[16] = {
  ano: F.pedido.ano, titulo: F.pedido.titulo, trava: true,
  html: () => `<div class="pedido">
      <button class="caixinha" aria-label="abrir a caixinha">
        ${plano('aliancas.jpg')}<span class="cx-tampa"><i></i></span>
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
      setTimeout(() => explosaoEm($('.caixinha', sec), { n: 16, raio: 110, itens: ['✨', '✦', '💎'] }), 900);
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
      chuva({ n: 60, itens: ['♥', '💍', '✨', '✦'] });
      setTimeout(() => liberar(sec), 1500);
    };
  },
};

// ---------------- 4. o casamento: o sino toca, a câmera atravessa a nave até o altar ----------------
CAP[17] = {
  ano: F.casamento.ano, titulo: F.casamento.titulo, trava: true,
  html: () => `<div class="casamento">
      ${plano('igreja.jpg', 'plano-alto', `<p class="legenda-filme l1">o sino toca…</p><p class="legenda-filme l2">cada passo até o altar</p>
        <div class="beijo-foto"><div class="pola"><span class="fita"></span>${foto(C.quebra.foto)}</div></div>`)}
      <button class="sino-btn sem-arraste">🔔 ${esc(F.casamento.dica)}</button>
      <button class="beijar">${esc(F.casamento.beijo)}</button>
      <div class="save-date"><small>${esc(F.casamento.convite)}</small><b>${esc(F.casamento.nomes)}</b><span>${esc(F.casamento.data)}</span></div>
    </div>`,
  ligar: sec => {
    const box = $('.casamento', sec);
    $('.sino-btn', sec).onclick = async () => {
      if (box.classList.contains('tocou')) return;
      box.classList.add('tocou');
      som.tocar('sino');
      await espera(1400);
      box.classList.add('caminhando');      // a câmera anda pela nave (5s)
      await espera(5200);
      box.classList.add('no-altar');
    };
    $('.beijar', sec).onclick = async () => {
      if (box.classList.contains('beijou')) return;
      box.classList.add('beijou');            // clarão branco e aparece a nossa foto de verdade
      som.tocar('beijo');
      await espera(700);
      som.tocar('sino');
      chuva({ n: 60, itens: ['🌸', '🤍', '♥', '✦'], cores: ['#ff9db5', '#fff', '#ff4fa3'] });
      await espera(1500);
      liberar(sec);
    };
  },
};

// ---------------- 5. lua de mel na Grécia: carimbo + cartão-postal ----------------
CAP[18] = {
  ano: F.luaDeMel.ano, titulo: F.luaDeMel.titulo, trava: true,
  html: () => `<div class="lua">
      ${plano('oia.jpg', 'plano-fundo')}
      <div class="passaporte sem-arraste" role="button" aria-label="carimbar">
        <span class="pass-capa">PASSAPORTE<small>✦</small></span>
        <span class="pass-pagina"><span class="carimbo-gr">✈ ${esc(F.luaDeMel.destino)}<small>${F.luaDeMel.ano}</small></span></span>
      </div>
      <p class="dica">${esc(F.luaDeMel.dica)}</p>
      <div class="postal sem-arraste" role="button" aria-label="virar o cartão-postal">
        <div class="postal-frente"><img src="${FF}grecia.jpg" alt="Santorini"><span class="postal-nome">Santorini</span></div>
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
  entrar: () => setTimeout(() => aviaoPassa({ faixa: 'rumo à Grécia', y: .16 }), 900),
};

// ---------------- 6. nosso shih-tzu: carinho e nome ----------------
CAP[19] = {
  ano: F.pet.ano, titulo: F.pet.titulo, trava: true,
  html: () => `<div class="pet">
      <div class="cachorro sem-arraste sem-brilho"><div class="cachorro-foto"><img src="${FF}cachorro.jpg" alt="shih-tzu"></div><span class="balao">au au! ♥</span></div>
      <div class="medidor"><i></i><span>♥</span></div>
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
      barra.style.width = Math.min(100, carinho / 18) + '%';
      dog.style.setProperty('--carinho', Math.min(1, carinho / 1800));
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
      $('.pet-plaquinha', sec).textContent = nome;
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
    const card = (k, rot) => `<form class="bebe ${k}" data-k="${k}" autocomplete="off">
      <span class="carimbo-proibido"></span>
      <p class="bebe-rot">${esc(rot)}</p>
      <div class="bebe-campo"><input maxlength="14" placeholder="nome…"><button>✓</button></div>
      <p class="bebe-nome"></p>
    </form>`;
    return `${plano('sapatinhos.jpg', 'plano-medio')}
      <p class="regra">${esc(F.filhos.regra)}</p>
      <div class="bebes">${card('menino', F.filhos.menino)}${card('menina', F.filhos.menina)}</div>
      <div class="retrato">
        <p class="retrato-titulo">${esc(F.filhos.familia)}</p>
        <div class="moldura-retrato">${foto(C.capa.fotos[0], 'nós')}</div>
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

// ---------------- 8. velhinhos: segurar e os anos passam ----------------
CAP[21] = {
  ano: F.velhinhos.ano, titulo: F.velhinhos.titulo, trava: true,
  html: () => `<div class="velhinhos">
      ${plano('maos.jpg', 'plano-alto', `<p class="ano-passa">${F.filhos.ano}</p>`)}
      <p class="dica">${esc(F.velhinhos.dica)}</p>
      ${botaoSegurar('segure', 'segurar-longo')}
      <p class="velhinhos-txt">${esc(F.velhinhos.texto)}</p>
    </div>`,
  ligar: sec => {
    const box = $('.velhinhos', sec), ano = $('.ano-passa', sec), de = F.filhos.ano, ate = F.velhinhos.ano;
    let ultimoAno = de;
    segurar($('.segurar', sec), {
      dur: 4200,
      aoMudar: p => {
        box.style.setProperty('--idade', p);
        const a = Math.round(de + (ate - de) * p);
        if (a !== ultimoAno) { ultimoAno = a; ano.textContent = a; if (a % 5 === 0) som.tocar('tic'); }
      },
      fim: async () => {
        box.classList.add('maos');
        som.tocar('plim');
        await espera(1400);
        explosaoEm($('.plano', sec), { n: 16, raio: 110 });
        await espera(1400);
        liberar(sec);
      },
    });
  },
};

// ---------------- 9. continua… ----------------
CAP[22] = {
  ano: F.velhinhos.ano, titulo: F.fim.titulo, sub: '∞',
  html: () => `<div class="fim2">
      ${plano('../deitados.jpg', 'plano-fundo')}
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
