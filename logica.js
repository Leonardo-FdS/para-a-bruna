// Funções puras: calendário, jogo da velha e quebra-cabeça.

// Células da grade do mês, semana começando no domingo; null = vazio.
function calendario(ano, mes) {
  const inicio = new Date(ano, mes - 1, 1).getDay();
  const dias = new Date(ano, mes, 0).getDate();
  return [...Array(inicio).fill(null), ...Array.from({ length: dias }, (_, i) => i + 1)];
}

const LINHAS = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

function vencedor(t) {
  for (const [a, b, c] of LINHAS) if (t[a] && t[a] === t[b] && t[a] === t[c]) return t[a];
  return t.every(Boolean) ? 'empate' : null;
}

const fecha = (t, i, s) => LINHAS.some(l => l.includes(i) && l.every(j => j === i || t[j] === s));

// Jogada do ✕ que deixa ela ganhar: nunca fecha linha de ✕ e evita bloquear o ♥.
// -1 = passa a vez (toda casa livre fecharia linha de ✕).
function jogadaBurra(t) {
  const livres = t.map((x, i) => x ? -1 : i).filter(i => i >= 0 && !fecha(t, i, '✕'));
  if (!livres.length) return -1;
  const naoBloqueia = livres.filter(i => !fecha(t, i, '♥'));
  const op = naoBloqueia.length ? naoBloqueia : livres;
  return op[Math.floor(Math.random() * op.length)];
}

function embaralhar(n) {
  let a;
  do {
    a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  } while (completo(a));
  return a;
}

function completo(ordem) { return ordem.every((p, i) => p === i); }

// Distância em linha reta (km) entre [lat, lon] e [lat, lon] — fórmula de haversine.
function distanciaKm([la1, lo1], [la2, lo2]) {
  const r = Math.PI / 180, a = Math.sin((la2 - la1) * r / 2) ** 2 +
    Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin((lo2 - lo1) * r / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.sqrt(a)));
}

// Nome da brincadeira dos filhos: compara sem acento, sem maiúsculas e sem espaços nas pontas.
const normaliza = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
function nomeProibido(nome, lista) {
  const n = normaliza(nome);
  return !!n && lista.some(p => normaliza(p) === n);
}

// Ponto da curva de Bézier quadrática a → c (controle) → b, em t ∈ [0, 1].
function pontoNaCurva(a, c, b, t) {
  const u = 1 - t;
  return [0, 1].map(k => +(u * u * a[k] + 2 * u * t * c[k] + t * t * b[k]).toFixed(2));
}

if (typeof module !== 'undefined') module.exports = { calendario, vencedor, jogadaBurra, embaralhar, completo, distanciaKm, nomeProibido, pontoNaCurva };
