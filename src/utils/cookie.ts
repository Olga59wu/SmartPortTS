export type CookieOptions = {
  days?: number
  path?: string
  domain?: string
  secure?: boolean
  sameSite?: 'Lax' | 'Strict' | 'None'
}

function encode(v: string) { return encodeURIComponent(v) }
function decode(v: string) { try { return decodeURIComponent(v) } catch { return v } }

function set(name: string, value: string, opts: CookieOptions = {}) {
  const {
    days = 7,
    path = '/',
    domain,
    secure = false,
    sameSite = 'Lax',
  } = opts
  let cookie = `${encode(name)}=${encode(value)}`
  if (days) {
    const d = new Date()
    d.setTime(d.getTime() + days * 864e5)
    cookie += `; Expires=${d.toUTCString()}`
  }
  cookie += `; Path=${path}`
  if (domain) cookie += `; Domain=${domain}`
  if (secure) cookie += `; Secure`
  if (sameSite) cookie += `; SameSite=${sameSite}`
  document.cookie = cookie
}

function get(name: string): string | null {
  const key = `${encode(name)}=`
  const parts = document.cookie.split(';').map(s => s.trim())
  for (const p of parts) if (p.startsWith(key)) return decode(p.slice(key.length))
  return null
}

function remove(name: string, opts: Omit<CookieOptions, 'days'> = {}) {
  set(name, '', { ...opts, days: -1 })
}

export default { set, get, remove }