// ============================================================
//  TUDO o que é pessoal fica aqui. Troque os textos de exemplo.
//  Fotos: coloque em /fotos e escreva o caminho, ex: 'fotos/nos.jpg'
//  Tudo entre aspas é texto; mantenha as vírgulas no fim das linhas.
// ============================================================
window.CONTEUDO = {
  titulo: 'Capítulo 1: Nós',

  // Abertura: envelope → avião com faixa → coração → livro
  abertura: {
    para: 'Bruna',
    convite: 'toque para abrir',
    faixa1: 'uma história pra você ♥',
    faixa2: 'escrita por mim, pra nós',
  },

  capa: {
    fotos: ['fotos/carro.jpg', 'fotos/praia-melhor.jpg', 'fotos/beto-biquinho.jpg'],
    convite: 'toque para abrir',
  },

  // Nome de cada capítulo (na ordem), aparece no topo da página
  capitulos: [
    'Antes de nós', 'De longe', 'Os tropeços no caminho', 'O dia 19',
    'O primeiro encontro', 'Músicas que me lembram você', 'Meu coração',
    'De A a Z: por que eu te amo', 'Jogo da velha', 'Quebra-cabeça',
    'Nós em outro universo', 'Uma carta pra você', 'Fim?',
  ],

  antes: {
    // sem foto de criança ainda: eu/voce usam a mesma foto, recortada em cada um (troque quando tiver)
    eu: 'fotos/praia-melhor.jpg', euLegenda: 'Léo ♡', euFoco: '25% 28%',
    voce: 'fotos/praia-melhor.jpg', voceLegenda: 'Bruna ♡', voceFoco: '53% 60%',
    nos: 'fotos/praia-melhor.jpg', nosLegenda: 'nós ♡',
  },

  longe: {
    // lat/lon de cada cidade (Google Maps: clique com o botão direito no lugar → copie os números)
    eu: { nome: 'Timbó/SC', lat: -26.8233, lon: -49.2717 },
    ela: { nome: 'São Paulo/SP', lat: -23.5290, lon: -46.5420 },
    dica: 'toque no avião ✈️',
    chegou: 'e um dia, ela pegou um avião…',
    texto: [
      'A gente se conheceu em [onde/como].',
      'O primeiro encontro começou com uma saga: achar a garagem (kkk).',
      'Desde então, cada dia virou uma conversa que eu não queria que acabasse.',
    ],
  },

  tropecos: {
    intro: 'Nem sempre foi fácil…',
    dica: 'passe o dedo pra desembaçar a janela',
    lista: [
      { antes: 'a distância', depois: 'só um número' },
      { antes: 'a saudade', depois: 'virou combustível' },
      { antes: 'horários diferentes', depois: 'a gente sempre deu um jeito' },
      { antes: 'a espera', depois: 'valeu cada dia' },
    ],
    fim: 'até que chegou o dia 19 →',
  },

  dia19: {
    ano: 2026, mes: 12, dia: 19,
    frase: 'O dia em que a distância virou zero.',
    dica: 'toque pra arrancar as folhas',
    pressa: 'e os dias foram voando…',
  },

  encontro: {
    etiqueta: 'me leva de volta pra esse dia',
    lugar: 'Rua Roberto Hartke',
    cidade: 'Gravatá · Navegantes/SC',
    // a saga da garagem: primeiro o GPS dando voltas no quarteirão, depois a rua desenhada
    saga: {
      titulo: 'a saga da garagem',
      botao: 'começar a saga',
      gps: {
        inicio: 'Siga pela R. Roberto Hartke',
        chegou: 'Você chegou ao seu destino! 🏁',
        cade: '…cadê a garagem? 🤔',
        recalcula: 'Recalculando rota…',
        deNovo: 'de novo?! 😅',
        fim: 'é aqui… será? 👀',
      },
      pergunta: 'qual desses é o portão da garagem? toque nele',
      // o que aparece em cada portão errado (casa do vizinho, prédio do lado)
      errados: ['isso é a casa do vizinho, amor 😂', 'esse é do prédio do lado… 🙃'],
      deCara: 'de primeira?! a gente levou bem mais tempo kkk',
      achou: 'ACHAMOS! ♥',
      depois: 'e o resto virou a nossa história',
    },
    fotos: ['fotos/carro.jpg', 'fotos/praia-melhor.jpg'],
    // As paradas aparecem num mapa, na ordem; ao tocar, abre a foto. emoji = desenho do pino
    paradasTitulo: 'nossas paradas',
    paradasDica: 'toque na próxima parada',
    paradas: [
      // coordenadas aproximadas — ajuste se quiser (Google Maps: botão direito no lugar)
      { nome: 'Praia da Bacia da Vovó', lat: -26.7790, lon: -48.6010, foto: 'fotos/video-praia-bacia-da-vovo.mp4', emoji: '🏖️', legenda: 'Penha/SC' },
      { nome: 'Praia Vermelha', lat: -26.7835, lon: -48.5950, foto: 'fotos/video-praia-vermelha.mp4', emoji: '🌊', legenda: 'Penha/SC' },
      { nome: 'Beto Carrero World', lat: -26.8007, lon: -48.6166, foto: 'fotos/beto-de-boa.jpg', fotos: ['fotos/beto-de-boa.jpg', 'fotos/beto-fire-whip.jpg', 'fotos/beto-biquinho.jpg', 'fotos/beto-lingua.jpg'], emoji: '🎢', legenda: 'Penha/SC' },
      { nome: 'Timbó', lat: -26.8233, lon: -49.2717, foto: 'fotos/deitados.jpg', emoji: '🏡', legenda: 'casa' },
    ],
  },

  musicas: {
    dica: 'toque num disco pra colocar na vitrola',
    // link de uma playlist de vocês no Spotify (deixe vazio pra esconder o botão)
    playlist: '',
    // spotifyId: o código depois de /track/ no link da música · frase: troque pela sua
    faixas: [
      { spotifyId: '3BQAK2pnTpfZvLg2MUUU5i', titulo: 'Samurai', artista: 'Djavan', capa: 'https://i.scdn.co/image/ab67616d00001e02ff6dbdb76c0cce850eb706e3', frase: 'Essa tem cara de domingo de manhã com você do lado.' },
      { spotifyId: '3cqeso9qMA6HoISorEoFfk', titulo: 'Céu Azul', artista: 'Charlie Brown Jr.', capa: 'https://i.scdn.co/image/ab67616d00001e024a67d6a2fea7ec3958232f98', frase: 'De longe, o céu que eu olho é o mesmo que você olha.' },
      { spotifyId: '29fc1RinBg7npe9NtS4yDO', titulo: 'Oxygen', artista: 'Porch Light', capa: 'https://i.scdn.co/image/ab67616d00001e02f945ae892b9e26ea79cf8370', frase: 'Você virou o meu ar, e eu nem percebi quando.' },
      { spotifyId: '3mTUqLbtWm2DAEwvQTyu4d', titulo: 'Ela Só Quer Paz', artista: 'Projota', capa: 'https://i.scdn.co/image/ab67616d00001e021e685c0ab379cedfba4c3ba0', frase: 'Eu quero ser a sua paz, todo santo dia.' },
      { spotifyId: '1hdgaVzJS76JdmRhxlhbto', titulo: 'Alucinado', artista: 'Doce Encontro, Mumuzinho', capa: 'https://i.scdn.co/image/ab67616d00001e0234b04254294fcf72fcfa3651', frase: 'É exatamente assim que eu fico por você.' },
      { spotifyId: '3w6f9LnFTWoiXkQcn98ywI', titulo: '31.12', artista: 'Jorge & Mateus', capa: 'https://i.scdn.co/image/ab67616d00001e027cb10fa32970bca9b39a1e68', frase: 'A nossa virada de ano vai ser assim: juntos.' },
    ],
  },

  coracao: {
    subtitulo: '(um diagrama)',
    dica: 'toque nas partes',
    fim: '100% seu ♥',
    // peso = tamanho da fatia (os pesos são somados)
    fatias: [
      { falso: 'comida', real: 'seu sorriso', peso: 1 },
      { falso: 'dormir', real: 'sua voz', peso: 1 },
      { falso: 'séries', real: 'nossos planos', peso: 1.2 },
      { falso: 'o resto', real: 'VOCÊ', peso: 6 },
    ],
  },

  azDica: 'toque nos post-its',
  az: [
    ['A', 'abraço'], ['B', 'beijo'], ['C', 'carinho'], ['D', 'dedicação'], ['E', 'esse sorriso'],
    ['F', 'futuro'], ['G', 'gargalhadas'], ['H', 'honestidade'], ['I', 'intimidade'], ['J', 'jeitinho'],
    ['K', 'kkkkk'], ['L', 'lealdade'], ['M', 'mensagens'], ['N', 'nós'], ['O', 'olhar'],
    ['P', 'paciência'], ['Q', 'querer bem'], ['R', 'risada'], ['S', 'saudade'], ['T', 'ternura'],
    ['U', 'união'], ['V', 'voz'], ['W', 'wow, você existe'], ['X', 'xodó'], ['Y', 'you & me'], ['Z', 'zelo'],
  ],

  velha: {
    topo: 'você ganhou',
    base: 'meu coração',
    dica: 'você é ♥, começa jogando',
    empate: 'quase! de novo…',
    denovo: 'jogar de novo',
    raspe: 'raspe aqui ♥',
    premio: 'vale: um beijo demorado, sem prazo de validade',
  },

  quebra: {
    foto: 'fotos/praia-melhor.jpg',
    dica: 'toque em duas peças para trocar',
    frase: 'você me completa ♥',
  },

  universoTexto: {
    dica: 'puxe a alavanca',
    fim: 'em todos os universos, eu te escolheria ♥',
  },
  universo: [
    { img: 'fotos/beto-fire-whip.jpg', legenda: 'no universo da adrenalina' },
    { img: 'fotos/beto-lingua.jpg', legenda: 'no universo dos palhaços' },
    { img: 'fotos/carro.jpg', legenda: 'no universo do biquinho' },
    { img: 'fotos/beto-de-boa.jpg', legenda: 'no universo de mãos dadas' },
  ],

  carta: {
    dica: 'segure o selo para abrir',
    paragrafos: [
      'Bruna,',
      'Esse é um texto de exemplo. Aqui entra a sua carta, parágrafo por parágrafo.',
      'Escreva do jeito que você fala com ela.',
    ],
    assinatura: 'com todo o meu amor, L.',
  },

  final: {
    pergunta: '…e se tudo isso foi só o prólogo?',
    botao: 'virar a página',
    titulo2027: 'Capítulo 1 — 2027',
    feliz: 'Feliz Ano Novo ♥',
    mensagem: 'Agora sim, a nossa história começa. Feliz 2027, meu amor.',
    continuar: 'continuar a história →',
  },

  // ==========================================================
  //  VOLUME 2: o futuro (aparece depois do plot twist)
  //  ano = o ano que a "máquina do tempo" mostra ao entrar
  // ==========================================================
  futuro: {
    volume: 'Volume 2 — o que ainda vamos escrever',

    km: {
      ano: 2027, titulo: 'Cada vez menos km',
      cidades: ['São Paulo', 'Timbó'],
      botao: 'comprar passagem',
      viagens: ['carnaval juntos', 'seu aniversário', 'férias de julho', 'meu aniversário', 'o feriadão', 'o Natal'],
      fim: 'até que um dia… a passagem foi só de ida.',
    },

    ape: {
      ano: 2028, titulo: 'Nosso apê em Timbó',
      dica: 'segure a chave pra abrir a porta',
      fim: 'nosso cantinho ♥',
    },

    pedido: {
      ano: 2029, titulo: 'O pedido',
      dica: 'toque na caixinha de veludo',
      pergunta: 'quer casar comigo?',
      sim: 'SIM!', nao: 'não',
      fugas: ['nem tenta 😜', 'ops!', 'essa opção não existe', 'tenta o outro botão', 'quase!'],
      disseSim: 'ela disse sim!!',
    },

    casamento: {
      ano: 2030, titulo: 'O casamento',
      dica: 'toque no sino da igreja',
      beijo: 'pode beijar a noiva 💋',
      convite: 'save the date',
      data: '__ . __ . 2030',
      nomes: 'Léo & Bruna',
    },

    luaDeMel: {
      ano: 2030, titulo: 'Lua de mel na Grécia',
      dica: 'carimbe o passaporte',
      dica2: 'toque no cartão-postal pra virar',
      destino: 'Santorini · Grécia',
      postal: ['Amor,', 'o mar daqui é azul igual eu imaginava, e o pôr do sol é lindo, mas nada ganha de você olhando pra ele.'],
      assinatura: 'L. & B.',
    },

    pet: {
      ano: 2031, titulo: 'Nosso shih-tzu',
      dica: 'faça carinho nele (passe o dedo)',
      pergunta: 'como ele vai se chamar?',
      padrao: 'Bolinha',
    },

    filhos: {
      ano: 2034, titulo: 'Nossos filhos',
      regra: 'escolha os nomes (menos os proibidos)',
      menino: 'o menino', menina: 'a menina',
      // Escreva aqui os nomes proibidos (não importa maiúscula nem acento)
      proibidos: ['[nome proibido 1]', '[nome proibido 2]', '[nome proibido 3]'],
      reacoes: ['PROIBIDO 🚫', 'nem pensar 😤', 'esse não, né?', 'veto total ❌', 'tenta outro 🙃'],
      familia: 'a nossa família',
    },

    velhinhos: {
      ano: 2077, titulo: 'Velhinhos',
      dica: 'segure pra envelhecer comigo',
      texto: 'e mesmo depois de tudo… eu ainda te escolho, todo dia.',
    },

    fim: {
      titulo: 'continua…',
      texto: 'pra sempre. Feliz 2027, meu amor.',
      assinatura: 'com amor, Léo',
      botao: 'ler tudo de novo',
    },
  },
};
