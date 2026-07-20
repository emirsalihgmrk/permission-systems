import { AnimatePresence, motion } from 'framer-motion'
import { ACTIONS } from '../../types'
import { evaluate, useAbacStore } from '../../stores/abacStore'

const EFFECT_STYLE = {
  allow: { mark: '✓', markClass: 'text-allow', textClass: 'text-allow/90' },
  deny: { mark: '✗', markClass: 'text-deny', textClass: 'text-deny/90' },
  none: { mark: '∅', markClass: 'text-nomatch', textClass: 'text-nomatch/90' },
} as const

/** Document için karar izini: bağlam değiştikçe satırlar değişir. */
export function PolicyLog() {
  const ctx = useAbacStore((s) => s.ctx)
  const rules = useAbacStore((s) => s.rules)

  const entries = ACTIONS.flatMap((action) => {
    const decision = evaluate(action, ctx, rules)
    return decision.logs.map((log) => ({
      key: `${action}:${log.effect}:${log.text}`,
      action,
      ...log,
    }))
  })

  return (
    <div className="rounded-2xl bg-panel/70 p-4 ring-1 ring-line">
      <p className="mb-2.5 text-[11px] font-medium uppercase tracking-widest text-slate-500">
        Karar günlüğü — Document
      </p>
      <ul className="space-y-1.5">
        <AnimatePresence initial={false} mode="popLayout">
          {entries.map((entry) => {
            const style = EFFECT_STYLE[entry.effect]
            return (
              <motion.li
                key={entry.key}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8, transition: { duration: 0.12 } }}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="flex items-start gap-2 font-mono text-xs"
              >
                <span aria-hidden className={style.markClass}>{style.mark}</span>
                <span className="w-12 shrink-0 text-slate-500">{entry.action}</span>
                <span className={style.textClass}>{entry.text}</span>
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
    </div>
  )
}
