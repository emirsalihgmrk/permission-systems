import type { AbacContext, Condition, ConditionAttr, IpLocation, Rule } from '../types'

/** Mesai penceresi — saat bu aralıktaysa "mesai içi" sayılır. */
export const WORK_START = 9
export const WORK_END = 18

/** 09:00–17:59 arası mesai içidir (WORK_END hariç). */
export const workingHours = (ctx: AbacContext): boolean =>
  ctx.hour >= WORK_START && ctx.hour < WORK_END

/** Tek bir koşulu bağlama karşı değerlendirir. */
export function matchesCondition(cond: Condition, ctx: AbacContext): boolean {
  switch (cond.attr) {
    case 'location':
      return ctx.location === (cond.value as IpLocation)
    case 'isOwner':
      return ctx.isOwner === Boolean(cond.value)
    case 'workingHours':
      return workingHours(ctx) === Boolean(cond.value)
  }
}

/** Kuralın tüm koşulları (AND) sağlanıyorsa eşleşir; koşulsuz kural her zaman eşleşir. */
export function matchesRule(rule: Rule, ctx: AbacContext): boolean {
  return rule.conditions.every((c) => matchesCondition(c, ctx))
}

/** Bir koşul cümlesini kullanıcıya gösterilecek kısa Türkçe metne çevirir. */
export function describeCondition(cond: Condition): string {
  switch (cond.attr) {
    case 'location':
      return cond.value === 'office' ? 'ofiste' : 'ofis dışında'
    case 'isOwner':
      return cond.value ? 'sahip' : 'sahip değil'
    case 'workingHours':
      return cond.value ? 'mesai içi' : 'mesai dışı'
  }
}

/** Kural koşullarından otomatik açıklama üretir (kullanıcı kuralları için). */
export function describeConditions(conditions: Condition[]): string {
  if (conditions.length === 0) return 'her koşulda'
  return conditions.map(describeCondition).join(' + ')
}

/** Editörde koşul cümlesi kurmak için kullanılabilir öznitelikler. */
export const CONDITION_ATTRS: ConditionAttr[] = ['location', 'isOwner', 'workingHours']
