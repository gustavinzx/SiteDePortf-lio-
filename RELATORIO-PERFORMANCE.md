# Relatório de Performance e Otimização — Galeria 3D

## 1. Comparativo de Assets (Antes vs. Depois)

| Métrica | Antes (Originais) | Depois (Pipeline `sharp` + Lazy-Load) |
| :--- | :--- | :--- |
| **Imagens em `assets/img/`** | **42,95 MB** (incluindo `retrato/` com 14,51 MB só em JPG sem WebP e `capa-portfolio.jpg` com 3,17 MB) | **15,75 MB** no total somando **todas as 3 resoluções** (`512`, `1024`, `1920`) em `.webp` |
| **Carregamento inicial na cena 3D** | Todas as imagens carregadas diretamente ou via CDN | Apenas **Capa + Sobre Mim** pré-carregados na barra inicial; demais salas carregam sob demanda (`w512` -> `w1024`) |
| **Gestão de memória WebGL** | Sem descarte de texturas | Texturas de salas distantes (`> 54` unidades) sofrem `.dispose()` automático para evitar estouro de memória no iOS Safari |
| **DPR (Pixel Ratio)** | Sem limite explícito | Limitado a `<= 2` no desktop e `<= 1.5` no celular (`<= 1.25` no Modo Leve) |
| **Modo Leve e Acessibilidade** | Não havia | Detecção automática de CPU/RAM baixas ou `prefers-reduced-motion`, botão manual **Modo Leve**, **Modo Lista 2D** e fallback HTML semântico |

## 2. Resultado do Build de Produção (`npm run build`)

Executado em `vite v6.4.6`:
- `dist/index.html`: `9.90 kB` (`3.10 kB` gzip)
- `dist/assets/index-*.css`: `8.97 kB` (`2.75 kB` gzip)
- `dist/assets/index-*.js`: `50.81 kB` (`13.19 kB` gzip)
- `dist/assets/gsap-*.js`: `70.90 kB` (`27.95 kB` gzip)
- `dist/assets/three-*.js`: `481.45 kB` (`120.64 kB` gzip)

## 3. Observações e Próximos Testes Recomendados

- **Testado:** pipeline de imagens (`sharp`), build de produção (`vite build`), e verificação HTTP 200 em `vite preview` para `/`, `/livro/`, `/optimized/featured/capa-1024.webp`, `/robots.txt` e `/sitemap.xml`.
- **Não testado neste ambiente:** pontuação ao vivo do Lighthouse em rede 4G simulada e teste físico em iPhone Safari (recomenda-se validar na URL de preview de branch do Netlify antes de aprovar produção).
