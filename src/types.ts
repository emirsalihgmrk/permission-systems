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

export interface Policy {
  id: string
  action: Action
  effect: Effect
  /** Log'da ve kod panelinde görünen insan-okur açıklama */
  description: string
  when: (ctx: AbacContext) => boolean
}

export interface DecisionLog {
  effect: Effect | 'none'
  text: string
}

export interface Decision {
  allowed: boolean
  logs: DecisionLog[]
}
