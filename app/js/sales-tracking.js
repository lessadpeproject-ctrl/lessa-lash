// Rastreamento de UTMs e eventos de venda (agnóstico de gateway · zero scripts quebrados se vazio).

export const TRACKING_KEYS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'src',
  'sck',
  'fbclid',
  'ttclid'
]

const UTM_STORAGE_KEY = 'lessa_lash_utm_v1'
const PURCHASE_DEDUP_KEY = 'lessa_lash_purchase_dedup_v1'

export function extractTrackingParams(searchString = '') {
  const out = {}
  if (!searchString) return out
  const raw = String(searchString).startsWith('?') ? String(searchString) : '?' + String(searchString)
  const params = new URLSearchParams(raw)
  for (const key of TRACKING_KEYS) {
    const val = params.get(key)
    if (val && val.trim()) {
      out[key] = val.trim().slice(0, 200)
    }
  }
  return out
}

export function mergeTrackingParams(existing = {}, incoming = {}) {
  const merged = {}
  for (const key of TRACKING_KEYS) {
    const nextVal = incoming && typeof incoming[key] === 'string' && incoming[key].trim()
      ? incoming[key].trim().slice(0, 200)
      : existing && typeof existing[key] === 'string' && existing[key].trim()
        ? existing[key].trim().slice(0, 200)
        : ''
    if (nextVal) merged[key] = nextVal
  }
  return merged
}

export function readTrackingParams(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return {}
  try {
    const raw = storage.getItem(UTM_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return mergeTrackingParams({}, parsed)
  } catch {
    return {}
  }
}

export function persistTrackingParams(
  searchString = typeof location !== 'undefined' ? location.search : '',
  storage = typeof localStorage !== 'undefined' ? localStorage : null
) {
  const existing = readTrackingParams(storage)
  const incoming = extractTrackingParams(searchString)
  const merged = mergeTrackingParams(existing, incoming)
  if (storage && Object.keys(merged).length > 0) {
    try {
      storage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged))
    } catch { /* modo privado sem cota */ }
  }
  return merged
}

export function isRealCheckoutUrl(url, isPreviewMode = false) {
  if (isPreviewMode) return false
  if (!url || typeof url !== 'string') return false
  const trimmed = url.trim()
  if (!trimmed || trimmed.startsWith('#')) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function buildCheckoutUrl(baseUrl, trackingParams = {}, extraParams = {}) {
  const url = new URL(String(baseUrl).trim())
  const combined = { ...trackingParams, ...extraParams }
  for (const [key, val] of Object.entries(combined)) {
    if (val === undefined || val === null) continue
    const clean = String(val).trim()
    if (!clean) continue
    if (!url.searchParams.has(key)) {
      url.searchParams.set(key, clean)
    }
  }
  return url.toString()
}

export function hasPurchaseBeenTracked(orderId, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!orderId || !storage) return false
  try {
    const raw = storage.getItem(PURCHASE_DEDUP_KEY)
    const list = raw ? JSON.parse(raw) : []
    return Array.isArray(list) && list.includes(String(orderId))
  } catch {
    return false
  }
}

export function markPurchaseTracked(orderId, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!orderId || !storage) return
  try {
    const raw = storage.getItem(PURCHASE_DEDUP_KEY)
    const list = Array.isArray(raw ? JSON.parse(raw) : []) ? JSON.parse(raw || '[]') : []
    const id = String(orderId)
    if (!list.includes(id)) {
      list.push(id)
      storage.setItem(PURCHASE_DEDUP_KEY, JSON.stringify(list.slice(-30)))
    }
  } catch { /* noop */ }
}

function isValidPixelId(id) {
  return typeof id === 'string' && /^[0-9A-Za-z_-]{5,40}$/.test(id.trim())
}

function isValidHttpsUrl(url) {
  if (!url || typeof url !== 'string') return false
  try {
    return new URL(url.trim()).protocol === 'https:'
  } catch {
    return false
  }
}

export function loadMetaPixel(pixelId) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  if (!isValidPixelId(pixelId)) return false
  const cleanId = pixelId.trim()
  if (window.__lessaMetaPixelLoaded === cleanId) return true
  if (typeof window.fbq !== 'function') {
    const fbq = function (...args) {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, args)
      else fbq.queue.push(args)
    }
    fbq.push = fbq
    fbq.loaded = true
    fbq.version = '2.0'
    fbq.queue = []
    window.fbq = fbq
    window._fbq = fbq
    const s = document.createElement('script')
    s.async = true
    s.src = 'https://connect.facebook.net/en_US/fbevents.js'
    document.head.appendChild(s)
  }
  window.fbq('init', cleanId)
  window.__lessaMetaPixelLoaded = cleanId
  return true
}

export function loadTikTokPixel(pixelId) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false
  if (!isValidPixelId(pixelId)) return false
  const cleanId = pixelId.trim()
  if (window.__lessaTiktokPixelLoaded === cleanId) return true
  if (!window.ttq) {
    const ttq = []
    const methods = ['page', 'track', 'identify', 'instances', 'debug', 'on', 'off', 'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie']
    for (const m of methods) {
      ttq[m] = (...args) => ttq.push([m, ...args])
    }
    ttq.load = id => {
      const s = document.createElement('script')
      s.async = true
      s.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${encodeURIComponent(id)}&lib=ttq`
      document.head.appendChild(s)
    }
    window.ttq = ttq
  }
  window.ttq.load(cleanId)
  window.__lessaTiktokPixelLoaded = cleanId
  return true
}

export function loadUtmify(scriptUrl) {
  if (typeof document === 'undefined' || !isValidHttpsUrl(scriptUrl)) return false
  const cleanUrl = scriptUrl.trim()
  if (document.querySelector(`script[data-utmify="${cleanUrl}"]`)) return true
  const s = document.createElement('script')
  s.async = true
  s.defer = true
  s.src = cleanUrl
  s.dataset.utmify = cleanUrl
  document.head.appendChild(s)
  return true
}

export function trackSalesEvent(eventName, payload = {}, config = {}, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (typeof window === 'undefined') return { sent: false, reason: 'no_window' }
  const hasMeta = isValidPixelId(config.metaPixelId)
  const hasTikTok = isValidPixelId(config.tiktokPixelId)
  if (!hasMeta && !hasTikTok) return { sent: false, reason: 'no_pixel_configured' }

  const orderId = payload?.order_id ? String(payload.order_id).trim() : ''
  if (eventName === 'Purchase' && orderId && hasPurchaseBeenTracked(orderId, storage)) {
    return { sent: false, reason: 'duplicate_purchase', orderId }
  }

  const cleanPayload = { ...payload }
  delete cleanPayload.order_id

  if (hasMeta) {
    loadMetaPixel(config.metaPixelId)
    if (typeof window.fbq === 'function') {
      if (orderId) {
        window.fbq('track', eventName, cleanPayload, { eventID: `${eventName.toLowerCase()}_${orderId}` })
      } else {
        window.fbq('track', eventName, cleanPayload)
      }
    }
  }

  if (hasTikTok) {
    loadTikTokPixel(config.tiktokPixelId)
    if (window.ttq && typeof window.ttq.track === 'function') {
      if (eventName === 'PageView' && typeof window.ttq.page === 'function') {
        window.ttq.page()
      } else {
        const ttMap = {
          ViewContent: 'ViewContent',
          InitiateCheckout: 'InitiateCheckout',
          Purchase: 'CompletePayment'
        }
        window.ttq.track(ttMap[eventName] || eventName, cleanPayload)
      }
    }
  }

  if (eventName === 'Purchase' && orderId) {
    markPurchaseTracked(orderId, storage)
  }

  return { sent: true, eventName, orderId: orderId || null }
}

export function initSalesTracking(config = {}, options = {}) {
  const params = persistTrackingParams()
  if (config.utmifyScriptUrl) loadUtmify(config.utmifyScriptUrl)
  if (isValidPixelId(config.metaPixelId) || isValidPixelId(config.tiktokPixelId)) {
    trackSalesEvent('PageView', {}, config)
    if (options.viewContent) {
      trackSalesEvent('ViewContent', options.viewContent, config)
    }
  }
  return params
}
