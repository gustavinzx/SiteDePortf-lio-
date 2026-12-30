# ETAPA 0 — Análise do Repositório e Planejamento da Galeria 3D

**Branch de trabalho:** `feature/galeria-3d` (criada a partir da branch principal sem alterá-la)  
**Repositório:** `https://github.com/gustavinzx/SiteDePortf-lio-`  
**Site ao vivo:** `https://giovannaloboportfolio.netlify.app/`  
**Nível de certeza:** **Testado/Verificado em disco** (todo o inventário e leitura de código foram extraídos diretamente dos arquivos do repositório; a referência do site do Lovable foi descartada conforme sua instrução).

---

## 1. Inventário Real de Assets e Arquivos

Peso total do repositório (sem `.git`): **163,35 MB**.

| Pasta / Categoria | Arquivos Reais | Peso (MB) | Observações e Divergências |
| --- | --- | --- | --- |
| `assets/img/casamento/` | 22 `.jpg` + 22 `.webp` | 4,04 + 2,66 = **6,70** | `book.js` lista 21 fotos (`.jpg`); `casamento.html` lista 12. |
| `assets/img/retrato/` | 7 `.jpg` (sem `.webp`) | **14,51** | ~2 MB por foto em alta resolução; sem versão WebP otimizada. |
| `assets/img/intervencao/` | 17 `.jpg` + 17 `.webp` | 2,81 + 1,56 = **4,37** | `book.js` lista 17 (`.jpg`); `intervencao.html` lista 12. |
| `assets/img/redbull/` | 7 `.jpg` + 7 `.webp` | 0,72 + 0,38 = **1,10** | Pasta tem **7** fotos; `book.js` e `redbull.html` listam 6. |
| `assets/img/meskla/` | 27 `.jpg` + 22 `.webp` | 5,56 + 2,00 = **7,56** | 5 fotos `.jpg` estão sem par `.webp`; `meskla.html` lista 22. |
| `assets/img/capa-portfolio.jpg` | 1 `.jpg` | **3,17** | Imagem pesada para capa/loading inicial. |
| `assets/img/` (outros) | `sobre_giovanna.jpg`, `camera-glass.png`, `giovanna-3d-*`, `elementos/`, favicons | **~4,48** | Inclui `.svg`, `.ico`, `.png` e `.jpg`. |
| `assets/img/referencias/` | 6 `.jpg` + 2 `.txt` (`desc-frescatto.txt`, `desc-reltratos.txt`) | **0,85** | Referências visuais de glassmorphism e descrições dos vídeos. |
| `assets/videos/` | 9 `.mp4` + 9 `.jpg` (posters) | 120,02 + 1,21 = **121,23** | `frescatto-2.mp4` (28,66 MB), `frescatto-1.mp4` (24,57 MB), `social-0729.mp4` (19,98 MB), `natal-up.mp4` (13,32 MB), `reltratos-2.mp4` (13,27 MB). |
| Código fonte raiz + `assets/css` + `assets/js` | 9 `.html`, 6 `.css`, 4 `.js`, `robots.txt`, `sitemap.xml`, `README.md` | **~0,18** | Sem `package.json`, sem bundler e sem `netlify.toml`. |

---

## 2. Análise do Site Atual

### Identidade Visual Extraída (`book.css` e `global.css`)
- **Paleta real:**
  - Fundo escuro base: `#240a38` / `#180526` e gradiente `#250b3d → #56165e → #852063`
  - Acentos roxo/rosa: `#ec4899` (pink), `#a855f7` / `#c084fc` (purple), `#f472b6` / `#ff4da6`, `#ffb3c6` (rosa claro), `#5c0a35` (vinho)
  - Texto editorial sobre vidro: `#1a0c26` (primário), `#4a355e` (secundário)
- **Tipografia:** `Great Vibes` (assinatura `Giovanna Lobo`), `Cormorant Garamond` / `Bodoni Moda` / `EB Garamond` (títulos e editorial), `Plus Jakarta Sans` (UI).
- **Textura:** efeito sutil de grão analógico (`opacity: 0.04` via SVG noise em `global.css`).

### Pontos Fortes
- Identidade visual marcante (glassmorphism roxo/rosa + assinatura `Great Vibes`), com cara autoral e coerente com a marca da Giovanna.
- Textos editoriais, biografia, citações, contatos (WhatsApp `https://wa.me/5561994088137`, Instagram `@pictures_gl`, e-mail `giovannaloboav@gmail.com`) e descrições dos projetos já bem definidos.
- Acessibilidade já iniciada no `lightbox.js` (focus trap, navegação por teclado, `aria-label`).

### Pontos Fracos / Problemas Identificados
- **Peso excessivo para mobile/4G:** `book.js` referencia arquivos `.jpg` originais (incluindo `retrato/` com ~2 MB/foto e `capa-portfolio.jpg` com 3,17 MB) em vez de versões otimizadas.
- **Vídeos pesados sem streaming/compressão leve:** 120 MB em `.mp4` brutos no repositório (risco para limites de bundle/deploy no Netlify e carregamento lento).
- **Tailwind via CDN (`cdn.tailwindcss.com`)** em `index.html` (bloqueia renderização e não é recomendado para produção).
- **Inconsistência de conteúdo:** contagens diferentes entre pastas, páginas HTML isoladas e `book.js` (ex.: `redbull` tem 7 fotos na pasta e 6 listadas; `casamento` tem 22 e 21 listadas).
- **SEO incompleto:** `sitemap.xml` não lista `retrato.html` nem `videos.html`, e falta Schema.org (`Person` / `ProfessionalService`) e Open Graph completo com imagem leve.
- **Referência do Lovable:** descartada a seu pedido; seguiremos 100% com a identidade e conteúdo do site atual + a nova exposição 3D.

---

## 3. O que Será Reaproveitado vs. Reescrito

| Item | Decisão | Justificativa |
| --- | --- | --- |
| Livro 3D atual + páginas HTML existentes | **Reaproveitado em `/livro`** | Preserva integralmente o modo alternativo sem quebrar nada. |
| Fotos e vídeos originais em `assets/` | **Preservados intactos** | Originais nunca são sobrescritos; geraremos versões otimizadas (`512`, `1024`, `2048` em WebP/AVIF) em nova pasta de build/otimização. |
| Textos, citações, contatos e paleta roxo/rosa | **Reaproveitados** | Mantém a essência editorial da marca Giovanna Lobo. |
| Estrutura de dados de capítulos (`book.js`) | **Reescrita em `conteudo.js` único** | Fonte única de verdade para galeria 3D, fallback HTML e SEO, corrigindo contagens (ex.: Red Bull 7 fotos, Casamento 22). |
| Motor de experiência 3D e carregamento | **Novo (Three.js + GSAP)** | Substitui a limitação de CSS 3D por exposição espacial com lazy-load por sala, `dispose()` de texturas distantes e modo leve automático. |

---

## 4. Riscos Técnicos e Trade-offs

1. **Limite de memória WebGL no iOS Safari (Crítico):** carregar muitas texturas 2048px simultaneamente fecha a aba no iPhone. *Mitigação:* carregar textura baixa (512px) por sala próxima, subir para 1024/2048px apenas no quadro em foco/lightbox e executar `.dispose()` nas salas distantes + cap `devicePixelRatio` (`<= 2` desktop, `<= 1.5` mobile).
2. **Peso dos vídeos (120 MB) no repositório e Netlify:** manter vídeos pesados no bundle de deploy pode estourar limites ou deixar o preview lento. *Mitigação:* comprimir cópias leves para web (`720p` H.264/WebM) ou usar `preload="none"` com `poster` leve e reprodução sob demanda.
3. **Pós-processamento (Bloom/Vinheta):** melhora o clima de galeria, mas dobra o custo de GPU em celulares intermediários. *Trade-off:* ativar apenas em GPUs com boa taxa de quadros e desligar automaticamente no **modo leve** / `prefers-reduced-motion`.

---

## 5. Proposta de Stack (para aprovação)

- **Build & Dev:** **Vite** (vanilla JS, zero React — mais leve, bundle menor e controle direto do loop `requestAnimationFrame` do Three.js).
- **Motor 3D:** **Three.js** (vanilla).
- **Câmera & Scroll:** **GSAP + ScrollTrigger** guiando a câmera por uma `CatmullRomCurve3` com inércia suave, integrado a âncoras (`#casamento`, `#retrato`...) e menu fixo.
- **Otimização de Imagens:** Script Node com **`sharp`** gerando WebP/AVIF em 3 resoluções (`512`, `1024`, `2048`) a partir de `assets/img/` sem alterar os originais.
- **Deploy:** **Netlify** (`vite build` → `dist`), mantendo `/livro` acessível via cópia estática na pasta `public/livro` (ou rota dedicada no `netlify.toml`).

> **Próximo passo:** Confirme se aprova a análise e a stack proposta (**Vite + Three.js + GSAP/ScrollTrigger + `sharp`**) para eu iniciar a **ETAPA 1 (Base técnica)**.
