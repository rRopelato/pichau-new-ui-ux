# Pichau — Reimaginação Conceitual de UI/UX

Reimaginação completa de interface e experiência do usuário para o e-commerce brasileiro de hardware **Pichau**, construída em **100% Vanilla HTML, CSS e JavaScript** (sem frameworks ou build steps), utilizando ativos oficiais da marca e foco em **hierarquia visual**, **conforto ocular (Dark & White Mode)** e **escaneabilidade de preço PIX**.

**Demo ao vivo:** [https://portfolio.ropelato.dev.br/pichau-new-ui-ux/](https://portfolio.ropelato.dev.br/pichau-new-ui-ux/)  
**Vídeos Showcase (48s com edição dinâmica):** [Full HD 1080p](demo/pichau-redesign-showcase-1080p.mp4) · [Web 720p](demo/pichau-redesign-showcase-720p.mp4)

> *Nota: Projeto conceitual independente de estudo de UI/UX, sem vínculo comercial com a Pichau Informática.*

---

## O Problema & Os 4 Pilares do Redesign

Lojas tradicionais de hardware frequentemente sofrem com excesso de banners promocionais concorrendo por atenção, fundos cinza-chumbo pesados, recortes brancos colados sobre fundos escuros e hierarquia de preço confusa. Esta reimaginação ataca esses pontos com quatro decisões centrais:

1. **Conforto ocular real (*Midnight Slate* + White Mode nativo):** substituição do fundo cinza `#222` por uma escala fria em *slate* (`#0B0F19` / `#131826`) com alternância instantânea para **White Mode** sem flash visual (`data-theme` persistido em `localStorage`) e wordmark oficial adaptada para ambos os temas.
2. **Zero quadrados brancos:** todos os **40 produtos oficiais** do catálogo Pichau tiveram o fundo branco removido com anti-aliasing suave em WebP transparente, pousando em palcos radiais integrados.
3. **Escaneabilidade de preço PIX:** destaque tipográfico em verde esmeralda (`tabular-nums`) com pill dedicada `no PIX`, preço original discreto e parcelamento em 12x subordinado.
4. **Identidade & Carisma de Marca:** presença calibrada do **pombo oficial da Pichau** (favicon, header, selos, marcas d'água) e do **mascote 3D gamer** no Hero, Monte Seu PC e Newsletter.

---

## Galeria do Case Study

### Comparativo Interativo Antes × Depois (`#/antes-depois`)
![Comparativo Antes e Depois](docs/screenshots/04-antes-depois.png)

### Home — Dark Mode (*Midnight Slate*) & White Mode Nativo
| Dark Mode | White Mode |
| :---: | :---: |
| ![Home Dark Mode](docs/screenshots/01-home-dark.png) | ![Home White Mode](docs/screenshots/02-home-light.png) |

### Monte Seu PC em 8 Etapas + Estimativa de FPS ao Vivo (`#/monte-seu-pc`)
![Monte Seu PC com Estimativa de FPS](docs/screenshots/05-monte-seu-pc-fps.png)

### Mobile `390px` + Drawer de Filtros + WCAG AA
<p align="center">
  <img src="docs/screenshots/06-mobile-390px.png" alt="Versão Mobile 390px — Energéticos Pichau" width="320" />
</p>

---

## Funcionalidades Implementadas

- **Catálogo de 40 Produtos Oficiais (`#/categoria/<slug>`):** filtros combinados por departamento, faixa de preço no PIX, marca, frete grátis, ofertas, ordenação, alternância grade/lista e paginação real — incluindo a categoria **Energéticos Pichau** (Original, Maçã Verde, Zero, Protein Black Cherry Vice Edition e packs), Kit Upgrade, Gabinetes, Mousepads e Consoles & Games.
- **Busca Inteligente Tolerante a Acentos:** normalização NFD + tratamento de hífens (`"placa mae"` encontra `"Placa-Mãe"`) com destaque `<mark>` nos resultados ao vivo.
- **Configurador "Monte Seu PC" (`#/monte-seu-pc`):** 8 etapas com trava automática de compatibilidade de socket (`AM5` / `LGA1700`), cálculo de consumo estimado em Watts vs. potência da fonte, **estimativa de FPS ao vivo** (1080p / 1440p / 4K em Valorant, CS2, Warzone e Cyberpunk 2077) e botão **Compartilhar Setup** via URL (`#/monte-seu-pc?cpu=...&gpu=...`).
- **Página de Produto — PDP (`#/produto/<id>`):** tabela técnica estruturada, simulador de frete por CEP, avaliações verificadas com formulário interativo e **Comparador de Produtos Lado a Lado** (até 3 itens com bandeja flutuante).
- **Checkout PIX Completo (`#/checkout`), Minha Conta (`#/conta`) e Rastreio (`#/rastreio`):** formulário com preenchimento demo em 1 clique, **QR Code PIX em SVG** gerado no cliente, *Pix Copia e Cola*, persistência total em `localStorage` (`pichau-store-v1`) e timeline interativa de rastreio.
- **Mobile & Acessibilidade (WCAG AA):** drawer deslizante de filtros em `<= 1080px`, barra de 8 etapas otimizada para toque (`scroll-snap`), link *Pular para o conteúdo*, `:focus-visible` de alto contraste e **focus trap** em todos os drawers e modais com retorno de foco no `Esc`.

---

## Roteiro Rápido de Demonstração (60–90s)

1. **Antes × Depois (`#/antes-depois`):** arraste o slider para mostrar o salto de hierarquia visual e conforto ocular.
2. **Home + White/Dark Mode:** alterne o tema no topo, destacando a adaptação da logo oficial, do mascote 3D e das 7 categorias rápidas (incluindo **Energéticos**).
3. **Busca & Catálogo:** digite `placa mae` na busca para mostrar a tolerância a acentos/hífen e navegue até **Energéticos Pichau** ou **Hardware** usando filtros e paginação.
4. **Monte Seu PC (`#/monte-seu-pc`):** monte um setup trocando entre **1080p / 1440p / 4K** no painel de FPS ao vivo e veja o medidor de Watts reagir.
5. **Checkout PIX:** adicione ao carrinho, aplique o cupom `PICHAU5`, use *"Preencher Dados Demo"* e conclua para gerar o **QR Code PIX** e acompanhar o pedido em **Rastrear Pedido**.

---

## Estrutura do Projeto

```text
├── index.html          # Estrutura semântica HTML5, Open Graph / Twitter Card, views e drawers
├── css/
│   └── styles.css      # Design system responsivo em Vanilla CSS (Dark/White Mode, Mobile & WCAG AA)
├── js/
│   ├── data.js         # Catálogo oficial de 40 produtos, departamentos, presets e etapas do PC Builder
│   └── app.js          # Roteador hash, catálogo paginado, Monte Seu PC, comparador, PIX QR e localStorage
├── assets/pichau/      # Wordmarks oficiais, mascote 3D, fotos recortadas, Antes × Depois e card OG 1200×630
├── docs/screenshots/   # Capturas em alta resolução utilizadas neste Case Study
└── demo/               # Vídeos showcase dinâmicos (1080p e 720p)
```

## Como Executar Localmente

Como o projeto é 100% estático, basta servir a pasta raiz com qualquer servidor HTTP local:

```bash
python3 -m http.server 8080
```
