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
    cover: 'bancada-app-caderno-lifestyle.webp',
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

export const APP_MODULES = [
  ['01', 'Hoje & WhatsApp', 'hoje', 'Radar de manutenção 15/20/25 dias e fila do dia com 8 modelos prontos em 1 clique.'],
  ['02', 'Agenda Inteligente', 'agenda', 'Visão diária e semanal com bloqueio de sobreposição e fechamento direto no caixa.'],
  ['03', 'Mapa do Olhar', 'clientes', 'Consultor de visagismo, 9 presets brasileiros, cartão PNG e ficha de sobrancelha.'],
  ['04', 'Caixa & Cola', 'caixa', 'Entradas, despesas, cálculo real por sessão e alerta de validade da cola aberta.'],
  ['05', 'Meu Mini-Site', 'site', 'Link próprio para a bio, 5 estilos prontos, galeria, regras e QR Code imprimível.'],
  ['06', 'Biblioteca A4', 'fichas', '18 materiais em escala real (110 páginas) já preenchidos com os dados do seu estúdio.']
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
  ['Funciona em Android, iPhone e computador?', 'Sim. O acesso acontece direto pelo navegador, sem precisar baixar aplicativo de loja. Você também pode salvar na tela inicial como atalho.'],
  ['Como funciona a confirmação no WhatsApp?', 'No modo incluso do app, a Central WhatsApp monta sua fila do dia com 8 modelos editáveis e abre cada conversa pronta em 1 clique. O projeto também já está preparado para confirmação automática via API oficial da Meta.'],
  ['Posso personalizar o meu link de agendamento?', 'Sim. Na aba Site você define o endereço do estúdio, escolhe entre os 5 temas prontos, adiciona fotos, regras e baixa o QR Code pronto para a bancada.'],
  ['Como imprimo os 18 materiais em escala real 1:1?', 'Abra qualquer material na aba Fichas e clique em Imprimir A4 / Salvar PDF usando papel A4 e escala 100%, mantendo as medidas reais em milímetros.'],
  ['Tem mensalidade?', 'Não. A proposta é pagamento único com acesso vitalício aos itens do plano escolhido. Nesta prévia, nenhuma cobrança é processada.'],
  ['Como funciona a garantia?', `A oferta prevê ${guaranteeDays} dias após a compra para solicitar reembolso integral.`]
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
