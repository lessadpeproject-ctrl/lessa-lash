// Cliente leve do Supabase para a Lessa Lash (somente URL pública + chave publicável).
// Nunca coloque chaves secretas ou service_role no front-end.

export const SUPABASE_CONFIG = {
  url: 'https://zxdhgikvdhnxvacytlwp.supabase.co',
  publishableKey: 'sb_publishable_lNKx-9G5HxwidtjiUnxj2Q_MsqGcrhs',
}

const AUTH_STORAGE_KEY = 'lessa_lash_auth_v1'

export function isSupabaseConfigured() {
  return Boolean(SUPABASE_CONFIG.url && SUPABASE_CONFIG.publishableKey)
}

async function parseResponse(response) {
  const text = await response.text()
  let data = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }
  if (!response.ok) {
    const msg =
      (data && typeof data === 'object' && (data.msg || data.error_description || data.message || data.hint || data.error)) ||
      'Não foi possível concluir a operação no servidor.'
    throw new Error(msg)
  }
  return data
}

export async function rpc(fnName, params = {}, accessToken = '') {
  if (!isSupabaseConfigured()) {
    throw new Error('Banco na nuvem não configurado.')
  }
  const headers = {
    apikey: SUPABASE_CONFIG.publishableKey,
    'Content-Type': 'application/json',
  }
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`
  const response = await fetch(`${SUPABASE_CONFIG.url}/rest/v1/rpc/${encodeURIComponent(fnName)}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  })
  return parseResponse(response)
}

export async function getPublicStudioBooking(slug) {
  if (!slug || !isSupabaseConfigured()) return null
  return rpc('get_public_studio_booking', { p_slug: String(slug).trim().toLowerCase() })
}

export async function createPublicBooking({ slug, serviceId, date, time, name, phone }) {
  return rpc('create_public_booking', {
    p_slug: String(slug).trim().toLowerCase(),
    p_service_id: serviceId,
    p_date: date,
    p_time: time,
    p_client_name: name,
    p_client_phone: phone,
  })
}

// ---------- Autenticação leve via Magic Link (acesso pós-compra) ----------

export function getSavedAuthSession(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return null
  try {
    const raw = storage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !parsed.access_token) return null
    if (parsed.expires_at && Date.now() > parsed.expires_at) {
      storage.removeItem(AUTH_STORAGE_KEY)
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export function saveAuthSession(session, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage || !session?.access_token) return null
  try {
    storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
  } catch { /* noop */ }
  return session
}

export function clearAuthSession(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return
  try {
    storage.removeItem(AUTH_STORAGE_KEY)
  } catch { /* noop */ }
}

export function parseAuthCallbackFromHash(hashString = typeof location !== 'undefined' ? location.hash : '') {
  if (!hashString || !hashString.includes('access_token=')) return null
  const clean = hashString.startsWith('#') ? hashString.slice(1) : hashString
  const params = new URLSearchParams(clean)
  const accessToken = params.get('access_token')
  if (!accessToken) return null
  const expiresIn = Number(params.get('expires_in') || 3600)
  return {
    access_token: accessToken,
    refresh_token: params.get('refresh_token') || '',
    token_type: params.get('token_type') || 'bearer',
    expires_at: Date.now() + Math.max(60, expiresIn) * 1000,
  }
}

export async function sendMagicLink(email, redirectTo = typeof location !== 'undefined' ? location.origin + location.pathname : '') {
  if (!isSupabaseConfigured()) {
    throw new Error('Autenticação na nuvem não configurada.')
  }
  const cleanEmail = String(email || '').trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Informe um e-mail válido.')
  }
  const response = await fetch(`${SUPABASE_CONFIG.url}/auth/v1/otp`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_CONFIG.publishableKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: cleanEmail,
      create_user: true,
      email_redirect_to: redirectTo || undefined,
    }),
  })
  return parseResponse(response)
}

export async function fetchAuthUser(accessToken) {
  if (!accessToken || !isSupabaseConfigured()) return null
  const response = await fetch(`${SUPABASE_CONFIG.url}/auth/v1/user`, {
    method: 'GET',
    headers: {
      apikey: SUPABASE_CONFIG.publishableKey,
      Authorization: `Bearer ${accessToken}`,
    },
  })
  return parseResponse(response)
}

export async function claimMyEntitlements(accessToken) {
  if (!accessToken) throw new Error('Sessão não autenticada.')
  return rpc('claim_my_entitlements', {}, accessToken)
}

export async function getMyEntitlements(accessToken) {
  if (!accessToken || !isSupabaseConfigured()) return []
  const response = await fetch(
    `${SUPABASE_CONFIG.url}/rest/v1/user_entitlements?select=id,plan_code,status,wa_credits_included,granted_at,revoked_at&order=granted_at.desc`,
    {
      method: 'GET',
      headers: {
        apikey: SUPABASE_CONFIG.publishableKey,
        Authorization: `Bearer ${accessToken}`,
      },
    }
  )
  return parseResponse(response)
}
