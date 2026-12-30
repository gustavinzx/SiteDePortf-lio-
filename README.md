# Portfólio 3D — Giovanna Lobo (Exposição Interativa)

Experiência web em **Three.js + GSAP + Vite** que transforma o portfólio de fotografia e audiovisual de **Giovanna Lobo** (Brasília-DF) em uma exposição fotográfica 3D interativa, preservando o livro 3D original em `/livro/`.

## Como rodar localmente

```bash
npm install
npm run dev
```

Para gerar apenas as imagens otimizadas (`512px`, `1024px` e `1920px` em `.webp`):

```bash
npm run optimize
```

Para gerar o build de produção (`dist/`):

```bash
npm run build
npm run preview
```

## Como adicionar novas fotos ou vídeos

1. Adicione as novas imagens originais dentro da pasta correspondente em `assets/img/<categoria>/` (sem apagar os arquivos existentes).
2. Para novos vídeos, adicione o `.mp4` em `assets/videos/` e sua capa em `assets/videos/posters/<nome>.jpg`, depois registre o item no array `VIDEOS` em `src/data/conteudo.js`.
3. Execute `npm run optimize` (ou `npm run build`) para regenerar `public/optimized/` e `src/data/generated-media.json` automaticamente.
4. Para editar títulos, subtítulos, textos ou contatos, altere apenas `src/data/conteudo.js`.

## Estrutura principal

- `src/data/conteudo.js`: fonte única de verdade com perfil, capítulos, galerias e vídeos.
- `src/scene/GalleryScene.js`: cena Three.js, curva `CatmullRomCurve3`, salas temáticas, lazy-load e descarte (`.dispose()`) de texturas.
- `src/ui/GalleryUI.js`: navegação por scroll/teclado/toque, menu de capítulos, lightbox acessível, modal de vídeo e fallback 2D.
- `scripts/optimize-images.mjs`: pipeline automático com `sharp` que preserva os originais em `assets/img`.
- `public/livro/`: preservação integral do livro 3D original.

## Deploy no Netlify

O arquivo `netlify.toml` já está configurado:
- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Redirects:** `/livro` aponta para `/livro/index.html` preservando todas as páginas originais.
