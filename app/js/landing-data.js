// Dados editoriais e regras puras da landing page interativa Lessa Lash.
export const LOOKBOOK_EFFECTS = [
  {
    id: 'wispy-y',
    index: '01',
    name: 'Wispy · Y',
    family: 'Textura & Picos',
    image: 'mapping-wispy-brasileiro.webp',
    alt: 'Close-up editorial de extensão de cílios com efeito Wispy em fios Y',
    kind: 'lash',
    zones: [8, 12, 10, 14, 11],
    curve: 'C + D',
    thickness: '0.07 mm · Fio Y',
    shapeFit: 'Amendoado e Encapuzado',
    note: 'Intercala picos fechados mais longos com base preenchida em Y para textura leve de editorial.',
    avoid: 'Evitar picos acima de 14 mm em fios naturais curtos ou fragilizados.'
  },
  {
    id: 'fox-eye',
    index: '02',
    name: 'Fox Eye',
    family: 'Alongamento Angular',
    image: 'mapping-fox.webp',
    alt: 'Close-up editorial de extensão de cílios efeito Fox Eye com curvatura L e D',
    kind: 'lash',
    zones: [7, 8, 10, 12, 14],
    curve: 'L / M + D',
    thickness: '0.07 mm',
    shapeFit: 'Amendoado, Juntos e Redondo',
    note: 'Direcionamento inclinado para o canto externo cria linha de delineado e elevação lateral.',
    avoid: 'Em olhos caídos, reduzir 1 mm na zona 5 e migrar o pico para a zona 4.'
  },
  {
    id: 'boneca',
    index: '03',
    name: 'Boneca',
    family: 'Abertura Central',
    image: 'mapping-boneca.webp',
    alt: 'Close-up editorial de extensão de cílios efeito Boneca abrindo o centro do olhar',
    kind: 'lash',
    zones: [8, 10, 13, 11, 9],
    curve: 'CC / D',
    thickness: '0.07 mm',
    shapeFit: 'Pequeno, Separados e Amendoado',
    note: 'Concentra o pico central sobre a íris para ampliar a altura visual do olhar com suavidade.',
    avoid: 'Evitar em olhos naturalmente redondos ou muito proeminentes.'
  },
  {
    id: 'volume-brasileiro',
    index: '04',
    name: 'Volume Brasileiro',
    family: 'Preenchimento Estruturado',
    image: 'mapping-gatinho.webp',
    alt: 'Close-up editorial de extensão Volume Brasileiro com acabamento alinhado',
    kind: 'lash',
    zones: [8, 10, 12, 13, 12],
    curve: 'D',
    thickness: '0.07 mm · Fio Y',
    shapeFit: 'Amendoado, Caído e Encapuzado',
    note: 'Fios em Y criam entrelaçamento firme com retenção prolongada e acabamento aveludado.',
    avoid: 'Respeitar isolamento limpo na base para evitar acúmulo de adesivo.'
  },
  {
    id: 'brow-lamination',
    index: '05',
    name: 'Brow Lamination',
    family: 'Arquitetura de Sobrancelhas',
    image: 'brow-lamination-editorial.webp',
    alt: 'Close-up editorial de sobrancelha alinhada com técnica Brow Lamination',
    kind: 'brow',
    points: { I: '0 mm · Base nasal', A: '66% · Ponto alto', C: '100% · Cauda firme' },
    curve: 'Alinhamento 45° a 75°',
    thickness: 'Passo 1: 6–8 min · Passo 2: 6 min',
    shapeFit: 'Fios desalinhados, falhas leves ou arco baixo',
    note: 'Reestrutura a direção dos fios com mapa I · A · C em escala 1:1 e nutrição final.',
    avoid: 'Não executar sobre pele sensibilizada, ácidos recentes ou fios extremamente finos sem teste.'
  }
]

export const MINI_SITE_THEMES = [
  {
    id: 'atelier',
    appThemeId: 'porcelana',
    name: 'Atelier',
    mood: 'Claro arquitetônico · editorial',
    bg: '#FFFFFF',
    surface: '#F6F5F3',
    subtle: '#ECEAE6',
    text: '#141211',
    muted: '#5D5852',
    accent: '#141211',
    onAccent: '#FFFFFF',
    border: '#E2DFDA',
    font: 'Cormorant, Georgia, serif',
    fontLabel: 'Editorial Serifada',
    radius: '4px',
    cover: 'hero-lash-atendimento.webp',
    title: 'Seu olhar, desenhado sob medida',
    bio: 'Atendimento individual com Mapa do Olhar registrado em cada sessão e manutenção acompanhada.'
  },
  {
    id: 'espresso',
    appThemeId: 'expresso',
    name: 'Espresso',
    mood: 'Escuro sofisticado · champanhe',
    bg: '#161312',
    surface: '#211C1A',
    subtle: '#2C2522',
    text: '#F7F3EE',
    muted: '#C7BDB4',
    accent: '#C8A87A',
    onAccent: '#161312',
    border: '#3C332F',
    font: 'Cormorant, Georgia, serif',
    fontLabel: 'Editorial Luxo',
    radius: '4px',
    cover: 'mapping-fox.webp',
    title: 'Estúdio de cílios & visagismo',
    bio: 'Extensões autorais em fios Y, Fox Eye e volume técnico com reserva direta pelo link.'
  },
  {
    id: 'rose',
    appThemeId: 'lavanda',
    name: 'Rosé',
    mood: 'Suave contemporâneo · terracota',
    bg: '#FDFBFA',
    surface: '#F7F1EE',
    subtle: '#EFE5DF',
    text: '#231A17',
    muted: '#66554E',
    accent: '#8C4B3E',
    onAccent: '#FFFFFF',
    border: '#E6D8D0',
    font: 'Cormorant, Georgia, serif',
    fontLabel: 'Clássica Rosé',
    radius: '12px',
    cover: 'mapping-boneca.webp',
    title: 'Beleza leve no seu tempo',
    bio: 'Escolha seu efeito favorito, veja horários livres em tempo real e receba lembrete no WhatsApp.'
  },
  {
    id: 'botanico',
    appThemeId: 'oliva',
    name: 'Botânico',
    mood: 'Mineral orgânico · oliva',
    bg: '#F7F8F5',
    surface: '#FFFFFF',
    subtle: '#E9ECE4',
    text: '#1C2018',
    muted: '#555C4F',
    accent: '#465436',
    onAccent: '#FFFFFF',
    border: '#D7DDD0',
    font: 'Jakarta, sans-serif',
    fontLabel: 'Moderna Limpa',
    radius: '8px',
    cover: 'brow-lamination-editorial.webp',
    title: 'Cílios naturais & brow lamination',
    bio: 'Protocolos suaves com anamnese digital, ficha técnica salva e cuidados de retenção.'
  },
  {
    id: 'noite',
    appThemeId: 'nude',
    name: 'Noite',
    mood: 'Carvão minimalista · alto contraste',
    bg: '#0E0F12',
    surface: '#17191E',
    subtle: '#22252C',
    text: '#F4F5F7',
    muted: '#B4B8C2',
    accent: '#F4F5F7',
    onAccent: '#0E0F12',
    border: '#2E323C',
    font: 'Jakarta, sans-serif',
    fontLabel: 'Grotesca Editorial',
    radius: '2px',
    cover: 'mapping-wispy-brasileiro.webp',
    title: 'Agenda exclusiva · Studio Aurora',
    bio: 'Horários individuais com bloqueio automático de conflitos e confirmação em um toque.'
  }
]

export const MINI_SITE_DEMO_SERVICES = [
  {
    id: 'vol-br',
    name: 'Volume Brasileiro (Y)',
    category: 'Extensão de Cílios',
    duration: '120 min',
    price: 160,
    featured: true,
    image: 'mapping-wispy-brasileiro.webp',
    desc: 'Fios em Y com textura macia e ótima retenção.'
  },
  {
    id: 'fio-a-fio',
    name: 'Fio a Fio Clássico',
    category: 'Extensão de Cílios',
    duration: '90 min',
    price: 130,
    featured: false,
    image: 'mapping-natural.webp',
    desc: 'Acabamento leve acompanhando o desenho natural.'
  },
  {
    id: 'manut-15',
    name: 'Manutenção 15 dias',
    category: 'Manutenção',
    duration: '75 min',
    price: 95,
    featured: false,
    image: 'mapping-gatinho.webp',
    desc: 'Reposição rápida para manter o olhar alinhado.'
  },
  {
    id: 'brow-lam',
    name: 'Brow Lamination',
    category: 'Sobrancelhas',
    duration: '80 min',
    price: 145,
    featured: true,
    image: 'brow-lamination-editorial.webp',
    desc: 'Alinhamento dos fios com mapa I · A · C e nutrição.'
  }
]

export const MINI_SITE_DEMO_DAYS = [
  { label: 'Ter', date: '22/12', slots: ['09:00', '11:00', '14:00', '16:00'] },
  { label: 'Qua', date: '23/12', slots: ['08:30', '10:30', '14:30', '17:00'] },
  { label: 'Qui', date: '24/12', slots: ['09:00', '11:30', '15:00', '17:30'] },
  { label: 'Sáb', date: '26/12', slots: ['09:00', '10:30', '13:30', '15:30'] }
]

export const APP_SUBGROUPS = [
  {
    num: '01',
    title: 'Mapa do Olhar (Cílios + Sobrancelhas)',
    tag: 'Visagismo & I · A · C',
    href: './app/#clientes',
    summary: 'Registre o desenho de cílios (7 a 16 mm) e o mapa de sobrancelhas (pontos I, A e C, espessura e simetria) juntos na mesma ficha técnica da cliente.',
    bullets: [
      'Alternância direta: Cílios + Sobrancelhas, Só Cílios ou Só Sobrancelhas',
      'Consultor de visagismo por formato de olho + 9 presets de cílios e 6 arcos',
      'Cartão técnico PNG 1080×1350 pronto para salvar ou enviar'
    ]
  },
  {
    num: '02',
    title: 'Caixa, Despesas & Alerta da Cola',
    tag: 'Financeiro do Estúdio',
    href: './app/#caixa',
    summary: 'Controle entradas, sinais e todas as despesas da bancada sem planilha. Saiba seu lucro líquido real e há quantos dias a cola está aberta.',
    bullets: [
      'Atalhos 1 clique para aluguel, fios, cola nova, descartáveis e energia',
      'Despesas fixas mensais repetíveis + resumo automático por categoria',
      'Alerta visual de 25–30 dias da cola aberta + calculadora de preço por sessão'
    ]
  },
  {
    num: '03',
    title: 'Na Tela Inicial do Android e iPhone',
    tag: 'App Instalável · Sem Loja',
    href: './app/#hoje',
    summary: 'Funciona como aplicativo direto na tela inicial do seu celular, sem ocupar memória com loja de apps e sem pagar assinatura mensal.',
    bullets: [
      'Android (Chrome): botão "Instalar no celular" em 1 toque',
      'iPhone (Safari): guia rápido em 3 passos (Compartilhar ↑ → Tela de Início)',
      'Acesso instantâneo em tela cheia no celular, tablet ou computador'
    ]
  }
]

export const APP_MODULES = [
  ['01', 'Hoje & WhatsApp', 'hoje', 'Fila do dia com escolha Automático (pré-programado) ou Manual em 1 clique para amanhã e retornos.'],
  ['02', 'Agenda & Horários', 'agenda', 'Visão diária/semanal, escolha exata dos horários abertos, bloqueio de almoço e trava de conflitos.'],
  ['03', 'Mapa Cílios + Sobrancelhas', 'clientes', 'Em Clientes, registre os mapas de cílios e sobrancelhas I·A·C. Em Cartões Fidelidade, configure a meta e acompanhe selos e prêmios de todas as clientes.'],
  ['04', 'Caixa, Despesas & Cola', 'caixa', 'Entradas, despesas por categoria, fixas mensais, reposição de estoque e alerta de validade da cola.'],
  ['05', 'Meu Site & Sinal', 'site', 'Link próprio, catálogo visual com fotos, 5 temas, sinal opcional por porcentagem ou valor fixo calculado por serviço, QR Pix, Mercado Pago e InfinitePay.'],
  ['06', 'Biblioteca A4 (Inclusa no Pro)', 'fichas', '23 materiais A4 com 165 páginas por edição, incluindo 50 fichas de treino, 50 mapas e 50 atividades 1:1.']
]

export const FALLBACK_CATALOG = [
  {"id":"caderno-treino-lash","category":"Lash Design","title":"Caderno de Treino de Cílios","subtitle":"Da base do fio aos cinco mapas, com moldes em escala real.","pages":11,"file":"imprimiveis/caderno-treino-lash.html","previewImage":"preview-prints/caderno-treino-lash.png"},
  {"id":"atlas-mappings-lash","category":"Lash Design","title":"Atlas Visual de Mappings & Visagismo","subtitle":"Cinco mapas com fotos e medidas, sete leituras do olhar.","pages":2,"file":"imprimiveis/atlas-mappings-lash.html","previewImage":"preview-prints/atlas-mappings-lash.png"},
  {"id":"kit-fichas-lash","category":"Estúdio & Fichas","title":"Kit de Fichas Profissionais de Cílios","subtitle":"Anamnese, consentimento, dois cartões e controle de bancada.","pages":4,"file":"imprimiveis/kit-fichas-lash.html","previewImage":"preview-prints/kit-fichas-lash.png"},
  {"id":"kit-sobrancelhas","category":"Sobrancelhas","title":"Kit Imprimível de Sobrancelhas","subtitle":"Brow design e brow lamination, do mapa facial ao pós-cuidado.","pages":5,"file":"imprimiveis/kit-sobrancelhas.html","previewImage":"preview-prints/kit-sobrancelhas.png"},
  {"id":"guia-retencao-scripts","category":"Guias & Scripts","title":"Guia Rápido de Retenção & Cola","subtitle":"Tabela de adesivos, checklist e oito mensagens para WhatsApp.","pages":3,"file":"imprimiveis/guia-retencao-scripts.html","previewImage":"preview-prints/guia-retencao-scripts.png"},
  {"id":"kit-efeitos-brasileiros","category":"Lash Design","title":"Guia Visual de Curvaturas, Espessuras & Efeitos em Alta","subtitle":"Sete curvas, peso relativo e cinco mapas de treino por zonas.","pages":5,"file":"imprimiveis/kit-efeitos-brasileiros.html","previewImage":"preview-prints/kit-efeitos-brasileiros.png"},
  {"id":"kit-biosseguranca-politicas","category":"Estúdio & Fichas","title":"Kit Biossegurança, Teste de Sensibilidade & Políticas do Estúdio","subtitle":"Rotina de pinças e bancada, registro de 24 e 48 h, triagem e cartaz editável.","pages":4,"file":"imprimiveis/kit-biosseguranca-politicas.html","previewImage":"preview-prints/kit-biosseguranca-politicas.png"},
  {"id":"kit-cardapio-fidelidade","category":"Estúdio & Fichas","title":"Cardápio de Serviços, Cartão Fidelidade & Controle Mensal","subtitle":"Cardápio editável, quatro cartões por folha, metas, caixa e reposição.","pages":4,"file":"imprimiveis/kit-cardapio-fidelidade.html","previewImage":"preview-prints/kit-cardapio-fidelidade.png"},
  {"id":"kit-visagismo-henna-brow","category":"Sobrancelhas","title":"Visagismo Facial, Colorimetria de Henna & Treino de Sobrancelhas","subtitle":"Seis rostos, leitura de cor e três pranchas de treino progressivo.","pages":5,"file":"imprimiveis/kit-visagismo-henna-brow.html","previewImage":"preview-prints/kit-visagismo-henna-brow.png"},
  {"id":"pack-instagram-certificado","category":"Guias & Scripts","title":"Calendário 30 Dias de Instagram, Checklist de Foto & Certificado","subtitle":"Trinta pautas de bancada, fotos comparáveis, bio, Destaques e certificado editável.","pages":5,"file":"imprimiveis/pack-instagram-certificado.html","previewImage":"preview-prints/pack-instagram-certificado.png"},
  {"id":"colecao-mapas-formatos-olhos","category":"Lash Design","title":"Livro de Mapas Vol. 1: 20 Mapas por Formato de Olho","subtitle":"Mapas M01 a M20 para sete formatos de olho e assimetria, com moldes 1:1 para lápis.","pages":11,"file":"imprimiveis/colecao-mapas-formatos-olhos.html","previewImage":"preview-prints/colecao-mapas-formatos-olhos.png"},
  {"id":"colecao-mapas-efeitos-tendencias","category":"Lash Design","title":"Livro de Mapas Vol. 2: 18 Mapas de Efeitos, Texturas & Tendências","subtitle":"Mapas M21 a M38 (Wispy, Anime, Wet Look, Y, W, Fox, Delineador, Café e Híbrido) com moldes 1:1.","pages":10,"file":"imprimiveis/colecao-mapas-efeitos-tendencias.html","previewImage":"preview-prints/colecao-mapas-efeitos-tendencias.png"},
  {"id":"colecao-mapas-camadas-sobrancelhas","category":"Sobrancelhas","title":"Livro de Mapas Vol. 3: 12 Mapas de Camadas, Transições & Sobrancelhas","subtitle":"Camadas, mix de curvas e correções em cílios (M39–M44) e seis moldes 1:1 de sobrancelhas (M45–M50).","pages":7,"file":"imprimiveis/colecao-mapas-camadas-sobrancelhas.html","previewImage":"preview-prints/colecao-mapas-camadas-sobrancelhas.png"},
  {"id":"caderno-atividades-moldes-mapping","category":"Lash Design","title":"Caderno de Atividades Vol. 1: 20 Atividades de Desenho, Pad & Moldes 1:1","subtitle":"Atividades A01 a A20 com calibração 1:1, espelhamento, testes de moldes, 4 pares recortáveis e prova prática.","pages":11,"file":"imprimiveis/caderno-atividades-moldes-mapping.html","previewImage":"preview-prints/caderno-atividades-moldes-mapping.png"},
  {"id":"caderno-atividades-pinca-fios-fans","category":"Lash Design","title":"Caderno de Atividades Vol. 2: 18 Atividades de Pinça, Acoplamento, Direcionamento & Fans","subtitle":"Atividades A21 a A38 de gota a lápis, zona segura, acoplamento, 90°, fans 2D a 6D, fios Y/W e autoavaliação.","pages":10,"file":"imprimiveis/caderno-atividades-pinca-fios-fans.html","previewImage":"preview-prints/caderno-atividades-pinca-fios-fans.png"},
  {"id":"caderno-atividades-sobrancelha-visagismo","category":"Sobrancelhas","title":"Caderno de Atividades Vol. 3: 12 Atividades de Desenho, Moldes & Treino de Sobrancelhas","subtitle":"Atividades A39 a A50 com pontos I/A/C em 1:1, simetria, fios realistas, degradê a lápis, lamination e desafio combinado.","pages":7,"file":"imprimiveis/caderno-atividades-sobrancelha-visagismo.html","previewImage":"preview-prints/caderno-atividades-sobrancelha-visagismo.png"},
  {"id":"catalogo-modelos-precos","category":"Estúdio & Fichas","title":"Catálogo Visual de Modelos & Tabela de Preços Editável","subtitle":"Oito estilos ilustrados com preço, duração, manutenção e cuidados para preencher.","pages":4,"file":"imprimiveis/catalogo-modelos-precos.html","previewImage":"preview-prints/catalogo-modelos-precos.png"},
  {"id":"kit-placa-qrcode-agendamento","category":"Estúdio & Fichas","title":"Kit Placa QR Code de Bancada & Cartões de Agendamento Online","subtitle":"Duas placas de bancada com espaço de 60 × 60 mm e quatro cartões de retorno.","pages":2,"file":"imprimiveis/kit-placa-qrcode-agendamento.html","previewImage":"preview-prints/kit-placa-qrcode-agendamento.png"},
  {"id":"fichas-treino-mod1-pinca-cola","category":"Lash Design","title":"Fichas de treino 1 · Pinça, cola e base perfeita","subtitle":"T01–T10 · Dez fichas individuais com três rodadas de prática e revisão por folha.","pages":11,"file":"imprimiveis/fichas-treino-mod1-pinca-cola.html","previewImage":"preview-prints/fichas-treino-mod1-pinca-cola.png"},
  {"id":"fichas-treino-mod2-fios-fans","category":"Lash Design","title":"Fichas de treino 2 · Fios tecnológicos Y/W e fans","subtitle":"T11–T20 · Dez fichas individuais com três rodadas de prática e revisão por folha.","pages":11,"file":"imprimiveis/fichas-treino-mod2-fios-fans.html","previewImage":"preview-prints/fichas-treino-mod2-fios-fans.png"},
  {"id":"fichas-treino-mod3-mappings-1para1","category":"Lash Design","title":"Fichas de treino 3 · Mappings práticos 1:1 na bancada","subtitle":"T21–T30 · Dez fichas individuais com três rodadas de prática e revisão por folha.","pages":11,"file":"imprimiveis/fichas-treino-mod3-mappings-1para1.html","previewImage":"preview-prints/fichas-treino-mod3-mappings-1para1.png"},
  {"id":"fichas-treino-mod4-camadas-velocidade","category":"Lash Design","title":"Fichas de treino 4 · Camadas, retenção e velocidade","subtitle":"T31–T40 · Dez fichas individuais com três rodadas de prática e revisão por folha.","pages":11,"file":"imprimiveis/fichas-treino-mod4-camadas-velocidade.html","previewImage":"preview-prints/fichas-treino-mod4-camadas-velocidade.png"},
  {"id":"fichas-treino-mod5-sobrancelhas-brow","category":"Sobrancelhas","title":"Fichas de treino 5 · Sobrancelhas, henna e Brow Lamination","subtitle":"T41–T50 · Dez fichas individuais com três rodadas de prática e revisão por folha.","pages":11,"file":"imprimiveis/fichas-treino-mod5-sobrancelhas-brow.html","previewImage":"preview-prints/fichas-treino-mod5-sobrancelhas-brow.png"}
]

export const WA_SIM_INITIAL = {
  appointmentId: 'sim-marina',
  clientName: 'Marina Reis',
  firstName: 'Marina',
  studioName: 'Studio Aurora',
  service: 'Volume Brasileiro (Y)',
  dateLabel: 'Amanhã',
  time: '09:00',
  status: 'pending' // 'pending' | 'confirmed' | 'reschedule'
}

export function transitionWaSimulation(state, action) {
  if (action === 'confirm') {
    return {
      ...state,
      status: 'confirmed',
      statusLabel: 'Confirmado',
      replyClient: 'Confirmar horário',
      replyBot: `Horário confirmado, ${state.firstName}. Esperamos você amanhã às ${state.time} no ${state.studioName}.`
    }
  }
  if (action === 'reschedule') {
    return {
      ...state,
      status: 'reschedule',
      statusLabel: 'Remarcação solicitada',
      replyClient: 'Pedir remarcação',
      replyBot: `Aviso recebido, ${state.firstName}. O ${state.studioName} já foi notificado para enviar novos horários.`
    }
  }
  return {
    ...WA_SIM_INITIAL,
    statusLabel: 'Aguardando confirmação',
    replyClient: '',
    replyBot: ''
  }
}

export const FAQ_ITEMS = (guaranteeDays = 7) => [
  ['O aplicativo funciona no Android, no iPhone e no computador?', 'Sim. Você adiciona o Lessa Lash direto na tela inicial do Android (Chrome) ou do iPhone (Safari) com o guia passo a passo dentro do próprio app, além de abrir normalmente no computador.'],
  ['Como funciona o WhatsApp Automático vs. Manual?', 'Na Central WhatsApp você escolhe entre modo Manual (1 clique para abrir a mensagem pronta no WhatsApp) ou Automático pré-programado para confirmações de amanhã e retornos de manutenção. O modo Manual funciona imediatamente sem custo; o envio em segundo plano roda assim que o número oficial WhatsApp Cloud API for conectado na nuvem.'],
  ['Como funciona o sinal no agendamento?', 'Você pode deixar o sinal desligado, escolher qualquer porcentagem de 1% a 100% ou definir um valor fixo. O app gera o QR Code Pix, calcula o valor exato do link de cada serviço para Mercado Pago ou InfinitePay e avisa quando o valor muda.'],
  ['A cliente consegue salvar o Cartão Fidelidade no celular?', 'Sim. Em Clientes → Cartões Fidelidade você configura o programa, acompanha os selos e registra os resgates. Envie o link pela ficha individual. A cliente pode baixar o cartão em PNG ou guardar o link na tela inicial.'],
  ['Posso comprar só os arquivos imprimíveis A4 ou só o aplicativo?', 'No Plano Essencial (R$ 19,90) você leva apenas os arquivos imprimíveis A4 (23 materiais A4 com 165 páginas por edição, incluindo 50 fichas de treino, 50 mapas e 50 atividades 1:1). No Plano Pro (R$ 37,90) você leva o Aplicativo Completo + toda a Biblioteca A4 como bônus, em pagamento único.'],
  ['Como funciona a garantia?', `Pagamento único, sem mensalidade, com garantia integral de ${guaranteeDays} dias após a compra (CDC Art. 49). Nesta prévia, nenhuma cobrança é processada.`]
]

export const TOUR=[
  [
    "meu-site-modelos",
    "Defina o sinal em Meu Site",
    "Escolha uma porcentagem, informe um valor fixo ou desligue o sinal. O app calcula quanto cobrar em cada serviço e avisa se o link de pagamento precisar de atualização.",
    "app/#site"
  ],
  [
    "agendar-vitrine",
    "Veja o agendamento da cliente",
    "Pelo link na bio, a cliente compara fotos, filtra serviços e escolhe um dos horários que você liberou.",
    "agendar/#reservar"
  ],
  [
    "hoje-whatsapp",
    "Central WhatsApp",
    "Organize confirmações e retornos. No modo manual, abra a mensagem pronta. O envio automático requer conexão com a API oficial do WhatsApp.",
    "app/#whatsapp"
  ],
  [
    "agenda",
    "Abra horários e reserve o almoço",
    "Escolha os dias de atendimento e os horários disponíveis. Bloqueie a pausa de almoço para evitar reservas nesse intervalo.",
    "app/#agenda"
  ],
  [
    "mapa-olhar",
    "Cartões Fidelidade e mapas em Clientes",
    "Veja quem tem prêmio pronto, some selos e registre resgates. Abra a ficha individual para consultar o mapa de cílios e o de sobrancelhas com os pontos I·A·C.",
    "app/#fidelidade"
  ],
  [
    "caixa-fichas",
    "Confira as despesas por categoria",
    "Compare entradas e despesas do mês, confira o lucro e veja quanto foi para aluguel, materiais e outras categorias.",
    "app/#caixa"
  ]
]
