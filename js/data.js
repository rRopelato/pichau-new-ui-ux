/* ==========================================================================
   Pichau Redesign — Full Multi-Page Catalog, Department Tree & PC Builder Data
   All product photography sourced from official media.pichau.com.br assets
   ========================================================================== */

window.PICHAU_DATA = {
  // Department Tree for Left Accordion Drawer & Breadcrumbs
  departments: [
    {
      slug: 'hardware',
      label: 'Hardware',
      icon: 'cpu',
      subcategories: [
        { slug: 'gpu', label: 'Placas de Vídeo' },
        { slug: 'cpu', label: 'Processadores' },
        { slug: 'kit-upgrade', label: 'Kit Upgrade' },
        { slug: 'mobo', label: 'Placas-Mãe' },
        { slug: 'ram', label: 'Memórias RAM' },
        { slug: 'ssd', label: 'SSDs & Armazenamento' },
        { slug: 'cooler', label: 'Coolers & Water Coolers' },
        { slug: 'psu', label: 'Fontes de Alimentação' },
        { slug: 'cases', label: 'Gabinetes Gamer' }
      ]
    },
    {
      slug: 'peripherals',
      label: 'Periféricos',
      icon: 'keyboard',
      subcategories: [
        { slug: 'peripherals', label: 'Todos os Periféricos' },
        { slug: 'keyboard', label: 'Teclados Mecânicos' },
        { slug: 'mouse', label: 'Mouses Gamer' },
        { slug: 'headset', label: 'Headsets Gamer' },
        { slug: 'mousepads', label: 'Mousepads Gamer' }
      ]
    },
    {
      slug: 'pcs',
      label: 'Computadores',
      icon: 'pc',
      subcategories: [
        { slug: 'pcs', label: 'PCs Gamer Prontos' },
        { slug: 'pcs-pro', label: 'Alta Performance 1440p / 4K' }
      ]
    },
    {
      slug: 'monitors',
      label: 'Monitores',
      icon: 'monitor',
      subcategories: [
        { slug: 'monitors', label: 'Monitores Gamer 165Hz / 240Hz' }
      ]
    },
    {
      slug: 'consoles',
      label: 'Consoles & Games',
      icon: 'gamepad',
      subcategories: [
        { slug: 'consoles', label: 'Consoles PS5 & Controles' }
      ]
    },
    {
      slug: 'chairs',
      label: 'Cadeiras e Mesas Gamer',
      icon: 'chair',
      subcategories: [
        { slug: 'chairs', label: 'Cadeiras Gamer Pichau' }
      ]
    },
    {
      slug: 'notebooks',
      label: 'Notebooks e Portáteis',
      icon: 'laptop',
      subcategories: [
        { slug: 'notebooks', label: 'Notebooks Gamer RTX' }
      ]
    },
    {
      slug: 'ofertas',
      label: 'Super Ofertas',
      icon: 'flame',
      subcategories: []
    }
  ],

  categoryLabels: {
    all: 'Todos os Produtos',
    hardware: 'Hardware',
    gpu: 'Placas de Vídeo',
    cpu: 'Processadores',
    'kit-upgrade': 'Kit Upgrade',
    mobo: 'Placas-Mãe',
    ram: 'Memórias RAM',
    ssd: 'SSDs & Armazenamento',
    cooler: 'Coolers & Water Coolers',
    psu: 'Fontes de Alimentação',
    cases: 'Gabinetes Gamer',
    peripherals: 'Periféricos',
    keyboard: 'Teclados Mecânicos',
    mouse: 'Mouses Gamer',
    headset: 'Headsets Gamer',
    mousepads: 'Mousepads Gamer',
    consoles: 'Consoles & Games',
    pcs: 'PCs Gamer Prontos',
    'pcs-pro': 'PCs Alta Performance',
    monitors: 'Monitores Gamer',
    chairs: 'Cadeiras Gamer',
    notebooks: 'Notebooks Gamer',
    ofertas: 'Super Ofertas do Dia'
  },

  // 21 Official Pichau Catalog Products
  products: [
    // --- 4 Ofertas do Dia ---
    {
      id: 'asus-rtx-4070-ti-super',
      title: 'Placa de Vídeo ASUS ProArt GeForce RTX 4070 Ti Super OC 16GB',
      brand: 'ASUS',
      category: 'gpu',
      department: 'hardware',
      subtags: ['gpu', 'hardware', 'ofertas'],
      categoryLabel: 'Placas de Vídeo',
      dailyDeal: true,
      freeShipping: true,
      badge: { text: '15% OFF', type: 'discount' },
      rating: 4.9,
      reviews: 184,
      oldPrice: 6299.99,
      pixPrice: 5299.90,
      installmentPrice: 519.65,
      installments: 12,
      sku: 'PROART-RTX4070TIS-O16G',
      stock: 14,
      image: 'assets/pichau/gpu_proart_4070tis.webp',
      pichauUrl: 'https://www.pichau.com.br/placa-de-video-asus-geforce-rtx-4070-ti-super-proart-oc-16gb-gddr6x-256-bits-proart-rtx4070tis-o16g',
      specs: [
        '16GB GDDR6X • Interface 256-bit • 8448 Núcleos CUDA',
        'Arquitetura NVIDIA Ada Lovelace com DLSS 3.5',
        'Sistema Triple Fan Axial-tech silencioso de 2.5 slots',
        'Garantia nacional oficial de 36 meses'
      ]
    },
    {
      id: 'amd-ryzen-7-7800x3d',
      title: 'Processador AMD Ryzen 7 7800X3D, 4.2GHz (5.0GHz Turbo), AM5',
      brand: 'AMD',
      category: 'cpu',
      department: 'hardware',
      subtags: ['cpu', 'hardware', 'ofertas'],
      categoryLabel: 'Processadores',
      dailyDeal: true,
      freeShipping: true,
      badge: { text: 'Oferta', type: 'offer' },
      rating: 4.9,
      reviews: 312,
      oldPrice: 3299.99,
      pixPrice: 2699.90,
      installmentPrice: 274.99,
      installments: 12,
      sku: '100-100000910WOF',
      stock: 22,
      image: 'assets/pichau/cpu_ryzen7_7800x3d.webp',
      pichauUrl: 'https://www.pichau.com.br/processador-amd-ryzen-7-7800x3d-8-core-16-threads-4-2ghz-5-0ghzturbo-cache-104mb-am5-100-100000910wof',
      specs: [
        '8 Núcleos / 16 Threads • Socket AM5',
        'Tecnologia AMD 3D V-Cache™ com 104MB Cache Total',
        'Clock Boost de até 5.0GHz • TDP 120W',
        'Referência absoluta em FPS para jogos competitivos'
      ]
    },
    {
      id: 'monitor-pichau-centauri-27',
      title: 'Monitor Gamer Pichau Centauri Pulse 27", IPS, QHD, 165Hz, 1ms',
      brand: 'Pichau',
      category: 'monitors',
      department: 'monitors',
      subtags: ['monitors', 'ofertas'],
      categoryLabel: 'Monitores',
      dailyDeal: true,
      freeShipping: true,
      badge: { text: 'Frete Grátis', type: 'shipping' },
      rating: 4.8,
      reviews: 95,
      oldPrice: 1899.99,
      pixPrice: 1499.90,
      installmentPrice: 146.92,
      installments: 12,
      sku: 'PG-CRPLS27-BL01',
      stock: 31,
      image: 'assets/pichau/monitor_centauri_165.webp',
      pichauUrl: 'https://www.pichau.com.br/monitor-gamer-pichau-centauri-pulse-27-27-pol-ips-2k-165hz-1ms-freesync-hdmi-dp-pg-crpls27-bl01',
      specs: [
        'Painel IPS 27" QHD (2560 x 1440) com 100% sRGB e 92% DCI-P3',
        'Taxa de atualização 165Hz e tempo de resposta 1ms',
        'Compatível com FreeSync • Suporte ajustável de altura',
        'Entradas: 2x HDMI 2.0 + 2x DisplayPort 1.4'
      ]
    },
    {
      id: 'pc-pichau-apollo-i7',
      title: 'PC Gamer Pichau Highflyer, Intel i7-14700F, RTX 4060, 32GB DDR5',
      brand: 'Pichau',
      category: 'pcs',
      department: 'pcs',
      subtags: ['pcs', 'pcs-pro', 'ofertas'],
      categoryLabel: 'PCs Prontos',
      dailyDeal: true,
      freeShipping: true,
      badge: { text: 'Mais Vendido', type: 'bestseller' },
      rating: 4.8,
      reviews: 67,
      oldPrice: 6999.90,
      pixPrice: 5999.90,
      installmentPrice: 588.23,
      installments: 12,
      sku: 'PCH-HIGHFLYER-14700',
      stock: 9,
      image: 'assets/pichau/pc_cv450.webp',
      pichauUrl: 'https://www.pichau.com.br/computadores/pichau-gamer',
      specs: [
        'Intel Core i7-14700F (20 núcleos) + Water Cooler 240mm ARGB',
        'GeForce RTX 4060 8GB GDDR6 com DLSS 3',
        '32GB DDR5 5600MHz + SSD NVMe 1TB PCIe 4.0',
        'Montado, testado e com cable management profissional'
      ]
    },

    // --- Hardware & Componentes ---
    {
      id: 'asus-dual-rtx-4070-ti-super',
      title: 'Placa de Vídeo ASUS GeForce RTX 4070 Ti Super Dual OC 16GB',
      brand: 'ASUS',
      category: 'gpu',
      department: 'hardware',
      subtags: ['gpu', 'hardware', 'ofertas'],
      categoryLabel: 'Placas de Vídeo',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: 'Oferta', type: 'offer' },
      rating: 4.8,
      reviews: 163,
      oldPrice: 5799.90,
      pixPrice: 4899.90,
      installmentPrice: 480.38,
      installments: 12,
      sku: 'DUAL-RTX4070TIS-O16G',
      stock: 11,
      image: 'assets/pichau/gpu_dual_4070tis.webp',
      pichauUrl: 'https://www.pichau.com.br/placa-de-video-asus-geforce-rtx-4070-ti-super-dual-oc-edition-16gb-gddr6x-256-bit-dual-rtx4070tis-o16g',
      specs: [
        '16GB GDDR6X 256-bit • Clock Boost até 2655 MHz (Modo OC)',
        'Ventoinhas Axial-tech duplas com design de 2.56 slots',
        'NVIDIA DLSS 3 com Frame Generation e Ray Tracing Gen 3',
        '1x HDMI 2.1a + 3x DisplayPort 1.4a'
      ]
    },
    {
      id: 'intel-core-i7-14700',
      title: 'Processador Intel Core i7-14700, 20-Core, 28-Threads, 5.4GHz, LGA1700',
      brand: 'Intel',
      category: 'cpu',
      department: 'hardware',
      subtags: ['cpu', 'hardware'],
      categoryLabel: 'Processadores',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: '10% OFF', type: 'discount' },
      rating: 4.9,
      reviews: 129,
      oldPrice: 2599.90,
      pixPrice: 2299.90,
      installmentPrice: 225.48,
      installments: 12,
      sku: 'BX8071514700',
      stock: 18,
      image: 'assets/pichau/cpu_intel_i7.webp',
      pichauUrl: 'https://www.pichau.com.br/processador-intel-core-i7-14700-20-core-28-threads-2-1ghz-5-4ghz-turbo-cache-33mb-lga1700-bx8071514700',
      specs: [
        '20 Núcleos (8 P-Cores + 12 E-Cores) / 28 Threads',
        'Turbo Boost até 5.4GHz • 33MB Intel Smart Cache',
        'Compatível com DDR5 e DDR4 • Socket LGA1700',
        'Ideal para games, streaming e produtividade pesada'
      ]
    },
    {
      id: 'amd-ryzen-5-7600',
      title: 'Processador AMD Ryzen 5 7600, 6-Core, 12-Threads, 5.1GHz, AM5',
      brand: 'AMD',
      category: 'cpu',
      department: 'hardware',
      subtags: ['cpu', 'hardware', 'ofertas'],
      categoryLabel: 'Processadores',
      dailyDeal: false,
      freeShipping: false,
      badge: { text: 'Custo-Benefício', type: 'bestseller' },
      rating: 4.9,
      reviews: 274,
      oldPrice: 1599.90,
      pixPrice: 1299.90,
      installmentPrice: 127.44,
      installments: 12,
      sku: '100-100001015BOX',
      stock: 41,
      image: 'assets/pichau/cpu_ryzen5.webp',
      pichauUrl: 'https://www.pichau.com.br/hardware/processadores/amd',
      specs: [
        '6 Núcleos / 12 Threads • Arquitetura Zen 4 AM5',
        'Clock Boost de até 5.1GHz • TDP eficiente de 65W',
        'Suporte nativo a DDR5 e PCIe 5.0',
        'Acompanha cooler Wraith Stealth na caixa'
      ]
    },
    {
      id: 'mobo-asus-tuf-b650m-wifi',
      title: 'Placa-Mãe ASUS TUF Gaming B650M-E WIFI, DDR5, Socket AM5, M-ATX',
      brand: 'ASUS',
      category: 'mobo',
      department: 'hardware',
      subtags: ['mobo', 'hardware'],
      categoryLabel: 'Placas-Mãe',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: 'Wi-Fi 6', type: 'shipping' },
      rating: 4.9,
      reviews: 156,
      oldPrice: 1549.90,
      pixPrice: 1299.90,
      installmentPrice: 127.44,
      installments: 12,
      sku: 'TUF-GAMING-B650M-E-WIFI',
      stock: 19,
      image: 'assets/pichau/mobo_asus_b650m.webp',
      pichauUrl: 'https://www.pichau.com.br/placa-mae-asus-tuf-gaming-b650m-e-wifi-ddr5-socket-amd-am5-m-atx-chipset-amd-b650-tuf-gaming-b650m-e-wifi',
      specs: [
        'Socket AMD AM5 pronto para Ryzen 7000 e 9000',
        '4x Slots DDR5 até 192GB • Suporte M.2 PCIe 5.0',
        'Wi-Fi 6 integrado + Ethernet 2.5Gb Realtek',
        'Componentes de grau militar TUF e dissipadores VRM'
      ]
    },
    {
      id: 'mobo-gigabyte-b760m-wifi',
      title: 'Placa-Mãe Gigabyte B760M Gaming AC, Wi-Fi, DDR5, LGA1700',
      brand: 'Gigabyte',
      category: 'mobo',
      department: 'hardware',
      subtags: ['mobo', 'hardware'],
      categoryLabel: 'Placas-Mãe',
      dailyDeal: false,
      freeShipping: false,
      badge: { text: 'Oferta', type: 'offer' },
      rating: 4.7,
      reviews: 82,
      oldPrice: 1299.90,
      pixPrice: 1049.90,
      installmentPrice: 102.93,
      installments: 12,
      sku: 'B760M-GAMING-AC',
      stock: 16,
      image: 'assets/pichau/mobo_giga_b760m.webp',
      pichauUrl: 'https://www.pichau.com.br/placa-mae-gigabyte-b760m-gaming-ac-wifi-ddr5-lga1700-atx-socket-intel-b760m-b760m-gaming-ac',
      specs: [
        'Socket Intel LGA1700 (12ª, 13ª e 14ª Geração)',
        'Suporte a memórias DDR5 XMP e 2x M.2 NVMe PCIe 4.0',
        'Wi-Fi + Bluetooth integrados + LAN 2.5GbE',
        'VRM digital híbrido 6+2+1 fases com dissipador estendido'
      ]
    },
    {
      id: 'memoria-tforce-delta-ddr5-32gb',
      title: 'Memória Team Group T-Force Delta RGB, 32GB DDR5, 6000MHz, Preta',
      brand: 'Team Group',
      category: 'ram',
      department: 'hardware',
      subtags: ['ram', 'hardware', 'ofertas'],
      categoryLabel: 'Memórias RAM',
      dailyDeal: false,
      freeShipping: false,
      badge: { text: '18% OFF', type: 'discount' },
      rating: 4.9,
      reviews: 112,
      oldPrice: 1099.90,
      pixPrice: 879.90,
      installmentPrice: 86.26,
      installments: 12,
      sku: 'FF7D532G6000HC38J01',
      stock: 27,
      image: 'assets/pichau/ram_delta_ddr5.webp',
      pichauUrl: 'https://www.pichau.com.br/memoria-team-group-delta-a-rgb-32gb-1x32gb-ddr5-6000mhz-cl38-preto-ff7d532g6000hc38j01',
      specs: [
        '32GB DDR5 6000MHz com suporte a AMD EXPO e Intel XMP 3.0',
        'Iluminação RGB ultra-ampla de 120° sincronizável',
        'PMIC integrado com dissipação térmica otimizada',
        'Modelo oficial FF7D532G6000HC38J01'
      ]
    },
    {
      id: 'ssd-kingston-nv2-1tb',
      title: 'SSD Kingston NV2, 1TB, M.2 2280, PCIe 4.0 NVMe, Leitura 3500MB/s',
      brand: 'Kingston',
      category: 'ssd',
      department: 'hardware',
      subtags: ['ssd', 'hardware'],
      categoryLabel: 'SSDs & Armazenamento',
      dailyDeal: false,
      freeShipping: false,
      badge: { text: 'Mais Vendido', type: 'bestseller' },
      rating: 4.9,
      reviews: 498,
      oldPrice: 499.90,
      pixPrice: 389.90,
      installmentPrice: 38.22,
      installments: 12,
      sku: 'SNV2S-1000G',
      stock: 85,
      image: 'assets/pichau/ssd_kingston_nv2.webp',
      pichauUrl: 'https://www.pichau.com.br/ssd-kingston-nv2-1tb-m-2-2280-pcie-nvme-leitura-3500mb-s-gravacao-2100mb-s-snv2s-1000g',
      specs: [
        'Capacidade 1TB no formato compacto M.2 2280',
        'Interface NVMe PCIe 4.0 x4 com leitura até 3.500 MB/s',
        'Baixo consumo de energia e aquecimento reduzido',
        'Garantia oficial Kingston de 36 meses'
      ]
    },
    {
      id: 'cooler-pichau-aqua-240x',
      title: 'Water Cooler Pichau Aqua 240X, ARGB, 240mm, Preto',
      brand: 'Pichau',
      category: 'cooler',
      department: 'hardware',
      subtags: ['cooler', 'hardware', 'ofertas'],
      categoryLabel: 'Coolers & Water Coolers',
      dailyDeal: false,
      freeShipping: false,
      badge: { text: 'Oferta', type: 'offer' },
      rating: 4.8,
      reviews: 134,
      oldPrice: 349.90,
      pixPrice: 259.90,
      installmentPrice: 25.48,
      installments: 12,
      sku: 'PCH-AQA240X-BK01',
      stock: 33,
      image: 'assets/pichau/cooler_aqua_240.webp',
      pichauUrl: 'https://www.pichau.com.br/water-cooler-pichau-aqua-240x-argb-240mm-preto-pch-aqa240x-bk01',
      specs: [
        'Radiador 240mm com 2x Ventoinhas ARGB 120mm (76 CFM)',
        'Bomba silenciosa de 2600 RPM • Tubos trançados 400mm',
        'Compatível com Intel LGA1700 e AMD AM4 / AM5',
        'Excelente eficiência térmica para setups intermediários e high-end'
      ]
    },
    {
      id: 'cooler-pichau-aqua-360x-lcd',
      title: 'Water Cooler Pichau Aqua 360X P1 Black, 360mm, ARGB, Display LCD',
      brand: 'Pichau',
      category: 'cooler',
      department: 'hardware',
      subtags: ['cooler', 'hardware'],
      categoryLabel: 'Coolers & Water Coolers',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: 'Display LCD', type: 'discount' },
      rating: 4.9,
      reviews: 64,
      oldPrice: 799.90,
      pixPrice: 649.90,
      installmentPrice: 63.71,
      installments: 12,
      sku: 'PG-AQ360X-BLK01',
      stock: 12,
      image: 'assets/pichau/cooler_aqua_360.webp',
      pichauUrl: 'https://www.pichau.com.br/water-cooler-pichau-aqua-360x-p1-black-edition-360mm-argb-display-lcd-customizavel-pg-aq360x-blk01',
      specs: [
        'Display LCD customizável na bomba (temperatura, GIFs e imagens)',
        'Radiador 360mm com base 100% cobre para TDP até 300W',
        '3x Fans ARGB de alto fluxo com rolamento hidráulico',
        'Compatível com AM5 / AM4 e Intel LGA1700'
      ]
    },
    {
      id: 'fonte-pichau-nidus-850w-gold',
      title: 'Fonte Pichau Nidus 850W, PCIe 5.0, Full Modular, 80 Plus Cybenetics Gold',
      brand: 'Pichau',
      category: 'psu',
      department: 'hardware',
      subtags: ['psu', 'hardware'],
      categoryLabel: 'Fontes de Alimentação',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: '80+ Gold', type: 'shipping' },
      rating: 4.9,
      reviews: 178,
      oldPrice: 749.90,
      pixPrice: 579.90,
      installmentPrice: 56.85,
      installments: 12,
      sku: 'PG-8501-BR',
      stock: 25,
      image: 'assets/pichau/psu_nidus_850w.webp',
      pichauUrl: 'https://www.pichau.com.br/fonte-pichau-nidus-850w-pcie-5-0-full-modular-80-plus-cybenetics-gold-pg-8501-br',
      specs: [
        'Potência real 850W • Certificação 80 Plus & Cybenetics Gold',
        'Conector nativo 12VHPWR PCIe 5.0 para GPUs RTX Série 40/50',
        'Cabeamento 100% Full Modular • Capacitores japoneses',
        'Proteções completas OVP, UVP, OCP, OPP, SCP e OTP'
      ]
    },

    // --- Notebooks, Periféricos, Cadeiras, Monitores e PCs ---
    {
      id: 'notebook-gamer-pichau-rtx4060',
      title: 'Notebook Gamer Avell Storm 15.6" QHD 165Hz, Core i7, RTX 4060',
      brand: 'Avell',
      category: 'notebooks',
      department: 'notebooks',
      subtags: ['notebooks'],
      categoryLabel: 'Notebooks',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: '12% OFF', type: 'discount' },
      rating: 4.8,
      reviews: 54,
      oldPrice: 7499.90,
      pixPrice: 6499.90,
      installmentPrice: 637.24,
      installments: 12,
      sku: 'AVL-STORM-590',
      stock: 7,
      image: 'assets/pichau/notebook_gamer.webp',
      pichauUrl: 'https://www.pichau.com.br/notebooks/notebook-gamer',
      specs: [
        'Tela 15.6" QHD IPS 165Hz com bordas ultrafinas',
        'Intel Core i7 + NVIDIA GeForce RTX 4060 8GB',
        '16GB DDR5 + SSD NVMe 1TB • Teclado RGB ABNT2',
        'Garantia oficial e envio rápido Pichau'
      ]
    },
    {
      id: 'teclado-pichau-aurum-v100',
      title: 'Teclado Mecânico Pichau Aurum V100, RGB, Switch Huano Vermelho',
      brand: 'Pichau',
      category: 'peripherals',
      department: 'peripherals',
      subtags: ['peripherals', 'keyboard'],
      categoryLabel: 'Periféricos',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: 'Frete Grátis', type: 'shipping' },
      rating: 4.9,
      reviews: 218,
      oldPrice: 449.90,
      pixPrice: 329.90,
      installmentPrice: 32.34,
      installments: 12,
      sku: 'PG-ARM-RGB01',
      stock: 46,
      image: 'assets/pichau/keyboard_aurum.webp',
      pichauUrl: 'https://www.pichau.com.br/teclado-mecanico-pichau-aurum-v100-rgb-switch-huano-vermelho-preto-pg-arm-rgb01',
      specs: [
        'Layout ABNT2 completo com iluminação RGB personalizável',
        'Switches mecânicos Huano Vermelho removíveis (Hot-Swap)',
        'Construção reforçada com anti-ghosting 100%',
        'Design exclusivo Pichau Gaming (PG-ARM-RGB01)'
      ]
    },
    {
      id: 'mouse-logitech-gpro-superlight-2',
      title: 'Mouse Gamer Logitech G Pro X Superlight 2, 32000 DPI, Wireless, Preto',
      brand: 'Logitech',
      category: 'peripherals',
      department: 'peripherals',
      subtags: ['peripherals', 'mouse', 'ofertas'],
      categoryLabel: 'Periféricos',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: 'Pro eSports', type: 'bestseller' },
      rating: 5.0,
      reviews: 342,
      oldPrice: 999.90,
      pixPrice: 789.90,
      installmentPrice: 77.44,
      installments: 12,
      sku: '910-006629',
      stock: 21,
      image: 'assets/pichau/mouse_gpro_superlight.webp',
      pichauUrl: 'https://www.pichau.com.br/mouse-gamer-logitech-g-pro-x-superlight-2-32000dpi-5-botoes-wireless-preto-910-006629',
      specs: [
        'Sensor HERO 2 de 32.000 DPI e peso ultraleve de apenas 60g',
        'Switches óptico-mecânicos híbridos LIGHTFORCE',
        'Tecnologia Wireless LIGHTSPEED com polling até 4KHz',
        'Autonomia de até 95 horas de bateria com recarga USB-C'
      ]
    },
    {
      id: 'headset-pichau-atria-p852',
      title: 'Headset Gamer Pichau P852 Atria, Drivers 53mm, Microfone Removível',
      brand: 'Pichau',
      category: 'peripherals',
      department: 'peripherals',
      subtags: ['peripherals', 'headset'],
      categoryLabel: 'Periféricos',
      dailyDeal: false,
      freeShipping: false,
      badge: { text: 'Oferta', type: 'offer' },
      rating: 4.8,
      reviews: 142,
      oldPrice: 389.90,
      pixPrice: 279.90,
      installmentPrice: 27.44,
      installments: 12,
      sku: 'PGH-P852ATR-BLK',
      stock: 52,
      image: 'assets/pichau/headset_atria.webp',
      pichauUrl: 'https://www.pichau.com.br/headset-gamer-pichau-p852-atria-driver-53mm-microfone-removivel-p3-e-p2-com-earpads-extras-preto-pgh-p852atr-blk',
      specs: [
        'Drivers de 53mm com resposta de 20Hz a 20.000Hz',
        'Acompanha par extra de earpads em courino + malha esportiva',
        'Microfone unidirecional removível com captação cristalina',
        'Compatível com PC, Console e Mobile (P3/P2)'
      ]
    },
    {
      id: 'cadeira-pichau-omega-s',
      title: 'Cadeira Gamer Pichau Omega S, Espuma Moldada, Preta e Vermelha',
      brand: 'Pichau',
      category: 'chairs',
      department: 'chairs',
      subtags: ['chairs'],
      categoryLabel: 'Cadeiras Gamer',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: 'Mais Vendido', type: 'bestseller' },
      rating: 4.9,
      reviews: 289,
      oldPrice: 1799.90,
      pixPrice: 1349.90,
      installmentPrice: 132.34,
      installments: 12,
      sku: 'PG-OMGS-BR01',
      stock: 15,
      image: 'assets/pichau/chair_omega_s.webp',
      pichauUrl: 'https://www.pichau.com.br/cadeira-gamer-pichau-omega-s-espuma-moldada-braco-3d-preta-e-vermelha-pg-omgs-br01',
      specs: [
        'Espuma moldada de alta densidade e revestimento premium',
        'Apoios de braço 3D + Mecanismo Frog reforçado',
        'Pistão Classe 4 de alta durabilidade • Rodas PU 60mm',
        'Encosto reclinável com almofadas cervical e lombar'
      ]
    },
    {
      id: 'pc-pichau-arena-ryzen7',
      title: 'PC Gamer Pichau Arena, Ryzen 7 7800X3D, RTX 4060 Ti, 32GB DDR5',
      brand: 'Pichau',
      category: 'pcs',
      department: 'pcs',
      subtags: ['pcs', 'pcs-pro'],
      categoryLabel: 'PCs Prontos',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: 'Frete Grátis', type: 'shipping' },
      rating: 4.8,
      reviews: 88,
      oldPrice: 7999.90,
      pixPrice: 6899.90,
      installmentPrice: 676.46,
      installments: 12,
      sku: 'PCH-ARENA-7800X3D',
      stock: 6,
      image: 'assets/pichau/pc_arena.webp',
      pichauUrl: 'https://www.pichau.com.br/pc-gamer-pichau-arena-amd-ryzen-7-7800x3d-geforce-rtx-5070-12gb-32gb-ddr5-ssd-m-2-1tb-68503',
      specs: [
        'AMD Ryzen 7 7800X3D AM5 + Placa-mãe B650M',
        'GeForce RTX 4060 Ti + 32GB DDR5 5600MHz',
        'SSD NVMe M.2 1TB + Gabinete Pichau Seraph RGB',
        'Pronto para ligar e jogar com montagem profissional grátis'
      ]
    },
    {
      id: 'monitor-pichau-centauri-pro-240',
      title: 'Monitor Gamer Pichau Centauri Pulse Pro 27", IPS, 2K, 240Hz, 1ms',
      brand: 'Pichau',
      category: 'monitors',
      department: 'monitors',
      subtags: ['monitors', 'ofertas'],
      categoryLabel: 'Monitores',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: '15% OFF', type: 'discount' },
      rating: 4.9,
      reviews: 73,
      oldPrice: 2399.90,
      pixPrice: 1899.90,
      installmentPrice: 186.26,
      installments: 12,
      sku: 'PG-CTPROS27-BL01',
      stock: 17,
      image: 'assets/pichau/monitor_centauri_240.webp',
      pichauUrl: 'https://www.pichau.com.br/monitor-gamer-pichau-centauri-pulse-pro-27-27-pol-ips-2k-1ms-240hz-freesync-hdmi-dp-pg-ctpros27-bl01',
      specs: [
        'Painel IPS 27" 2K QHD com taxa nativa de 240Hz e 1ms',
        'Compatível com FreeSync e G-Sync • Entradas HDMI e DisplayPort',
        'Low Blue Light e Flicker-Free para máximo conforto ocular',
        'Modelo oficial Pichau PG-CTPROS27-BL01'
      ]
    },
    // --- Priority 2 Expanded Categories (Mid-Range GPUs, Kit Upgrade, Gabinete, Mousepad, Consoles) ---
    {
      id: 'asus-rtx-4060-dual',
      title: 'Placa de Vídeo ASUS GeForce RTX 4060 Dual OC Edition, 8GB GDDR6',
      brand: 'ASUS',
      category: 'gpu',
      department: 'hardware',
      subtags: ['gpu', 'hardware', 'ofertas'],
      categoryLabel: 'Placas de Vídeo',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: '14% OFF', type: 'discount' },
      rating: 4.9,
      reviews: 286,
      oldPrice: 2449.90,
      pixPrice: 2099.90,
      installmentPrice: 205.87,
      installments: 12,
      sku: 'DUAL-RTX4060-O8G-EVO',
      stock: 38,
      image: 'assets/pichau/gpu_rtx4060_dual.webp',
      pichauUrl: 'https://www.pichau.com.br/placa-de-video-asus-geforce-rtx-4060-dual-oc-edition-8gb-gddr6-128-bit-dual-rtx4060-o8g-evo',
      specs: [
        '8GB GDDR6 128-bit • Arquitetura NVIDIA Ada Lovelace',
        'Clock Boost até 2535 MHz (Modo OC) • DLSS 3 & Reflex',
        'Sistema Dual Fan Axial-tech compacto de 22.7cm (2.5 slots)',
        'Baixo consumo de apenas 115W • Garantia oficial 36 meses'
      ]
    },
    {
      id: 'gigabyte-rx-7600-gaming',
      title: 'Placa de Vídeo Gigabyte Radeon RX 7600 Gaming OC, 8GB GDDR6, Triple Fan',
      brand: 'Gigabyte',
      category: 'gpu',
      department: 'hardware',
      subtags: ['gpu', 'hardware', 'ofertas'],
      categoryLabel: 'Placas de Vídeo',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: 'Custo-Benefício', type: 'bestseller' },
      rating: 4.8,
      reviews: 194,
      oldPrice: 2149.90,
      pixPrice: 1799.90,
      installmentPrice: 176.46,
      installments: 12,
      sku: 'GV-R76GAMING-OC-8GD',
      stock: 29,
      image: 'assets/pichau/gpu_rx7600_gaming.webp',
      pichauUrl: 'https://www.pichau.com.br/placa-de-video-gigabyte-radeon-rx-7600-gaming-oc-8gb-gddr6-128-bit-gv-r76gaming-oc-8gd',
      specs: [
        '8GB GDDR6 128-bit • Arquitetura AMD RDNA 3 (2048 Stream Processors)',
        'Clock Boost até 2755 MHz • Suporte FSR 3 com Frame Generation',
        'Refrigeração WINDFORCE Triple Fan com 5 heatpipes de cobre',
        'Ideal para 1080p Ultra e competitivo com altíssimo custo-benefício'
      ]
    },
    {
      id: 'kit-upgrade-ryzen5-b650',
      title: 'Pichau Kit Upgrade, AMD Ryzen 5 7600 + Placa-Mãe MSI B650M DDR5',
      brand: 'Pichau',
      category: 'kit-upgrade',
      department: 'hardware',
      subtags: ['kit-upgrade', 'hardware', 'cpu', 'mobo', 'ofertas'],
      categoryLabel: 'Kit Upgrade',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: 'Kit Pronto', type: 'discount' },
      rating: 4.9,
      reviews: 147,
      oldPrice: 2699.90,
      pixPrice: 2199.90,
      installmentPrice: 215.67,
      installments: 12,
      sku: 'KIT-R5-7600-B650M',
      stock: 24,
      image: 'assets/pichau/kit_upgrade_r5_b650.webp',
      pichauUrl: 'https://www.pichau.com.br/pichau-kit-upgrade-amd-ryzen-5-7600-b650m-ddr5',
      specs: [
        'Processador AMD Ryzen 5 7600 (6C/12T até 5.1GHz, AM5)',
        'Placa-Mãe MSI PRO B650M-P com 4 slots DDR5 e M.2 PCIe 4.0',
        'BIOS atualizada e compatibilidade testada pela equipe Pichau',
        'Pronto para migrar seu setup para a plataforma AM5 DDR5'
      ]
    },
    {
      id: 'gabinete-pichau-voyager-one',
      title: 'Gabinete Gamer Pichau Voyager One, Full-Tower, Lateral de Vidro, Preto',
      brand: 'Pichau',
      category: 'cases',
      department: 'hardware',
      subtags: ['cases', 'hardware'],
      categoryLabel: 'Gabinetes Gamer',
      dailyDeal: false,
      freeShipping: false,
      badge: { text: 'Design Lab', type: 'bestseller' },
      rating: 4.9,
      reviews: 91,
      oldPrice: 649.90,
      pixPrice: 499.90,
      installmentPrice: 49.01,
      installments: 12,
      sku: 'PG-VY1-BK01',
      stock: 19,
      image: 'assets/pichau/case_voyager_one.webp',
      pichauUrl: 'https://www.pichau.com.br/hardware/gabinete',
      specs: [
        'Estrutura Full-Tower com amplo fluxo de ar e vidro temperado',
        'Suporta radiadores Water Cooler de até 360mm e GPUs até 400mm',
        'Espaço dedicado para cable management limpo e fonte isolada',
        'Projeto autoral Pichau Design Lab com filtros magnéticos'
      ]
    },
    {
      id: 'mousepad-pichau-stellar',
      title: 'Mousepad Gamer Pichau Stellar Balanced, 500x400x3mm, Microfibra, Preto',
      brand: 'Pichau',
      category: 'mousepads',
      department: 'peripherals',
      subtags: ['mousepads', 'peripherals'],
      categoryLabel: 'Mousepads Gamer',
      dailyDeal: false,
      freeShipping: false,
      badge: { text: 'Oferta', type: 'offer' },
      rating: 4.9,
      reviews: 176,
      oldPrice: 129.90,
      pixPrice: 89.90,
      installmentPrice: 8.81,
      installments: 12,
      sku: 'PG-PSB-GRB01',
      stock: 94,
      image: 'assets/pichau/mousepad_stellar.webp',
      pichauUrl: 'https://www.pichau.com.br/mousepad-gamer-pichau-stellar-balanced-500x400x3mm-preto-pg-psb-grb01',
      specs: [
        'Dimensões generosas de 500x400mm com 3mm de espessura',
        'Superfície Balanced em microfibra de baixa fricção e alta precisão',
        'Bordas costuradas rebaixadas que não incomodam o pulso',
        'Base emborrachada antiderrapante de alta aderência'
      ]
    },
    {
      id: 'console-ps5-slim-1tb',
      title: 'Console Sony PlayStation 5 Slim, 1TB SSD, Leitor de Disco + 2 Jogos',
      brand: 'Sony',
      category: 'consoles',
      department: 'consoles',
      subtags: ['consoles', 'ofertas'],
      categoryLabel: 'Consoles & Games',
      dailyDeal: false,
      freeShipping: true,
      badge: { text: 'Bundle 2 Jogos', type: 'discount' },
      rating: 5.0,
      reviews: 238,
      oldPrice: 3999.90,
      pixPrice: 3499.90,
      installmentPrice: 343.12,
      installments: 12,
      sku: '1000050613',
      stock: 13,
      image: 'assets/pichau/console_ps5_slim.webp',
      pichauUrl: 'https://www.pichau.com.br/console-sony-playstation-5-slim-com-leitor-de-disco-ssd-1tb-com-controle-sem-fio-dualsense-com-2-jogos-branco-1000050613',
      specs: [
        'Edição Slim com Leitor de Disco Blu-ray Ultra HD e SSD 1TB',
        'Acompanha controle sem fio DualSense + Astro Bot + Gran Turismo 7',
        'Jogos em 4K até 120Hz com Ray Tracing e Áudio 3D Tempest',
        'Garantia oficial Sony Brasil de 12 meses com nota fiscal'
      ]
    },
    {
      id: 'controle-dualsense-midnight',
      title: 'Controle Sem Fio Sony DualSense PS5 / PC, Midnight Black, Wireless',
      brand: 'Sony',
      category: 'consoles',
      department: 'consoles',
      subtags: ['consoles', 'peripherals'],
      categoryLabel: 'Consoles & Games',
      dailyDeal: false,
      freeShipping: false,
      badge: { text: 'PC & PS5', type: 'bestseller' },
      rating: 4.9,
      reviews: 412,
      oldPrice: 499.90,
      pixPrice: 389.90,
      installmentPrice: 38.22,
      installments: 12,
      sku: '1000050329',
      stock: 47,
      image: 'assets/pichau/controller_dualsense_black.webp',
      pichauUrl: 'https://www.pichau.com.br/controle-dualsense-sony-ps5-midnight-black-wireless-1000050329',
      specs: [
        'Resposta tátil háptica e gatilhos adaptáveis dinâmicos',
        'Compatível nativamente com PS5 e PC via Bluetooth ou USB-C',
        'Microfone embutido, entrada P2 3.5mm e bateria recarregável',
        'Acabamento Midnight Black oficial Sony'
      ]
    }
  ],

  // 8-Step Full "Monte Seu PC" Configurator Data with Socket, Wattage & Live FPS Metrics
  pcBuilderSteps: [
    {
      key: 'cpu',
      title: 'Processador',
      subtitle: 'Escolha o cérebro do seu PC. A placa-mãe será filtrada automaticamente pelo socket compatível.',
      required: true,
      items: [
        {
          id: 'b-cpu-7600',
          title: 'AMD Ryzen 5 7600 (6C/12T, 5.1GHz)',
          brand: 'AMD',
          socket: 'AM5',
          watts: 65,
          cpuFactor: 1.0,
          spec: 'Socket AM5 • 65W • DDR5 • Ótimo custo-benefício',
          pixPrice: 1299.90,
          image: 'assets/pichau/cpu_ryzen5.webp'
        },
        {
          id: 'b-cpu-7800x3d',
          title: 'AMD Ryzen 7 7800X3D (8C/16T, 3D V-Cache)',
          brand: 'AMD',
          socket: 'AM5',
          watts: 120,
          cpuFactor: 1.24,
          spec: 'Socket AM5 • 120W • 104MB Cache • Rei em FPS',
          pixPrice: 2699.90,
          image: 'assets/pichau/cpu_ryzen7_7800x3d.webp'
        },
        {
          id: 'b-cpu-14700',
          title: 'Intel Core i7-14700 (20C/28T, 5.4GHz)',
          brand: 'Intel',
          socket: 'LGA1700',
          watts: 145,
          cpuFactor: 1.15,
          spec: 'Socket LGA1700 • 20 Núcleos • Streaming & Render',
          pixPrice: 2299.90,
          image: 'assets/pichau/cpu_intel_i7.webp'
        }
      ]
    },
    {
      key: 'mobo',
      title: 'Placa-Mãe',
      subtitle: 'Exibindo apenas placas-mãe 100% compatíveis com o processador escolhido.',
      required: true,
      items: [
        {
          id: 'b-mobo-b650m',
          title: 'ASUS TUF Gaming B650M-E WIFI, DDR5, AM5',
          brand: 'ASUS',
          socket: 'AM5',
          watts: 35,
          spec: 'AM5 • DDR5 • Wi-Fi 6 • PCIe 5.0 M.2',
          pixPrice: 1299.90,
          image: 'assets/pichau/mobo_asus_b650m.webp'
        },
        {
          id: 'b-mobo-b760m',
          title: 'Gigabyte B760M Gaming AC, Wi-Fi, DDR5, LGA1700',
          brand: 'Gigabyte',
          socket: 'LGA1700',
          watts: 35,
          spec: 'LGA1700 • DDR5 • Wi-Fi • 2x M.2 NVMe',
          pixPrice: 1049.90,
          image: 'assets/pichau/mobo_giga_b760m.webp'
        }
      ]
    },
    {
      key: 'ram',
      title: 'Memória RAM',
      subtitle: 'Módulos DDR5 de alta frequência otimizados para jogos e multitarefa.',
      required: true,
      items: [
        {
          id: 'b-ram-16gb',
          title: 'Team Group T-Force Delta RGB 16GB DDR5 6000MHz',
          brand: 'Team Group',
          watts: 10,
          spec: '16GB DDR5 • 6000MHz • EXPO/XMP',
          pixPrice: 489.90,
          image: 'assets/pichau/ram_delta_ddr5.webp'
        },
        {
          id: 'b-ram-32gb',
          title: 'Team Group T-Force Delta RGB 32GB DDR5 6000MHz',
          brand: 'Team Group',
          watts: 15,
          spec: '32GB DDR5 • 6000MHz • RGB 120°',
          pixPrice: 879.90,
          image: 'assets/pichau/ram_delta_ddr5.webp'
        },
        {
          id: 'b-ram-64gb',
          title: 'Kit 64GB (2x32GB) T-Force Delta RGB DDR5 6000MHz',
          brand: 'Team Group',
          watts: 22,
          spec: '64GB Dual Channel • 6000MHz • Workstation/4K',
          pixPrice: 1699.90,
          image: 'assets/pichau/ram_delta_ddr5.webp'
        }
      ]
    },
    {
      key: 'gpu',
      title: 'Placa de Vídeo',
      subtitle: 'Escolha do 1080p custo-benefício ao 4K Ultra com Ray Tracing — veja a estimativa de FPS em tempo real.',
      required: true,
      items: [
        {
          id: 'b-gpu-rx7600',
          title: 'Gigabyte Radeon RX 7600 Gaming OC 8GB GDDR6',
          brand: 'Gigabyte',
          watts: 165,
          fpsBase: { cs2: 245, valorant: 360, warzone: 112, cyberpunk: 78 },
          spec: '8GB GDDR6 • RDNA 3 • Entrada 1080p Ultra',
          pixPrice: 1799.90,
          image: 'assets/pichau/gpu_rx7600_gaming.webp'
        },
        {
          id: 'b-gpu-4060',
          title: 'ASUS GeForce RTX 4060 Dual OC 8GB GDDR6',
          brand: 'ASUS',
          watts: 115,
          fpsBase: { cs2: 265, valorant: 390, warzone: 124, cyberpunk: 92 },
          spec: '8GB GDDR6 • DLSS 3 • 1080p / 1440p Eficiente',
          pixPrice: 2099.90,
          image: 'assets/pichau/gpu_rtx4060_dual.webp'
        },
        {
          id: 'b-gpu-4070tis-dual',
          title: 'ASUS GeForce RTX 4070 Ti Super Dual OC 16GB',
          brand: 'ASUS',
          watts: 285,
          fpsBase: { cs2: 380, valorant: 520, warzone: 186, cyberpunk: 138 },
          spec: '16GB GDDR6X • 256-bit • 1440p / 4K DLSS 3.5',
          pixPrice: 4899.90,
          image: 'assets/pichau/gpu_dual_4070tis.webp'
        },
        {
          id: 'b-gpu-4070tis-proart',
          title: 'ASUS ProArt GeForce RTX 4070 Ti Super OC 16GB',
          brand: 'ASUS',
          watts: 285,
          fpsBase: { cs2: 395, valorant: 540, warzone: 194, cyberpunk: 144 },
          spec: '16GB GDDR6X • Triple Fan • 4K Ultra & Criação',
          pixPrice: 5299.90,
          image: 'assets/pichau/gpu_proart_4070tis.webp'
        }
      ]
    },
    {
      key: 'ssd',
      title: 'Armazenamento',
      subtitle: 'Carregamentos instantâneos com SSDs M.2 NVMe PCIe 4.0.',
      required: true,
      items: [
        {
          id: 'b-ssd-1tb',
          title: 'SSD Kingston NV2 1TB M.2 2280 PCIe 4.0 NVMe',
          brand: 'Kingston',
          watts: 5,
          spec: '1TB • Leitura 3500MB/s • M.2 2280',
          pixPrice: 389.90,
          image: 'assets/pichau/ssd_kingston_nv2.webp'
        },
        {
          id: 'b-ssd-2tb',
          title: 'SSD Kingston NV2 2TB M.2 2280 PCIe 4.0 NVMe',
          brand: 'Kingston',
          watts: 6,
          spec: '2TB • Leitura 3500MB/s • Espaço Amplo',
          pixPrice: 749.90,
          image: 'assets/pichau/ssd_kingston_nv2.webp'
        }
      ]
    },
    {
      key: 'cooler',
      title: 'Refrigeração',
      subtitle: 'Mantenha o processador frio e silencioso sob carga máxima.',
      required: true,
      items: [
        {
          id: 'b-cooler-240',
          title: 'Water Cooler Pichau Aqua 240X ARGB 240mm',
          brand: 'Pichau',
          watts: 12,
          spec: '240mm • 2x Fans ARGB • TDP 250W',
          pixPrice: 259.90,
          image: 'assets/pichau/cooler_aqua_240.webp'
        },
        {
          id: 'b-cooler-360',
          title: 'Water Cooler Pichau Aqua 360X P1 Display LCD 360mm',
          brand: 'Pichau',
          watts: 18,
          spec: '360mm • Tela LCD Custom • TDP 300W',
          pixPrice: 649.90,
          image: 'assets/pichau/cooler_aqua_360.webp'
        }
      ]
    },
    {
      key: 'psu',
      title: 'Fonte',
      subtitle: 'Energia estável com certificação 80 Plus e folga segura para upgrades.',
      required: true,
      items: [
        {
          id: 'b-psu-650',
          title: 'Fonte Pichau Nidus 650L 650W 80 Plus Bronze',
          brand: 'Pichau',
          capacityWatts: 650,
          spec: '650W Reais • 80 Plus Bronze • PFC Ativo',
          pixPrice: 319.90,
          image: 'assets/pichau/psu_nidus_850w.webp'
        },
        {
          id: 'b-psu-850',
          title: 'Fonte Pichau Nidus 850W PCIe 5.0 Full Modular 80+ Gold',
          brand: 'Pichau',
          capacityWatts: 850,
          spec: '850W • Cybenetics Gold • Cabo 12VHPWR',
          pixPrice: 579.90,
          image: 'assets/pichau/psu_nidus_850w.webp'
        }
      ]
    },
    {
      key: 'case',
      title: 'Gabinete',
      subtitle: 'Design com vidro temperado, alto fluxo de ar e espaço para cable management.',
      required: true,
      items: [
        {
          id: 'b-case-arena',
          title: 'Gabinete Gamer Pichau Seraph Arena RGB',
          brand: 'Pichau',
          watts: 10,
          spec: 'Mid-Tower • Fans RGB • Vidro Temperado',
          pixPrice: 379.90,
          image: 'assets/pichau/pc_arena.webp'
        },
        {
          id: 'b-case-cv450',
          title: 'Gabinete Gamer Pichau Aquário CV450 Panorâmico ARGB',
          brand: 'Pichau',
          watts: 15,
          spec: 'Panorâmico Dual Glass • Suporta WC 360mm',
          pixPrice: 449.90,
          image: 'assets/pichau/pc_cv450.webp'
        },
        {
          id: 'b-case-voyager',
          title: 'Gabinete Gamer Pichau Voyager One Full-Tower',
          brand: 'Pichau',
          watts: 15,
          spec: 'Full-Tower Design Lab • GPUs até 400mm',
          pixPrice: 499.90,
          image: 'assets/pichau/case_voyager_one.webp'
        }
      ]
    }
  ],

  presets: {
    entry: {
      id: 'preset-entry',
      name: 'Pichau Pulse 1080p',
      fps: '165+ FPS em Full HD',
      cpu: 'AMD Ryzen 5 7600 (AM5)',
      gpu: 'GeForce RTX 4060 8GB',
      ram: '16GB DDR5 5600MHz + SSD NVMe 1TB',
      cooling: 'Water Cooler Aqua 240X + Fonte 650W',
      pixPrice: 4699.90,
      image: 'assets/pichau/pc_arena.webp'
    },
    mid: {
      id: 'preset-mid',
      name: 'Pichau Highflyer QHD Pro',
      fps: '144+ FPS em 1440p Ultra',
      cpu: 'AMD Ryzen 7 7800X3D (3D V-Cache)',
      gpu: 'ASUS ProArt RTX 4070 Ti Super 16GB',
      ram: '32GB DDR5 6000MHz + SSD NVMe 2TB',
      cooling: 'Water Cooler Aqua 240X + Nidus 850W Gold',
      pixPrice: 9899.90,
      image: 'assets/pichau/pc_cv450.webp'
    },
    high: {
      id: 'preset-high',
      name: 'Pichau Titan 4K Flagship',
      fps: '120+ FPS em 4K Ray Tracing',
      cpu: 'Intel Core i7-14700 (20 Núcleos)',
      gpu: 'ASUS ProArt RTX 4070 Ti Super OC 16GB',
      ram: '64GB DDR5 6000MHz + SSD NVMe 2TB',
      cooling: 'Water Cooler Aqua 360X LCD + Nidus 850W Gold',
      pixPrice: 12499.90,
      image: 'assets/pichau/pc_cv450.webp'
    }
  }
};
