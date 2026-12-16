# Redesign da Pichau (UI/UX)

Refiz a interface da Pichau do zero usando só **HTML, CSS e JavaScript puro** (sem framework e sem build step). A ideia nasceu de um incômodo real: o site atual tem banner demais brigando por atenção, fundo cinza pesado e um monte de foto de produto com quadrado branco colado em cima do dark mode.

Aqui eu tentei manter a identidade da loja, mas limpando a poluição visual e deixando a navegação e os preços no PIX muito mais fáceis de ler.

- **Demo:** [portfolio.ropelato.dev.br/pichau-new-ui-ux](https://portfolio.ropelato.dev.br/pichau-new-ui-ux/)
- **Vídeos:** [1080p](demo/pichau-redesign-showcase-1080p.mp4) · [720p](demo/pichau-redesign-showcase-720p.mp4)

*Projeto independente de estudo de UI/UX, sem vínculo com a Pichau Informática. **Todos os direitos reservados sobre o conceito visual, layout e código-fonte:** mesmo sendo um Case Study, não é permitida a cópia, reprodução ou uso comercial (inclusive pela própria Pichau) sem autorização prévia do autor (`@dev.ropelato` / `r.ropelato@proton.me`).*

---

## O que eu mudei (e por quê)

- **Dark mode de verdade + Light mode:** Troquei o `#222` chapado por tons de slate (`#0B0F19` / `#131826`) e fiz um tema claro nativo salvo no `localStorage` (`data-theme`) sem dar aquele flash branco ao recarregar. A logo também adapta entre os dois temas.
- **Fim dos quadrados brancos:** Recortei o fundo de todos os 40 produtos do catálogo e exportei em WebP transparente. Só isso já muda completamente a cara dos cards no tema escuro.
- **Hierarquia de preço focada no PIX:** Preço à vista em destaque com `tabular-nums` (pra alinhar os números direito), preço riscado discreto e parcelamento em 12x logo abaixo sem competir visualmente.
- **Identidade sem poluição:** Mantive o pombo da Pichau e o mascote 3D no Hero, no Monte Seu PC e na newsletter, mas sem transformar a home num panfleto.

---

## Telas

### Antes × Depois (`#/antes-depois`)
![Comparativo Antes e Depois](docs/screenshots/04-antes-depois.png)

### Home (Dark & Light Mode)
| Dark Mode | Light Mode |
| :---: | :---: |
| ![Home Dark Mode](docs/screenshots/01-home-dark.png) | ![Home Light Mode](docs/screenshots/02-home-light.png) |

### Monte Seu PC + Estimativa de FPS (`#/monte-seu-pc`)
![Monte Seu PC com Estimativa de FPS](docs/screenshots/05-monte-seu-pc-fps.png)

### Mobile (`390px`)
<p align="center">
  <img src="docs/screenshots/06-mobile-390px.png" alt="Versão Mobile 390px — Energéticos Pichau" width="320" />
</p>

---

## O que funciona no projeto

Não quis deixar só uma página estática bonitinha, então implementei os fluxos principais de um e-commerce:

- **Catálogo (`#/categoria/<slug>`):** 40 produtos oficiais (hardware, periféricos, kit upgrade, gabinetes, consoles e até a linha de Energéticos Pichau) com filtros combinados de preço no PIX, marca, frete grátis, ofertas, ordenação, grid/lista e paginação.
- **Busca tolerante a erros de acento/hífen:** Normalização NFD no JS, então buscar por `placa mae` acha `"Placa-Mãe"` e destaca o trecho com `<mark>`.
- **Monte Seu PC (`#/monte-seu-pc`):** 8 etapas com trava de compatibilidade de socket (`AM5` / `LGA1700`), cálculo estimado de consumo em Watts comparado com a fonte, estimativa de FPS ao vivo (1080p, 1440p e 4K em Valorant, CS2, Warzone e Cyberpunk 2077) e link compartilhável com o setup na URL (`#/monte-seu-pc?cpu=...&gpu=...`).
- **Página de produto (`#/produto/<id>`) e Comparador:** Ficha técnica, cálculo de frete por CEP, avaliações com envio funcional e comparador lado a lado de até 3 produtos.
- **Checkout PIX (`#/checkout`), Conta (`#/conta`) e Rastreio (`#/rastreio`):** Tem botão de preencher dados de teste em 1 clique, cupom `PICHAU5`, geração de QR Code PIX em SVG no próprio client, Copia e Cola e histórico salvo no `localStorage` (`pichau-store-v1`).
- **Mobile e Acessibilidade:** Drawer de filtros abaixo de `1080px`, etapas com `scroll-snap`, contraste WCAG AA, `:focus-visible` bem definido e focus trap nos modais/drawers devolvendo o foco ao apertar `Esc`.

### Coisas legais pra testar na demo

1. Arrastar o slider em `#/antes-depois` e alternar o tema no topo.
2. Buscar `placa mae` na barra de pesquisa ou filtrar a categoria de Energéticos.
3. Montar um PC em `#/monte-seu-pc` e alternar entre 1080p / 1440p / 4K pra ver o painel de FPS e o consumo em Watts mudando na hora.
4. Fechar um pedido fake no checkout usando o cupom `PICHAU5` e acompanhar depois em **Rastrear Pedido**.

---

## Estrutura

```text
├── index.html          # Markup HTML5, metatags OG/Twitter, views e drawers
├── css/
│   └── styles.css      # Todo o CSS (tokens de tema, responsivo e acessibilidade)
├── js/
│   ├── data.js         # Catálogo de 40 produtos, categorias, presets e etapas do PC Builder
│   └── app.js          # Roteador por hash, filtros, Monte Seu PC, comparador, QR PIX e localStorage
├── assets/pichau/      # Logos, mascote 3D, imagens recortadas em WebP e card OG
├── docs/screenshots/   # Prints usados aqui no README
└── demo/               # Vídeos em 1080p e 720p
```

## Rodando local

Como é tudo estático, só subir qualquer servidor HTTP na raiz:

```bash
python3 -m http.server 8080
```
