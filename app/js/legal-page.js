import { BRAND_CONFIG as B } from './brand-config.js'
import { initSalesTracking, trackSalesEvent } from './sales-tracking.js'

const brandName = B.brandName || 'Lessa Lash'
const supportEmail = B.supportEmail || 'suporte@lessalash.com.br'
const guaranteeDays = String(B.guaranteeDays || 7)
const legalNotice = B.legalEntityNotice || '[Preencher dados do produtor antes da ativação comercial]'

document.querySelectorAll('[data-brand]').forEach(el => {
  el.textContent = brandName
})

document.querySelectorAll('[data-support-email]').forEach(el => {
  el.textContent = supportEmail
  if (el.tagName === 'A') el.href = `mailto:${supportEmail}`
})

document.querySelectorAll('[data-guarantee-days]').forEach(el => {
  el.textContent = guaranteeDays
})

document.querySelectorAll('[data-legal-notice]').forEach(el => {
  el.textContent = legalNotice
})

// Rastreamento leve (nunca carrega scripts externos se metaPixelId / tiktokPixelId / utmifyScriptUrl estiverem vazios)
initSalesTracking(B)

// Lógica específica da página de Obrigado (/obrigado/)
if (document.body.dataset.page === 'obrigado') {
  const qs = new URLSearchParams(location.search)
  const orderId = (qs.get('order_id') || qs.get('transaction') || qs.get('sale_id') || '').trim()
  const rawPlan = (qs.get('plano') || qs.get('plan') || '').trim().toLowerCase()
  const planCode = rawPlan === 'essential' || rawPlan === 'essencial' ? 'essential' : 'pro'
  const planLabel = planCode === 'essential' ? 'Plano Essencial (Biblioteca A4)' : 'Plano Pro (Sistema Completo + Biblioteca A4)'
  const rawVal = Number(qs.get('valor') || qs.get('value') || '')
  const value = Number.isFinite(rawVal) && rawVal > 0
    ? rawVal
    : (planCode === 'essential' ? B.pricePlanEssential : B.pricePlanPro)

  const summaryEl = document.querySelector('#orderSummary')
  if (summaryEl) {
    if (orderId) {
      summaryEl.hidden = false
      summaryEl.textContent = `Pedido confirmado · ${planLabel} · Código ${orderId}`
    } else if (rawPlan) {
      summaryEl.hidden = false
      summaryEl.textContent = `${planLabel} · Pronto para liberação pelo e-mail de compra`
    }
  }

  // Dispara Purchase somente quando houver metaPixelId/tiktokPixelId real configurado e order_id válido (deduplicado)
  if (orderId) {
    trackSalesEvent('Purchase', {
      order_id: orderId,
      content_name: `${brandName} · ${planLabel}`,
      content_ids: [planCode],
      value,
      currency: 'BRL'
    }, B)
  }

  const supportWaEl = document.querySelector('#supportWaBtn')
  const waDigits = String(B.whatsappSupport || B.supportWhatsapp || '').replace(/\D/g, '')
  if (supportWaEl && waDigits.length >= 10) {
    const num = waDigits.length <= 11 ? `55${waDigits}` : waDigits
    const msg = `Olá! Acabei de adquirir a ${brandName}${orderId ? ' (pedido ' + orderId + ')' : ''} e preciso de ajuda com o acesso.`
    supportWaEl.href = `https://wa.me/${num}?text=${encodeURIComponent(msg)}`
    supportWaEl.hidden = false
  }
}
