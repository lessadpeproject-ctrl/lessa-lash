// Configuração comercial e de marca da Lessa Lash (agnóstica de gateway de pagamento).
export const BRAND_CONFIG = {
  brandName: 'Lessa Lash',
  googleWalletEnabled: false,
  googleWalletEndpoint: '',
  slug: 'lessa-lash',
  tagline: 'Agenda, Mapa do Olhar e Kit Completo para Lash Designers',
  planMode: 'dual',
  priceMain: 37.90,
  pricePlanEssential: 19.90,
  pricePlanPro: 37.90,
  guaranteeDays: 7,
  // Gateway: 'pending' | 'kiwify' | 'cakto' | 'kirvano' | 'wiapy' | 'hotmart' | 'mercadopago' | 'stripe' | 'custom'
  gateway: 'pending',
  checkoutUrlEssential: '',
  checkoutUrlPro: '',
  // Rastreamento opcional (só carrega e dispara eventos quando preenchido com ID/URL real)
  metaPixelId: '',
  tiktokPixelId: '',
  utmifyScriptUrl: '',
  // Suporte e aviso legal (preencher dados reais antes da ativação comercial)
  whatsappSupport: '',
  supportWhatsapp: '',
  supportEmail: 'suporte@lessalash.com.br',
  legalEntityNotice: '[Preencher dados do produtor antes da ativação comercial]',
  isPreviewMode: true
}
