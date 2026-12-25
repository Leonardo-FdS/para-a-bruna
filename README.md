# para a Bruna ♥

Um livro animado. Começa com um envelope e um avião, passa por 13 capítulos (cada um com algo para ela fazer) e termina no plot twist "Capítulo 1 — 2027". Depois vem o **Volume 2**, com o futuro: apê em Timbó, pedido, casamento, Grécia, o shih-tzu, os filhos e os velhinhos.

## Como editar

- **Textos, músicas, datas e legendas:** tudo fica em [`conteudo.js`](conteudo.js). Troque o que está entre aspas e mantenha as vírgulas no fim das linhas.
- **Volume 2:** fica na parte `futuro:` do `conteudo.js` (anos, frases, data do casamento, mensagem do cartão-postal…).
- **Nomes proibidos dos filhos:** em `futuro.filhos.proibidos`. Maiúsculas e acentos não importam ("Kléber" barra "kleber").
- **Fotos:** coloque na pasta `fotos/` e escreva o caminho no `conteudo.js` (ex.: `'fotos/nos.jpg'`). Para o site abrir rápido no 4G, use fotos de até ~300 KB e com no máximo 1600 px no lado maior. O GitHub diferencia maiúsculas (`Foto.JPG` ≠ `foto.jpg`) e não mostra `.HEIC`.
- **Fotos e vídeos de vocês:** `fotos/*.jpg` são versões reduzidas dos originais (os originais `.jpeg` ficam fora do Git). Vídeo numa parada: é só pôr um `.mp4` em `foto:`; várias fotos: `fotos: [...]` abre em leque.
- **Volume 2 (o filme):** as fotos de `fotos/futuro/` são do [Unsplash](https://unsplash.com/license) (uso livre), escolhidas sem pessoas — vocês só aparecem nas fotos reais.
- **Músicas:** no Spotify, *Compartilhar → Copiar link da música*. O código depois de `/track/` (antes do `?`) vai em `spotifyId`.

## Ver no computador

Abra `index.html` no navegador.

- `index.html#p=5` abre direto no capítulo 5, sem a abertura (14 a 22 = Volume 2).
- `index.html#debug` mostra um painel de diagnóstico.
- Cada capítulo só libera a seta de "próxima" depois que ela interage; se travar, a seta aparece sozinha depois de 1 minuto.

`check.html` (ou `node check.js`) testa a lógica do calendário, dos jogos e dos nomes proibidos: tem que mostrar `OK`.

Arquivos: `efeitos.js` (avião, corações, sons, fogos), `script.js` (livro e volume 1), `futuro.js` (volume 2), `style.css`.
