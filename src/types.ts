/** Alan modeli — tüm uygulama bu tiplerin üzerine kurulu. */

export type Role = 'Admin' | 'Editor' | 'Viewer'
export type ResourceKind = 'Document' | 'Project'
export type Action = 'read' | 'write' | 'delete'

export const ROLES: Role[] = ['Admin', 'Editor', 'Viewer']
export const RESOURCES: ResourceKind[] = ['Document', 'Project']
export const ACTIONS: Action[] = ['read', 'write', 'delete']

/** rol → kaynak → aksiyon → izin var mı */
export type PermissionMatrix = Record<Role, Record<ResourceKind, Record<Action, boolean>>>

/* ---------- ABAC ---------- */

export type IpLocation = 'office' | 'outside'

/** Karar anında motorun elindeki bağlam (öznitelikler). */
export interface AbacContext {
  /** 0–23; mesai 09–18 arası kabul edilir */
  hour: number
  location: IpLocation
  /** Bu switch "Document" kaynağının sahipliğini temsil eder */
  isOwner: boolean
}

export type Effect = 'allow' | 'deny'

/** Bir kuralın dayandığı öznitelik. `workingHours`, saatten türetilir (09–18). */
export type ConditionAttr = 'location' | 'isOwner' | 'workingHours'

/**
 * Tek bir koşul cümlesi. Fonksiyon yerine **veri** olduğu için serileştirilebilir
 * (URL'de paylaşılır) ve kullanıcı tarafından bir formla üretilebilir.
 *   - location  → value: IpLocation ('office' | 'outside')
 *   - isOwner   → value: boolean
 *   - workingHours → value: boolean
 */
export interface Condition {
  attr: ConditionAttr
  value: string | boolean
}

/**
 * Serileştirilebilir kural. `conditions` dizisindeki tüm koşullar AND'lenir;
 * boş dizi "her zaman eşleşir" demektir. Eski fonksiyon-tabanlı `Policy`'nin yerini alır.
 */
export interface Rule {
  id: string
  action: Action
  effect: Effect
  /** Log'da ve kod panelinde görünen insan-okur açıklama */
  description: string
  conditions: Condition[]
}

export interface DecisionLog {
  effect: Effect | 'none'
  text: string
}

export interface Decision {
  allowed: boolean
  logs: DecisionLog[]
}
