// ============================================================
//  TUDO o que é pessoal fica aqui. Troque os textos de exemplo.
//  Fotos: coloque em /fotos e escreva o caminho, ex: 'fotos/nos.jpg'
//  Tudo entre aspas é texto; mantenha as vírgulas no fim das linhas.
// ============================================================
window.CONTEUDO = {
  titulo: 'Capítulo 1: Nós',

  capa: {
    fotos: ['fotos/exemplo-1.svg', 'fotos/exemplo-2.svg', 'fotos/exemplo-3.svg'],
    convite: 'toque para abrir',
  },

  // Nome de cada capítulo (na ordem), aparece no topo da página
  capitulos: [
    'Antes de nós', 'De longe', 'Os tropeços no caminho', 'O dia 19',
    'O primeiro encontro', 'Músicas que me lembram você', 'Meu coração',
    'De A a Z: por que eu te amo', 'Você ganhou', 'Você me completa',
    'Nós em outro universo', 'Uma carta pra você', 'Fim?',
  ],

  antes: {
    eu: 'fotos/exemplo-1.svg', euLegenda: 'mini eu ♡',
    voce: 'fotos/exemplo-2.svg', voceLegenda: 'mini você ♡',
    nos: 'fotos/exemplo-3.svg', nosLegenda: 'nós ♡',
  },

  longe: {
    eu: 'Minha cidade', ela: 'Sua cidade', km: 1000,
    texto: [
      'A gente se conheceu em [onde/como].',
      'A primeira mensagem foi: "[escreva aqui]".',
      'Desde então, cada dia virou uma conversa que eu não queria que acabasse.',
    ],
  },

  tropecos: {
    intro: 'Nem sempre foi fácil…',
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
  },

  encontro: {
    etiqueta: 'me leva de volta pra esse dia',
    mapa: 'fotos/exemplo-mapa.svg',
    lugar: '[Nome do lugar]',
    fotos: ['fotos/exemplo-1.svg', 'fotos/exemplo-2.svg'],
  },

  musicas: {
    playlist: 'https://open.spotify.com/',
    // spotifyId: o código depois de /track/ no link da música
    faixas: [
      { spotifyId: '4cOdK2wGLETKBW3PvgPWqT', titulo: 'Música 1', artista: 'Artista', capa: 'fotos/exemplo-1.svg', frase: 'Por que essa me lembra você…' },
      { spotifyId: '4cOdK2wGLETKBW3PvgPWqT', titulo: 'Música 2', artista: 'Artista', capa: 'fotos/exemplo-2.svg', frase: 'Por que essa me lembra você…' },
      { spotifyId: '4cOdK2wGLETKBW3PvgPWqT', titulo: 'Música 3', artista: 'Artista', capa: 'fotos/exemplo-3.svg', frase: 'Por que essa me lembra você…' },
      { spotifyId: '4cOdK2wGLETKBW3PvgPWqT', titulo: 'Música 4', artista: 'Artista', capa: 'fotos/exemplo-1.svg', frase: 'Por que essa me lembra você…' },
      { spotifyId: '4cOdK2wGLETKBW3PvgPWqT', titulo: 'Música 5', artista: 'Artista', capa: 'fotos/exemplo-2.svg', frase: 'Por que essa me lembra você…' },
      { spotifyId: '4cOdK2wGLETKBW3PvgPWqT', titulo: 'Música 6', artista: 'Artista', capa: 'fotos/exemplo-3.svg', frase: 'Por que essa me lembra você…' },
    ],
  },

  coracao: {
    subtitulo: '(um diagrama)',
    dica: 'toque nas partes',
    // peso = tamanho da fatia (os pesos são somados)
    fatias: [
      { falso: 'comida', real: 'seu sorriso', peso: 1 },
      { falso: 'dormir', real: 'sua voz', peso: 1 },
      { falso: 'séries', real: 'nossos planos', peso: 1.2 },
      { falso: 'o resto', real: 'VOCÊ', peso: 6 },
    ],
  },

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
  },

  quebra: {
    foto: 'fotos/exemplo-3.svg',
    dica: 'toque em duas peças para trocar',
    frase: 'você me completa ♥',
  },

  universo: [
    { img: 'fotos/exemplo-1.svg', legenda: 'casal 1' },
    { img: 'fotos/exemplo-2.svg', legenda: 'casal 2' },
    { img: 'fotos/exemplo-3.svg', legenda: 'casal 3' },
    { img: 'fotos/exemplo-1.svg', legenda: 'casal 4' },
  ],

  carta: {
    dica: 'toque para abrir',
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
  },
};
