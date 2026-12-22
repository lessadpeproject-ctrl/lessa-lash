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
  ['03', 'Mapa Cílios + Sobrancelhas', 'clientes', 'Mapa de cílios + diagrama I·A·C de sobrancelhas, anamnese digital e Cartão Fidelidade da cliente.'],
  ['04', 'Caixa, Despesas & Cola', 'caixa', 'Entradas, despesas por categoria, fixas mensais, reposição de estoque e alerta de validade da cola.'],
  ['05', 'Meu Site & Sinal', 'site', 'Link próprio, catálogo visual com fotos, 5 temas, sinal opcional (qualquer % com valor exato por serviço), QR Pix, Mercado Pago e InfinitePay.'],
  ['06', 'Biblioteca A4 (Inclusa no Pro)', 'fichas', '18 materiais A4 + 50 Fichas de Treino + 50 Mapas + 50 Atividades 1:1 já com o nome do seu estúdio.']
]

export const FALLBACK_CATALOG = [
  { id: 'caderno-treino-lash', category: 'Lash Design', title: 'Caderno de Treino de Cílios', subtitle: 'Da base do fio aos cinco mapas, com moldes em escala real.', pages: 11, file: 'imprimiveis/caderno-treino-lash.html', previewImage: 'preview-prints/caderno-treino-lash.png' },
  { id: 'colecao-mapas-formatos-olhos', category: 'Lash Design', title: 'Livro de Mapas Vol. 1: 20 Mapas por Formato de Olho', subtitle: 'Mapas M01 a M20 para sete formatos de olho e assimetria, com moldes 1:1.', pages: 11, file: 'imprimiveis/colecao-mapas-formatos-olhos.html', previewImage: 'preview-prints/colecao-mapas-formatos-olhos.png' },
  { id: 'colecao-mapas-efeitos-tendencias', category: 'Lash Design', title: 'Livro de Mapas Vol. 2: 18 Mapas de Efeitos & Tendências', subtitle: 'Mapas M21 a M38 (Wispy, Anime, Wet Look, Y, W, Fox, Delineador e Híbrido).', pages: 10, file: 'imprimiveis/colecao-mapas-efeitos-tendencias.html', previewImage: 'preview-prints/colecao-mapas-efeitos-tendencias.png' },
  { id: 'caderno-atividades-moldes-mapping', category: 'Lash Design', title: 'Caderno de Atividades Vol. 1: 20 Atividades e Moldes 1:1', subtitle: 'Atividades A01 a A20 com calibração 1:1, espelhamento e 4 pares recortáveis.', pages: 11, file: 'imprimiveis/caderno-atividades-moldes-mapping.html', previewImage: 'preview-prints/caderno-atividades-moldes-mapping.png' },
  { id: 'kit-sobrancelhas', category: 'Sobrancelhas', title: 'Kit Imprimível de Sobrancelhas', subtitle: 'Brow design e brow lamination, do mapa facial ao pós-cuidado.', pages: 5, file: 'imprimiveis/kit-sobrancelhas.html', previewImage: 'preview-prints/kit-sobrancelhas.png' },
  { id: 'kit-fichas-lash', category: 'Estúdio & Fichas', title: 'Kit de Fichas Profissionais de Cílios', subtitle: 'Anamnese, consentimento, dois cartões e controle de bancada.', pages: 4, file: 'imprimiveis/kit-fichas-lash.html', previewImage: 'preview-prints/kit-fichas-lash.png' }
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
  ['Como funciona o sinal no agendamento?', 'Você decide se quer cobrar sinal ou não e escolhe qualquer porcentagem (50%, 30%, 40%, 100% ou valor fixo). No Pix, o app gera automaticamente o QR Code oficial e o Copia e Cola; para Mercado Pago e InfinitePay, o app calcula e mostra o valor exato do link de cada serviço e avisa se você mudar o preço ou a porcentagem depois.'],
  ['A cliente consegue salvar o Cartão Fidelidade no celular?', 'Sim. Cada cliente recebe um link próprio com os selos e QR Code de conferência, pode baixar o cartão em imagem PNG de carteira digital, fixar na tela inicial e a arquitetura já está pronta para Carteira do Google (Google Wallet).'],
  ['Posso comprar só os arquivos imprimíveis A4 ou só o aplicativo?', 'No Plano Essencial (R$ 19,90) você leva apenas os arquivos imprimíveis A4 (18 materiais, 50 Fichas de Treino, 50 Mapas e 50 Atividades 1:1). No Plano Pro (R$ 37,90) você leva o Aplicativo Completo + toda a Biblioteca A4 como bônus, em pagamento único.'],
  ['Como funciona a garantia?', `Pagamento único, sem mensalidade, com garantia integral de ${guaranteeDays} dias após a compra (CDC Art. 49). Nesta prévia, nenhuma cobrança é processada.`]
]

export const TOUR=[
  [
    "meu-site-modelos",
    "Monte sua página",
    "Escolha um modelo pronto ou crie o seu. Coloque suas fotos e seus preços, defina o tempo de cada serviço e confira a prévia antes de salvar.",
    "app/#site"
  ],
  [
    "agendar-vitrine",
    "Veja como sua cliente agenda pelo link",
    "Ela filtra os trabalhos, compara fotos e escolhe um horário livre. Você decide se os preços aparecem e em quais dias atende.",
    "agendar/#reservar"
  ],
  [
    "hoje-whatsapp",
    "Organize as confirmações",
    "Na aba Hoje, consulte os retornos de manutenção e veja quem atende amanhã. Abra a mensagem no WhatsApp ou copie o texto para enviar.",
    "app/#hoje"
  ],
  [
    "agenda",
    "Confira a agenda",
    "Alterne entre dia e semana. Confira os horários de início e fim, registre uma falta ou conclua o atendimento com o valor recebido.",
    "app/#agenda"
  ],
  [
    "mapa-olhar",
    "Registre o desenho do olhar",
    "Na ficha da cliente, abra a anamnese, consulte uma sugestão de visagismo e ajuste os milímetros em cada zona do mapa.",
    "app/#clientes"
  ],
  [
    "caixa-fichas",
    "Acompanhe o caixa e o estoque",
    "Veja as entradas e despesas do mês, confira há quantos dias a cola foi aberta e simule o custo de cada trabalho.",
    "app/#caixa"
  ]
]
