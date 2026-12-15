# Pichau — Redesign de UI/UX

Reimaginação conceitual da homepage da **Pichau**, construída com foco em **hierarquia visual**, **conforto ocular em dark mode**, **escaneabilidade** e **performance**.

## Principais Evoluções de UI/UX

- **Dark Mode confortável**: substituição do cinza chapado e cards brancos gritantes por superfícies em *midnight slate* (`#0A0D16` / `#121726`) com bordas sutis e fotografia de estúdio escuro integrada.
- **Hierarquia tipográfica e de preço**: destaque limpo e escaneável para o preço no PIX (verde esmeralda com pill dedicada), preço original riscado discreto e parcelamento em 12x com `tabular-nums`.
- **Navegação limpa sem poluição**: barra utilitária superior compacta, cabeçalho unificado com busca inteligente e autocomplete em tempo real, e sub-navegação com destaque para o **Monte seu PC**.
- **Interatividade real de e-commerce**:
  - Carrossel hero com múltiplos slides e controles de navegação.
  - Cronômetro ao vivo em **Ofertas do Dia**.
  - Filtros rápidos por categoria + ordenação no catálogo.
  - Modal de **Detalhes Rápidos (Quick View)** com especificações técnicas.
  - **Carrinho lateral (Drawer)** com barra de progresso para Frete Grátis, controle de quantidade, cálculo automático de PIX vs. 12x e cupom funcional (`PICHAU5`).
  - **Favoritos** sincronizados com badge no cabeçalho.
  - **Configurador "Monte seu PC"** interativo com presets de performance (1080p, 1440p, 4K) e seleção peça a peça com cálculo em tempo real.
  - Seletor de **CEP / Localidade** refletido no topo e nos prazos.

## Estrutura do Projeto

```text
├── index.html          # Estrutura semântica HTML5, modais e drawers
├── css/
│   └── styles.css      # Design system em Vanilla CSS responsivo
├── js/
│   ├── data.js         # Catálogo de produtos, ofertas, presets e peças do PC Builder
│   └── app.js          # Lógica interativa da vitrine, busca, carrinho e configurador
└── assets/pichau/      # Logo SVG oficial + fotos oficiais do catálogo Pichau recortadas para dark mode
```

## Como Executar Localmente

Abra `index.html` usando qualquer servidor HTTP estático:

```bash
python3 -m http.server 8080
```
