import type { AbacContext, PermissionMatrix, Role, Rule } from '../types'
import { ROLES } from '../types'
import { useRbacStore } from '../stores/rbacStore'
import { useAbacStore } from '../stores/abacStore'

/** URL'de taşınan tüm oynanabilir durum. Kurallar da dahil — özel kurallar paylaşılır. */
export interface ShareState {
  rbac: { activeRole: Role; permissions: PermissionMatrix }
  abac: { ctx: AbacContext; rules: Rule[] }
}

const HASH_KEY = 's'

/* ---------- UTF-8 güvenli base64url (Türkçe açıklamalar için) ---------- */

function toBase64Url(json: string): string {
  const bytes = new TextEncoder().encode(json)
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/')
  const bin = atob(b64)
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0))
  return new TextDecoder().decode(bytes)
}

/* ---------- serileştirme ---------- */

/** Her iki store'un anlık durumunu okuyup paylaşılabilir bir dizeye çevirir. */
export function encodeState(): string {
  const rbac = useRbacStore.getState()
  const abac = useAbacStore.getState()
  const state: ShareState = {
    rbac: { activeRole: rbac.activeRole, permissions: rbac.permissions },
    abac: { ctx: abac.ctx, rules: abac.rules },
  }
  return toBase64Url(JSON.stringify(state))
}

function isValid(s: unknown): s is ShareState {
  if (!s || typeof s !== 'object') return false
  const { rbac, abac } = s as Record<string, unknown>
  const r = rbac as Record<string, unknown> | undefined
  const a = abac as Record<string, unknown> | undefined
  if (!r || !ROLES.includes(r.activeRole as Role) || typeof r.permissions !== 'object') return false
  const ctx = a?.ctx as Record<string, unknown> | undefined
  if (!a || !ctx || typeof ctx.hour !== 'number' || !Array.isArray(a.rules)) return false
  return true
}

/** Dizeyi çözer; biçim bozuksa `null` döner (asla fırlatmaz). */
export function decodeState(raw: string): ShareState | null {
  try {
    const parsed = JSON.parse(fromBase64Url(raw))
    return isValid(parsed) ? parsed : null
  } catch {
    return null
  }
}

/** Çözülmüş durumu store'lara yazar. Render öncesi de çağrılabilir. */
export function applyState(s: ShareState): void {
  useRbacStore.getState().setAll({ activeRole: s.rbac.activeRole, permissions: s.rbac.permissions })
  useAbacStore.getState().setAll({ ctx: s.abac.ctx, rules: s.abac.rules })
}

/* ---------- URL hash köprüsü ---------- */

/** Sayfa açılışında hash'te paylaşılmış durum varsa yükler. */
export function hydrateFromHash(): void {
  const raw = new URLSearchParams(location.hash.slice(1)).get(HASH_KEY)
  if (!raw) return
  const decoded = decodeState(raw)
  if (decoded) applyState(decoded)
}

/** Güncel durumu hash'e yazar ve paylaşılabilir tam URL'yi döndürür. */
export function writeStateToHash(): string {
  const params = new URLSearchParams()
  params.set(HASH_KEY, encodeState())
  location.hash = params.toString()
  return location.href
}
