# Pichau — Reimaginação de UI/UX

Reimaginação conceitual completa da loja **Pichau**, construída em **Vanilla HTML, CSS e JavaScript** com foco em **hierarquia visual**, **conforto ocular em Dark Mode & White Mode**, **escaneabilidade de preço PIX** e jornada real de e-commerce de hardware.

**Demo:** rode localmente (veja abaixo). O deploy via GitHub Pages requer repositório público.

> *Nota: Projeto conceitual independente de estudo de UI/UX, sem vínculo comercial com a Pichau Informática.*

## Principais Evoluções de UI/UX

- **Comparativo Interativo "Antes × Depois" (`#/antes-depois`)**: slider interativo comparando a homepage original da Pichau com a reimaginação, acompanhado dos 4 pilares visuais do redesign.
- **Dark Mode real (*midnight slate*) + White Mode nativo**: alternância instantânea sem flash visual (`data-theme` persistido em `localStorage`), com logo oficial da Pichau adaptada automaticamente para ambos os temas.
- **Zero quadrados brancos**: todos os 40 produtos oficiais do catálogo Pichau tiveram o fundo branco removido com anti-aliasing suave, integrados em palcos radiais.
- **Hierarquia tipográfica e de preço**: destaque limpo para o preço no PIX (verde esmeralda com pill dedicada), preço original discreto e parcelamento em 12x com `tabular-nums`.
- **Navegação multi-página completa (Hash Router)**:
  - **Menu lateral de Departamentos** com acordeão de subcategorias e contagem real.
  - **Catálogo por Categoria com Paginação (`#/categoria/<slug>`)**: filtros por departamento, preço no PIX, marca, frete grátis, ofertas, ordenação, alternância grade/lista e paginação real.
  - **Configurador "Monte Seu PC" (`#/monte-seu-pc`)**: 8 etapas com compatibilidade automática de socket (AM5 / LGA1700), cálculo de consumo estimado em Watts vs. potência da fonte e montagem profissional grátis.
  - **Página de Produto — PDP (`#/produto/<id>`)**: especificações técnicas, simulador de frete por CEP, link oficial e itens relacionados.
  - **Checkout (`#/checkout`)**, **Minha Conta (`#/conta`)** e **Rastrear Pedido (`#/rastreio`)**: pedidos concluídos no checkout ficam salvos em `localStorage`, aparecem em **Meus Pedidos** e geram timeline de rastreio interativa (além do código de exemplo `#PCH-2026-8421`).
  - **Persistência total em `localStorage`**: carrinho, favoritos, cupom (`PICHAU5`), CEP/cidade, peças do Monte Seu PC, pedidos e conta visitante permanecem salvos entre reloads.
  - **Busca inteligente tolerante a acentos** e modais institucionais funcionais (*Nossas Lojas*, *Atendimento*, *Vendas Corporativas*, *App* e *Garantia/RMA*).
- **Pombo oficial & Mascote 3D da Pichau**: símbolo do pombo no favicon, header, footer, drawer, selos e marcas d'água, somado ao **pássaro mascote 3D gamer** no hero, banner do Monte Seu PC, configurador e newsletter.
- **Monte Seu PC turbinado**: estimativa de FPS ao vivo (1080p / 1440p / 4K), mais GPUs/gabinetes e botão **Compartilhar Setup** (URL `#/monte-seu-pc?cpu=..&gpu=..`).
- **PDP profunda**: tabela de especificações, avaliações com distribuição e formulário, e **comparador de produtos** (bandeja + modal).
- **Checkout PIX completo**: formulário do comprador, QR Code SVG gerado no cliente e Pix Copia e Cola.
- **Novas categorias**: **Energéticos Pichau** (Original, Maçã Verde, Zero, Protein Black Cherry Vice Edition e packs), Kit Upgrade, Gabinetes, Mousepads e Consoles & Games.

## Estrutura do Projeto

```text
├── index.html          # Estrutura semântica HTML5, Open Graph / Twitter Card, views e drawers
├── css/
│   └── styles.css      # Design system responsivo em Vanilla CSS (Dark Mode + White Mode)
├── js/
│   ├── data.js         # Catálogo oficial de 40 produtos, departamentos, presets e etapas do PC Builder
│   └── app.js          # Roteador hash, catálogo paginado, Monte Seu PC, conta, rastreio e localStorage
└── assets/pichau/      # Wordmarks oficiais, mascote 3D, fotos recortadas, Antes × Depois e card OG 1200×630
```

## Como Executar Localmente

Abra `index.html` usando qualquer servidor HTTP estático:

```bash
python3 -m http.server 8080
```
