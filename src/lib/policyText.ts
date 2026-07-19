import { ACTIONS, RESOURCES } from '../types'
import type { AbacContext, Action, Decision, PermissionMatrix, Role } from '../types'
import { isWorkingHours } from '../stores/abacStore'

/** Kod panelindeki tek bir satır; ton, satırın anlamını renkle kodlar. */
export interface CodeLine {
  text: string
  tone?: 'allow' | 'deny' | 'nomatch' | 'key' | 'muted'
}

/** RBAC: matristen okunabilir bir pseudo-policy üretir. */
export function rbacLines(role: Role, matrix: PermissionMatrix): CodeLine[] {
  const lines: CodeLine[] = [{ text: `role ${role} {`, tone: 'key' }]

  for (const resource of RESOURCES) {
    const granted = ACTIONS.filter((a) => matrix[role][resource][a])
    lines.push({
      text: `  ${resource.padEnd(9)}: ${
        granted.length > 0 ? `allow [${granted.join(', ')}]` : 'deny  *  // hiçbir izin yok'
      }`,
      tone: granted.length > 0 ? 'allow' : 'deny',
    })
  }

  lines.push({ text: '}', tone: 'key' })
  lines.push({ text: '' })
  lines.push({ text: '// Matristeki her anahtar bu policy’yi anında yeniden yazar.', tone: 'muted' })
  return lines
}

/** ABAC: bağlamı ve Document için evaluate() izini döker. */
export function abacLines(ctx: AbacContext, decide: (a: Action) => Decision): CodeLine[] {
  const working = isWorkingHours(ctx)
  const hh = String(ctx.hour).padStart(2, '0')

  const lines: CodeLine[] = [
    { text: 'context = {', tone: 'key' },
    { text: `  hour:     ${hh}:00        // ${working ? 'mesai içi' : 'mesai dışı'}`, tone: working ? 'allow' : 'deny' },
    { text: `  location: "${ctx.location}"${ctx.location === 'office' ? '    ' : '   '}// IP’den türetildi`, tone: ctx.location === 'office' ? 'allow' : 'deny' },
    { text: `  isOwner:  ${ctx.isOwner}${ctx.isOwner ? '         ' : '        '}// Document sahipliği`, tone: ctx.isOwner ? 'allow' : 'muted' },
    { text: '}', tone: 'key' },
    { text: '' },
    { text: 'evaluate(Document, context):', tone: 'key' },
  ]

  for (const action of ACTIONS) {
    const d = decide(action)
    const mark = d.allowed ? '✓ ALLOW' : d.logs[0]?.effect === 'none' ? '∅ DENY ' : '✗ DENY '
    const reason = d.logs.map((l) => l.text).join('; ')
    lines.push({
      text: `  ${action.padEnd(6)} ${mark}  ${reason}`,
      tone: d.allowed ? 'allow' : d.logs[0]?.effect === 'none' ? 'nomatch' : 'deny',
    })
  }

  return lines
}
