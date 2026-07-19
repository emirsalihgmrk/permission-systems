import { create } from 'zustand'
import type { AbacContext, Action, Decision, Policy } from '../types'

export const WORK_START = 9
export const WORK_END = 18

export const isWorkingHours = (ctx: AbacContext) => ctx.hour >= WORK_START && ctx.hour < WORK_END

/**
 * Kural seti. Gerçek motorlardaki (ör. XACML) gibi iki katman var:
 *   1) deny-override: eşleşen tek bir `deny` bile kararı reddeder,
 *   2) default-deny: hiçbir kural eşleşmezse cevap yine "hayır"dır.
 * Log/kod paneli bu akışı olduğu gibi gösterir.
 */
export const POLICIES: Policy[] = [
  {
    id: 'read-office',
    action: 'read',
    effect: 'allow',
    description: 'Ofis ağından herkes okuyabilir',
    when: (c) => c.location === 'office',
  },
  {
    id: 'read-owner',
    action: 'read',
    effect: 'allow',
    description: 'Sahip her yerden okuyabilir',
    when: (c) => c.isOwner,
  },
  {
    id: 'write-off-hours',
    action: 'write',
    effect: 'deny',
    description: 'Mesai dışında yazma kapalı',
    when: (c) => !isWorkingHours(c),
  },
  {
    id: 'write-owner',
    action: 'write',
    effect: 'allow',
    description: 'Sahip mesai içinde yazabilir',
    when: (c) => c.isOwner && isWorkingHours(c),
  },
  {
    id: 'write-office',
    action: 'write',
    effect: 'allow',
    description: 'Ofisteyken mesai içinde yazılabilir',
    when: (c) => c.location === 'office' && isWorkingHours(c),
  },
  {
    id: 'delete-outside',
    action: 'delete',
    effect: 'deny',
    description: 'Ofis dışından silme yasak',
    when: (c) => c.location === 'outside',
  },
  {
    id: 'delete-strict',
    action: 'delete',
    effect: 'allow',
    description: 'Silme: sahip + ofis + mesai içi',
    when: (c) => c.isOwner && c.location === 'office' && isWorkingHours(c),
  },
]

/** Saf fonksiyon: bağlamı kurallardan geçirir, karar + gerekçe döner. */
export function evaluate(action: Action, ctx: AbacContext): Decision {
  const scoped = POLICIES.filter((p) => p.action === action)

  const denies = scoped.filter((p) => p.effect === 'deny' && p.when(ctx))
  if (denies.length > 0) {
    return {
      allowed: false,
      logs: denies.map((p) => ({ effect: 'deny', text: p.description })),
    }
  }

  const allows = scoped.filter((p) => p.effect === 'allow' && p.when(ctx))
  if (allows.length > 0) {
    return {
      allowed: true,
      logs: allows.map((p) => ({ effect: 'allow', text: p.description })),
    }
  }

  return {
    allowed: false,
    logs: [{ effect: 'none', text: `'${action}' için eşleşen kural yok — varsayılan: reddet` }],
  }
}

interface AbacState {
  ctx: AbacContext
  setCtx: (patch: Partial<AbacContext>) => void
}

export const useAbacStore = create<AbacState>((set) => ({
  ctx: { hour: 14, location: 'office', isOwner: true },
  setCtx: (patch) => set((s) => ({ ctx: { ...s.ctx, ...patch } })),
}))
