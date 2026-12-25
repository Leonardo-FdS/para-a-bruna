// Verificação da lógica. Rode `node check.js` ou abra check.html.
(() => {
const L = typeof require !== 'undefined' ? require('./logica.js') : window;
const { calendario, vencedor, jogadaBurra, embaralhar, completo, distanciaKm } = L;
let ok = 0, falhas = [];
const assert = (c, msg) => c ? ok++ : falhas.push(msg || new Error().stack.split('\n')[2]);

const c = calendario(2026, 12);
assert(c.indexOf(1) === 2, '1/12/2026 é terça');
assert(c.indexOf(19) % 7 === 6, '19/12/2026 é sábado');
assert(c.filter(x => x).length === 31, 'dezembro tem 31 dias');
assert(vencedor(['♥','♥','♥','','','','','','']) === '♥', 'linha de ♥');
assert(vencedor(['♥','✕','♥','♥','✕','✕','✕','♥','♥']) === 'empate', 'empate');
assert(vencedor(Array(9).fill('')) === null, 'vazio');
assert(jogadaBurra(['♥','♥','','','✕','','','','']) !== 2, 'não bloqueia quando há alternativa');
assert(jogadaBurra(['✕','✕','','♥','♥','','','','♥']) !== 2, 'nunca fecha linha de ✕');
for (let k = 0; k < 200; k++) {
  const t = Array(9).fill(''); let v = null;
  while (!v) {
    const livres = t.map((x, i) => x ? -1 : i).filter(i => i >= 0);
    t[livres[Math.floor(Math.random() * livres.length)]] = '♥';
    if ((v = vencedor(t))) break;
    const j = jogadaBurra(t); if (j >= 0) t[j] = '✕'; v = vencedor(t);
  }
  assert(v !== '✕', 'o ✕ venceu uma partida');
}
for (let k = 0; k < 200; k++) assert(embaralhar(9).join() !== '0,1,2,3,4,5,6,7,8', 'embaralhar devolveu resolvido');
assert(embaralhar(9).slice().sort().join() === '0,1,2,3,4,5,6,7,8', 'embaralhar é permutação');
assert(completo([0,1,2,3,4,5,6,7,8]) && !completo([1,0,2,3,4,5,6,7,8]), 'completo');

// Timbó/SC → Penha, São Paulo/SP: ~455 km em linha reta
const d = distanciaKm([-26.8233, -49.2717], [-23.5290, -46.5420]);
assert(d > 440 && d < 470, 'distância Timbó–Penha ~455 km, deu ' + d);
assert(distanciaKm([-23.5, -46.5], [-23.5, -46.5]) === 0, 'mesmo ponto = 0');

const res = falhas.length ? `FALHOU ${falhas.length}: ${[...new Set(falhas)].join(' | ')}` : `OK ${ok}/${ok}`;
if (typeof document !== 'undefined') document.body.textContent = res;
console.log(res);
if (falhas.length && typeof process !== 'undefined') process.exit(1);
})();
