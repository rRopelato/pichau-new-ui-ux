/* ==========================================================================
   Pichau Redesign — Product Catalog & PC Builder Data (Official Pichau Assets)
   ========================================================================== */

window.PICHAU_DATA = {
  products: [
    // --- 4 Ofertas do Dia (Official Pichau Catalog Photos) ---
    {
      id: 'asus-rtx-4070-ti-super',
      title: 'Placa de Vídeo ASUS ProArt GeForce RTX 4070 Ti Super OC 16GB',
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
      image: 'assets/pichau/gpu_proart_4070tis.webp',
      pichauUrl: 'https://www.pichau.com.br/placa-de-video-asus-geforce-rtx-4070-ti-super-proart-oc-16gb-gddr6x-256-bits-proart-rtx4070tis-o16g',
      specs: [
        '16GB GDDR6X • Interface 256-bit • 8448 Núcleos CUDA',
        'Arquitetura NVIDIA Ada Lovelace com DLSS 3.5',
        'Sistema Triple Fan Axial-tech silencioso e compacto',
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
      title: 'PC Gamer Pichau Highflyer, Intel i7-14700F, RTX 4060, 32GB',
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
      image: 'assets/pichau/pc_cv450.webp',
      pichauUrl: 'https://www.pichau.com.br/computadores/pichau-gamer',
      specs: [
        'Intel Core i7-14700F (20 núcleos) + Water Cooler 240mm ARGB',
        'GeForce RTX 4060 8GB GDDR6 com DLSS 3',
        '32GB DDR5 5600MHz + SSD NVMe 1TB PCIe 4.0',
        'Montado, testado e com cable management profissional'
      ]
    },

    // --- Catálogo em Destaque ---
    {
      id: 'notebook-gamer-pichau-rtx4060',
      title: 'Notebook Gamer Avell Storm 15.6" QHD 165Hz, Core i7, RTX 4060',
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
      category: 'peripherals',
      categoryLabel: 'Periféricos',
      dailyDeal: false,
      badge: { text: 'Frete Grátis', type: 'shipping' },
      rating: 4.9,
      reviews: 218,
      oldPrice: 449.90,
      pixPrice: 329.90,
      installmentPrice: 32.34,
      installments: 12,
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
      id: 'headset-pichau-atria-p852',
      title: 'Headset Gamer Pichau P852 Atria, Drivers 53mm, Microfone Removível',
      category: 'peripherals',
      categoryLabel: 'Periféricos',
      dailyDeal: false,
      badge: { text: 'Oferta', type: 'offer' },
      rating: 4.8,
      reviews: 142,
      oldPrice: 389.90,
      pixPrice: 279.90,
      installmentPrice: 27.44,
      installments: 12,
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
      id: 'memoria-tforce-delta-ddr5-32gb',
      title: 'Memória Team Group T-Force Delta RGB, 32GB DDR5, 6000MHz, Preta',
      category: 'cpu',
      categoryLabel: 'Processadores',
      dailyDeal: false,
      badge: { text: '18% OFF', type: 'discount' },
      rating: 4.9,
      reviews: 112,
      oldPrice: 1099.90,
      pixPrice: 879.90,
      installmentPrice: 86.26,
      installments: 12,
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
      id: 'asus-dual-rtx-4070-ti-super',
      title: 'Placa de Vídeo ASUS GeForce RTX 4070 Ti Super Dual OC 16GB',
      category: 'gpu',
      categoryLabel: 'Placas de Vídeo',
      dailyDeal: false,
      badge: { text: 'Oferta', type: 'offer' },
      rating: 4.8,
      reviews: 163,
      oldPrice: 5799.90,
      pixPrice: 4899.90,
      installmentPrice: 480.38,
      installments: 12,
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
      id: 'pc-pichau-arena-ryzen7',
      title: 'PC Gamer Pichau Arena, Ryzen 7 7800X3D, RTX 4060 Ti, 32GB DDR5',
      category: 'pcs',
      categoryLabel: 'PCs Prontos',
      dailyDeal: false,
      badge: { text: 'Frete Grátis', type: 'shipping' },
      rating: 4.8,
      reviews: 88,
      oldPrice: 7999.90,
      pixPrice: 6899.90,
      installmentPrice: 676.46,
      installments: 12,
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
      category: 'monitors',
      categoryLabel: 'Monitores',
      dailyDeal: false,
      badge: { text: '15% OFF', type: 'discount' },
      rating: 4.9,
      reviews: 73,
      oldPrice: 2399.90,
      pixPrice: 1899.90,
      installmentPrice: 186.26,
      installments: 12,
      image: 'assets/pichau/monitor_centauri_240.webp',
      pichauUrl: 'https://www.pichau.com.br/monitor-gamer-pichau-centauri-pulse-pro-27-27-pol-ips-2k-1ms-240hz-freesync-hdmi-dp-pg-ctpros27-bl01',
      specs: [
        'Painel IPS 27" 2K QHD com taxa nativa de 240Hz e 1ms',
        'Compatível com FreeSync e G-Sync • Entradas HDMI e DisplayPort',
        'Low Blue Light e Flicker-Free para máximo conforto ocular',
        'Modelo oficial Pichau PG-CTPROS27-BL01'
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
      image: 'assets/pichau/pc_arena.webp'
    },
    mid: {
      id: 'preset-mid',
      name: 'Pichau Highflyer QHD Pro',
      fps: '144+ FPS em 1440p Ultra',
      cpu: 'AMD Ryzen 7 7800X3D (3D V-Cache)',
      gpu: 'ASUS ProArt RTX 4070 Ti Super 16GB',
      ram: '32GB DDR5 6000MHz + SSD NVMe 2TB',
      cooling: 'Water Cooler 240mm + Fonte 850W Gold',
      pixPrice: 9899.90,
      image: 'assets/pichau/pc_cv450.webp'
    },
    high: {
      id: 'preset-high',
      name: 'Pichau Titan 4K Flagship',
      fps: '120+ FPS em 4K Ray Tracing',
      cpu: 'AMD Ryzen 9 7950X3D (16 Núcleos)',
      gpu: 'GeForce RTX 4080 Super 16GB OC',
      ram: '64GB DDR5 6000MHz + SSD NVMe 2TB Gen4',
      cooling: 'Water Cooler 360mm + Fonte 1000W Platinum',
      pixPrice: 14999.90,
      image: 'assets/pichau/pc_cv450.webp'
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
      { label: 'ASUS GeForce RTX 4070 Ti Super Dual OC 16GB', price: 4899.90 },
      { label: 'ASUS ProArt GeForce RTX 4070 Ti Super OC 16GB', price: 5299.90 }
    ],
    ram: [
      { label: '16GB DDR5 5600MHz + SSD NVMe 1TB', price: 799.90 },
      { label: '32GB Team Group T-Force Delta RGB DDR5 + SSD NVMe 2TB', price: 1599.90 }
    ],
    casePsu: [
      { label: 'Gabinete Pichau Seraph + Fonte 650W 80+ Bronze', price: 589.90 },
      { label: 'Gabinete Pichau Aquário CV450 + Water Cooler 240mm + 850W Gold', price: 1199.90 }
    ]
  }
};
