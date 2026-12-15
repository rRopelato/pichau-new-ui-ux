/* ==========================================================================
   Pichau Redesign — Product Catalog & PC Builder Data
   ========================================================================== */

window.PICHAU_DATA = {
  products: [
    // --- 4 Ofertas do Dia (Exact match to redesign mockup) ---
    {
      id: 'asus-rtx-4070-ti-super',
      title: 'Placa de Vídeo ASUS ROG Strix RTX 4070 Ti Super 16GB',
      category: 'gpu',
      categoryLabel: 'Placas de Vídeo',
      dailyDeal: true,
      badge: { text: '15% OFF', type: 'discount' },
      rating: 4.9,
      reviews: 184,
      oldPrice: 6299.99,
      pixPrice: 5299.90,
      installmentPrice: 519.65,
      installments: 12,
      image: 'assets/gpu_rtx4070.webp',
      specs: [
        '16GB GDDR6X • Interface 256-bit',
        'Arquitetura NVIDIA Ada Lovelace com DLSS 3.5',
        'Sistema Triple Fan Axial-tech com 0dB silencioso',
        'Garantia nacional de 36 meses'
      ]
    },
    {
      id: 'amd-ryzen-7-7800x3d',
      title: 'Processador AMD Ryzen 7 7800X3D, 4.2GHz (5.0GHz Turbo)',
      category: 'cpu',
      categoryLabel: 'Processadores',
      dailyDeal: true,
      badge: { text: 'Oferta', type: 'offer' },
      rating: 4.9,
      reviews: 312,
      oldPrice: 3299.99,
      pixPrice: 2699.90,
      installmentPrice: 274.99,
      installments: 12,
      image: 'assets/cpu_ryzen7.webp',
      specs: [
        '8 Núcleos / 16 Threads • Socket AM5',
        'Tecnologia AMD 3D V-Cache™ com 104MB Cache Total',
        'Clock Boost de até 5.0GHz • TDP 120W',
        'Referência absoluta em FPS para jogos competitivos'
      ]
    },
    {
      id: 'monitor-pichau-centauri-27',
      title: 'Monitor Gamer Pichau Centauri 27", IPS, QHD, 165Hz, 1ms',
      category: 'monitors',
      categoryLabel: 'Monitores',
      dailyDeal: true,
      badge: { text: 'Frete Grátis', type: 'shipping' },
      rating: 4.8,
      reviews: 95,
      oldPrice: 1899.99,
      pixPrice: 1499.90,
      installmentPrice: 146.92,
      installments: 12,
      image: 'assets/monitor_centauri.webp',
      specs: [
        'Painel IPS 27" QHD (2560 x 1440) com 99% sRGB',
        'Taxa de atualização 165Hz e tempo de resposta 1ms MPRT',
        'Compatível com FreeSync e G-Sync • Suporte HDR10',
        'Entradas: 2x HDMI 2.0 + 2x DisplayPort 1.4'
      ]
    },
    {
      id: 'pc-pichau-apollo-i7',
      title: 'PC Gamer Pichau Apollo, Intel i7-14700F, RTX 4060, 32GB',
      category: 'pcs',
      categoryLabel: 'PCs Prontos',
      dailyDeal: true,
      badge: { text: 'Mais Vendido', type: 'bestseller' },
      rating: 4.8,
      reviews: 67,
      oldPrice: 6999.90,
      pixPrice: 5999.90,
      installmentPrice: 588.23,
      installments: 12,
      image: 'assets/pc_apollo.webp',
      specs: [
        'Intel Core i7-14700F (20 núcleos) + Water Cooler 240mm',
        'GeForce RTX 4060 8GB GDDR6 com DLSS 3',
        '32GB DDR5 5600MHz + SSD NVMe 1TB PCIe 4.0',
        'Montado, testado e com cable management profissional'
      ]
    },

    // --- Catálogo em Destaque ---
    {
      id: 'notebook-gamer-pichau-rtx4060',
      title: 'Notebook Gamer Pichau Vector 15.6" QHD 165Hz, i7, RTX 4060',
      category: 'notebooks',
      categoryLabel: 'Notebooks',
      dailyDeal: false,
      badge: { text: '12% OFF', type: 'discount' },
      rating: 4.8,
      reviews: 54,
      oldPrice: 7499.90,
      pixPrice: 6499.90,
      installmentPrice: 637.24,
      installments: 12,
      image: 'assets/notebook_gamer.webp',
      specs: [
        'Tela 15.6" QHD IPS 165Hz com bordas ultrafinas',
        'Intel Core i7-13700H + RTX 4060 8GB (TGP 140W)',
        '16GB DDR5 + SSD NVMe 1TB • Chassi em alumínio fosco',
        'Teclado mecânico-membrana retroiluminado em crimson'
      ]
    },
    {
      id: 'kit-perifericos-pro-wireless',
      title: 'Kit Gamer Pro Teclado Mecânico 75% RGB + Mouse Wireless 54g',
      category: 'peripherals',
      categoryLabel: 'Periféricos',
      dailyDeal: false,
      badge: { text: 'Frete Grátis', type: 'shipping' },
      rating: 4.9,
      reviews: 218,
      oldPrice: 899.90,
      pixPrice: 689.90,
      installmentPrice: 67.63,
      installments: 12,
      image: 'assets/peripherals_kit.webp',
      specs: [
        'Teclado 75% Hot-Swap com Switches Lineares pré-lubrificados',
        'Mouse ultraleve 54g com sensor PAW3395 26.000 DPI',
        'Conexão Tri-Mode (2.4GHz Low-Latency, Bluetooth e USB-C)',
        'Keycaps PBT Double-Shot de alta durabilidade'
      ]
    },
    {
      id: 'headset-pichau-atria-wireless',
      title: 'Headset Gamer Sem Fio Pichau Atria Pro, Drivers 50mm, 7.1',
      category: 'peripherals',
      categoryLabel: 'Periféricos',
      dailyDeal: false,
      badge: { text: 'Oferta', type: 'offer' },
      rating: 4.7,
      reviews: 142,
      oldPrice: 549.90,
      pixPrice: 399.90,
      installmentPrice: 39.20,
      installments: 12,
      image: 'assets/headset_gamer.webp',
      specs: [
        'Conexão Wireless 2.4GHz sem latência + Bluetooth 5.3',
        'Drivers de Neodímio 50mm com áudio espacial 7.1',
        'Bateria de até 48 horas e almofadas em Memory Foam',
        'Microfone destacável com cancelamento de ruído'
      ]
    },
    {
      id: 'cadeira-pichau-omega-s',
      title: 'Cadeira Gamer Pichau Omega S, Couro PU Premium, Braço 4D',
      category: 'chairs',
      categoryLabel: 'Cadeiras Gamer',
      dailyDeal: false,
      badge: { text: 'Mais Vendido', type: 'bestseller' },
      rating: 4.9,
      reviews: 289,
      oldPrice: 1799.90,
      pixPrice: 1349.90,
      installmentPrice: 132.34,
      installments: 12,
      image: 'assets/chair_gamer.webp',
      specs: [
        'Espuma injetada de alta densidade (60 kg/m³)',
        'Apoio de braço 4D metálico + mecanismo Frog reforçado',
        'Pistão Classe 4 suportando até 150kg • Base em alumínio',
        'Almofada lombar ergonômica e inclinação de até 160°'
      ]
    },
    {
      id: 'kit-ddr5-32gb-ssd-2tb',
      title: 'Combo Upgrade 32GB (2x16GB) DDR5 6000MHz RGB + SSD NVMe 2TB',
      category: 'cpu',
      categoryLabel: 'Processadores',
      dailyDeal: false,
      badge: { text: '18% OFF', type: 'discount' },
      rating: 4.9,
      reviews: 112,
      oldPrice: 1999.90,
      pixPrice: 1599.90,
      installmentPrice: 156.85,
      installments: 12,
      image: 'assets/ssd_ram_kit.webp',
      specs: [
        'Memória 32GB (2x16GB) DDR5 6000MHz CL30 EXPO/XMP',
        'SSD NVMe Gen4 2TB com leitura de até 7.300 MB/s',
        'Dissipador em alumínio anodizado de baixo perfil',
        'Pronto para plataformas AM5 e Intel LGA1700'
      ]
    },
    {
      id: 'rtx-4060-ti-eagle-8gb',
      title: 'Placa de Vídeo Gigabyte GeForce RTX 4060 Ti Triple Fan 8GB',
      category: 'gpu',
      categoryLabel: 'Placas de Vídeo',
      dailyDeal: false,
      badge: { text: 'Oferta', type: 'offer' },
      rating: 4.8,
      reviews: 163,
      oldPrice: 2999.90,
      pixPrice: 2499.90,
      installmentPrice: 245.09,
      installments: 12,
      image: 'assets/gpu_rtx4070.webp',
      specs: [
        '8GB GDDR6 • NVIDIA DLSS 3 com Frame Generation',
        'Refrigeração Windforce 3X com backplate metálico',
        'Consumo eficiente de apenas 160W (fonte recomendada 550W)',
        'Ideal para 1080p Ultra e 1440p competitivo'
      ]
    },
    {
      id: 'pc-pichau-mancer-ryzen5',
      title: 'PC Gamer Pichau Kryon, Ryzen 5 7600, RTX 4060, 16GB DDR5',
      category: 'pcs',
      categoryLabel: 'PCs Prontos',
      dailyDeal: false,
      badge: { text: 'Frete Grátis', type: 'shipping' },
      rating: 4.8,
      reviews: 88,
      oldPrice: 5499.90,
      pixPrice: 4699.90,
      installmentPrice: 460.77,
      installments: 12,
      image: 'assets/pc_apollo.webp',
      specs: [
        'AMD Ryzen 5 7600 AM5 + Placa-mãe B650M',
        'GeForce RTX 4060 8GB + 16GB DDR5 5600MHz',
        'SSD NVMe 1TB + Fonte 650W 80 Plus Bronze',
        'Pronto para ligar e jogar com montagem inclusa'
      ]
    },
    {
      id: 'monitor-pichau-nexus-240hz',
      title: 'Monitor Gamer Pichau Nexus 27", Fast IPS, 240Hz, 0.5ms',
      category: 'monitors',
      categoryLabel: 'Monitores',
      dailyDeal: false,
      badge: { text: '15% OFF', type: 'discount' },
      rating: 4.9,
      reviews: 73,
      oldPrice: 2299.90,
      pixPrice: 1849.90,
      installmentPrice: 181.36,
      installments: 12,
      image: 'assets/monitor_centauri.webp',
      specs: [
        'Fast IPS 27" com taxa nativa de 240Hz e 0.5ms GTG',
        'Base ergonômica com ajuste de altura e rotação Pivot',
        'Low Blue Light e Flicker-Free para máximo conforto ocular',
        'Cobertura de cor 95% DCI-P3 calibrada de fábrica'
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
      cooling: 'Air Cooler Tower ARGB + Fonte 650W 80+',
      pixPrice: 4699.90,
      image: 'assets/pc_apollo.webp'
    },
    mid: {
      id: 'preset-mid',
      name: 'Pichau Apollo QHD Pro',
      fps: '144+ FPS em 1440p Ultra',
      cpu: 'AMD Ryzen 7 7800X3D (3D V-Cache)',
      gpu: 'GeForce RTX 4070 Ti Super 16GB',
      ram: '32GB DDR5 6000MHz + SSD NVMe 2TB',
      cooling: 'Water Cooler 240mm + Fonte 850W Gold',
      pixPrice: 9899.90,
      image: 'assets/pc_apollo.webp'
    },
    high: {
      id: 'preset-high',
      name: 'Pichau Titan 4K Flagship',
      fps: '120+ FPS em 4K Ray Tracing',
      cpu: 'AMD Ryzen 9 7950X3D (16 Núcleos)',
      gpu: 'GeForce RTX 4080 Super 16GB ROG',
      ram: '64GB DDR5 6000MHz + SSD NVMe 2TB Gen4',
      cooling: 'Water Cooler 360mm + Fonte 1000W Platinum',
      pixPrice: 14999.90,
      image: 'assets/pc_apollo.webp'
    }
  },

  builderOptions: {
    cpu: [
      { label: 'AMD Ryzen 5 7600 (6C/12T, AM5)', price: 1299.90 },
      { label: 'Intel Core i7-14700F (20C/28T)', price: 2199.90 },
      { label: 'AMD Ryzen 7 7800X3D (3D V-Cache)', price: 2699.90 }
    ],
    gpu: [
      { label: 'GeForce RTX 4060 8GB GDDR6', price: 1999.90 },
      { label: 'GeForce RTX 4060 Ti 8GB Triple Fan', price: 2499.90 },
      { label: 'ASUS ROG Strix RTX 4070 Ti Super 16GB', price: 5299.90 }
    ],
    ram: [
      { label: '16GB DDR5 5600MHz + SSD NVMe 1TB', price: 799.90 },
      { label: '32GB DDR5 6000MHz RGB + SSD NVMe 2TB', price: 1599.90 }
    ],
    casePsu: [
      { label: 'Gabinete Pichau Apus + Fonte 650W 80+ Bronze', price: 589.90 },
      { label: 'Gabinete Pichau Mid-Tower Vidro + Water Cooler 240mm + 850W Gold', price: 1199.90 }
    ]
  }
};
