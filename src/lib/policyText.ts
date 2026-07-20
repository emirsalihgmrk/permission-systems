import { ACTIONS, RESOURCES } from '../types'
import type { AbacContext, Action, Decision, PermissionMatrix, Role } from '../types'
import { workingHours } from './conditions'

/**
 * Kod paneli artık Shiki ile tokenize edilen düz metin alır; bu üreticiler
 * state'i pseudo-policy metnine çevirir. Renk/anlam grameir + tema tarafından
 * (policyGrammar / policyTheme) türetilir.
 */

/** RBAC: matristen okunabilir bir pseudo-policy üretir. */
export function rbacCode(role: Role, matrix: PermissionMatrix): string {
  const lines: string[] = [`role ${role} {`]

  for (const resource of RESOURCES) {
    const granted = ACTIONS.filter((a) => matrix[role][resource][a])
    lines.push(
      `  ${resource.padEnd(9)}: ${
        granted.length > 0 ? `allow [${granted.join(', ')}]` : 'deny  *  // hiçbir izin yok'
      }`,
    )
  }

  lines.push('}')
  lines.push('')
  lines.push('// Matristeki her anahtar bu policy’yi anında yeniden yazar.')
  return lines.join('\n')
}

/** ABAC: bağlamı ve Document için evaluate() izini döker. */
export function abacCode(ctx: AbacContext, decide: (a: Action) => Decision): string {
  const working = workingHours(ctx)
  const hh = String(ctx.hour).padStart(2, '0')

  const lines: string[] = [
    'context = {',
    `  hour:     ${hh}:00        // ${working ? 'mesai içi' : 'mesai dışı'}`,
    `  location: "${ctx.location}"${ctx.location === 'office' ? '    ' : '   '}// IP’den türetildi`,
    `  isOwner:  ${ctx.isOwner}${ctx.isOwner ? '         ' : '        '}// Document sahipliği`,
    '}',
    '',
    'evaluate(Document, context):',
  ]

  for (const action of ACTIONS) {
    const d = decide(action)
    const mark = d.allowed ? '✓ ALLOW' : d.logs[0]?.effect === 'none' ? '∅ DENY ' : '✗ DENY '
    const reason = d.logs.map((l) => l.text).join('; ')
    lines.push(`  ${action.padEnd(6)} ${mark}  ${reason}`)
  }

  return lines.join('\n')
}
