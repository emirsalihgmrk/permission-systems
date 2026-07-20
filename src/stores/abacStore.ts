import { create } from 'zustand'
import type { AbacContext, Action, Decision, Rule } from '../types'
import { matchesRule, workingHours } from '../lib/conditions'

// Geriye dönük uyum: bu semboller eskiden burada tanımlıydı, şimdi conditions.ts'te.
export { WORK_START, WORK_END, workingHours } from '../lib/conditions'
/** @deprecated `workingHours` kullan — eski çağrı yerleri için köprü. */
export const isWorkingHours = workingHours

/**
 * Varsayılan kural seti. Gerçek motorlardaki (ör. XACML) gibi iki katman var:
 *   1) deny-override: eşleşen tek bir `deny` bile kararı reddeder,
 *   2) default-deny: hiçbir kural eşleşmezse cevap yine "hayır"dır.
 * Kurallar artık fonksiyon değil **veri** — serileştirilebilir ve düzenlenebilir.
 */
export const DEFAULT_RULES: Rule[] = [
  {
    id: 'read-office',
    action: 'read',
    effect: 'allow',
    description: 'Ofis ağından herkes okuyabilir',
    conditions: [{ attr: 'location', value: 'office' }],
  },
  {
    id: 'read-owner',
    action: 'read',
    effect: 'allow',
    description: 'Sahip her yerden okuyabilir',
    conditions: [{ attr: 'isOwner', value: true }],
  },
  {
    id: 'write-off-hours',
    action: 'write',
    effect: 'deny',
    description: 'Mesai dışında yazma kapalı',
    conditions: [{ attr: 'workingHours', value: false }],
  },
  {
    id: 'write-owner',
    action: 'write',
    effect: 'allow',
    description: 'Sahip mesai içinde yazabilir',
    conditions: [
      { attr: 'isOwner', value: true },
      { attr: 'workingHours', value: true },
    ],
  },
  {
    id: 'write-office',
    action: 'write',
    effect: 'allow',
    description: 'Ofisteyken mesai içinde yazılabilir',
    conditions: [
      { attr: 'location', value: 'office' },
      { attr: 'workingHours', value: true },
    ],
  },
  {
    id: 'delete-outside',
    action: 'delete',
    effect: 'deny',
    description: 'Ofis dışından silme yasak',
    conditions: [{ attr: 'location', value: 'outside' }],
  },
  {
    id: 'delete-strict',
    action: 'delete',
    effect: 'allow',
    description: 'Silme: sahip + ofis + mesai içi',
    conditions: [
      { attr: 'isOwner', value: true },
      { attr: 'location', value: 'office' },
      { attr: 'workingHours', value: true },
    ],
  },
]

/**
 * Saf fonksiyon: bağlamı kurallardan geçirir, karar + gerekçe döner.
 * Kurallar dışarıdan verilir (varsayılan: DEFAULT_RULES) — böylece test edilebilir
 * ve kullanıcının düzenlediği kural seti de aynı motordan geçer.
 */
export function evaluate(action: Action, ctx: AbacContext, rules: Rule[] = DEFAULT_RULES): Decision {
  const scoped = rules.filter((r) => r.action === action)

  const denies = scoped.filter((r) => r.effect === 'deny' && matchesRule(r, ctx))
  if (denies.length > 0) {
    return {
      allowed: false,
      logs: denies.map((r) => ({ effect: 'deny', text: r.description })),
    }
  }

  const allows = scoped.filter((r) => r.effect === 'allow' && matchesRule(r, ctx))
  if (allows.length > 0) {
    return {
      allowed: true,
      logs: allows.map((r) => ({ effect: 'allow', text: r.description })),
    }
  }

  return {
    allowed: false,
    logs: [{ effect: 'none', text: `'${action}' için eşleşen kural yok — varsayılan: reddet` }],
  }
}

interface AbacState {
  ctx: AbacContext
  rules: Rule[]
  setCtx: (patch: Partial<AbacContext>) => void
  addRule: (rule: Rule) => void
  removeRule: (id: string) => void
  resetRules: () => void
  /** URL'den durum yüklerken toplu güncelleme için. */
  setAll: (patch: Partial<Pick<AbacState, 'ctx' | 'rules'>>) => void
}

export const useAbacStore = create<AbacState>((set) => ({
  ctx: { hour: 14, location: 'office', isOwner: true },
  rules: structuredClone(DEFAULT_RULES),
  setCtx: (patch) => set((s) => ({ ctx: { ...s.ctx, ...patch } })),
  addRule: (rule) => set((s) => ({ rules: [...s.rules, rule] })),
  removeRule: (id) => set((s) => ({ rules: s.rules.filter((r) => r.id !== id) })),
  resetRules: () => set(() => ({ rules: structuredClone(DEFAULT_RULES) })),
  setAll: (patch) => set((s) => ({ ctx: patch.ctx ?? s.ctx, rules: patch.rules ?? s.rules })),
}))
