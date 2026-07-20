import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type { Action, Condition, Effect, IpLocation, Rule } from '../../types'
import { ACTIONS } from '../../types'
import { useAbacStore } from '../../stores/abacStore'
import { describeConditions } from '../../lib/conditions'
import { Segmented } from '../shared/Segmented'
import { Toggle } from '../shared/Toggle'
import { Plus, X } from 'lucide-react'

const EFFECT_CHIP: Record<Effect, string> = {
  allow: 'bg-allow/15 text-allow ring-allow/30',
  deny: 'bg-deny/15 text-deny ring-deny/30',
}

/** Formdaki taslak koşulların hangileri kurala dahil edilecek. */
interface Draft {
  location: boolean
  isOwner: boolean
  workingHours: boolean
}

const EMPTY_DRAFT: Draft = { location: false, isOwner: false, workingHours: false }

/**
 * Kullanıcı kendi ABAC kuralını ekler/siler. Kurallar `evaluate()`'in aynı
 * deny-override motorundan geçer; bir `deny` eklemek kutuyu anında kilitler.
 */
export function RuleEditor() {
  const rules = useAbacStore((s) => s.rules)
  const addRule = useAbacStore((s) => s.addRule)
  const removeRule = useAbacStore((s) => s.removeRule)
  const resetRules = useAbacStore((s) => s.resetRules)

  const [action, setAction] = useState<Action>('read')
  const [effect, setEffect] = useState<Effect>('allow')
  const [enabled, setEnabled] = useState<Draft>(EMPTY_DRAFT)
  const [location, setLocation] = useState<IpLocation>('office')
  const [isOwner, setIsOwner] = useState(true)
  const [workingHours, setWorkingHours] = useState(true)

  const buildConditions = (): Condition[] => {
    const conditions: Condition[] = []
    if (enabled.location) conditions.push({ attr: 'location', value: location })
    if (enabled.isOwner) conditions.push({ attr: 'isOwner', value: isOwner })
    if (enabled.workingHours) conditions.push({ attr: 'workingHours', value: workingHours })
    return conditions
  }

  const submit = () => {
    const conditions = buildConditions()
    const rule: Rule = {
      id: crypto.randomUUID(),
      action,
      effect,
      description: describeConditions(conditions),
      conditions,
    }
    addRule(rule)
    setEnabled(EMPTY_DRAFT)
  }

  return (
    <div className="space-y-4 rounded-2xl bg-panel/70 p-4 ring-1 ring-line">
      <div className="flex items-baseline justify-between">
        <p className="text-[11px] font-medium uppercase tracking-widest text-slate-500">
          Kural editörü — canlı
        </p>
        <button
          type="button"
          onClick={resetRules}
          className="text-[11px] text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline"
        >
          Varsayılana dön
        </button>
      </div>

      {/* Mevcut kurallar */}
      <ul className="space-y-1.5">
        <AnimatePresence initial={false} mode="popLayout">
          {rules.map((rule) => (
            <motion.li
              key={rule.id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8, transition: { duration: 0.12 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className="flex items-center gap-2 text-xs"
            >
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] uppercase ring-1 ${EFFECT_CHIP[rule.effect]}`}
              >
                {rule.effect}
              </span>
              <span className="w-12 shrink-0 font-mono text-slate-500">{rule.action}</span>
              <span className="min-w-0 flex-1 truncate text-slate-300">{rule.description}</span>
              <button
                type="button"
                onClick={() => removeRule(rule.id)}
                aria-label={`${rule.action} kuralını kaldır`}
                className="shrink-0 rounded-md p-0.5 text-slate-500 hover:bg-deny/10 hover:text-deny"
              >
                <X className="size-3.5" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      {/* Yeni kural formu */}
      <div className="space-y-3 border-t border-line pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            name="rule-action"
            value={action}
            onChange={setAction}
            options={ACTIONS.map((a) => ({ value: a, label: a }))}
          />
          <Segmented
            name="rule-effect"
            value={effect}
            onChange={setEffect}
            options={[
              { value: 'allow', label: 'allow' },
              { value: 'deny', label: 'deny' },
            ]}
          />
        </div>

        <div className="space-y-2">
          <ConditionRow
            label="📍 Konum"
            on={enabled.location}
            onToggle={() => setEnabled((e) => ({ ...e, location: !e.location }))}
          >
            <Segmented
              name="rule-location"
              value={location}
              onChange={setLocation}
              options={[
                { value: 'office', label: 'Ofis' },
                { value: 'outside', label: 'Dışarı' },
              ]}
            />
          </ConditionRow>

          <ConditionRow
            label="👤 Sahiplik"
            on={enabled.isOwner}
            onToggle={() => setEnabled((e) => ({ ...e, isOwner: !e.isOwner }))}
          >
            <Segmented
              name="rule-owner"
              value={isOwner ? 'yes' : 'no'}
              onChange={(v) => setIsOwner(v === 'yes')}
              options={[
                { value: 'yes', label: 'Sahip' },
                { value: 'no', label: 'Değil' },
              ]}
            />
          </ConditionRow>

          <ConditionRow
            label="🕒 Mesai"
            on={enabled.workingHours}
            onToggle={() => setEnabled((e) => ({ ...e, workingHours: !e.workingHours }))}
          >
            <Segmented
              name="rule-hours"
              value={workingHours ? 'in' : 'out'}
              onChange={(v) => setWorkingHours(v === 'in')}
              options={[
                { value: 'in', label: 'İçi' },
                { value: 'out', label: 'Dışı' },
              ]}
            />
          </ConditionRow>
        </div>

        <button
          type="button"
          onClick={submit}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-accent/15 py-2 text-sm text-indigo-100 ring-1 ring-accent/30 transition-colors hover:bg-accent/25"
        >
          <Plus className="size-4" />
          Kural ekle
        </button>
        <p className="text-[11px] leading-snug text-slate-500">
          Koşulsuz kural her bağlamda eşleşir. Koşullar VE ile birleşir; tek bir eşleşen
          <span className="text-deny"> deny</span> kararı reddeder.
        </p>
      </div>
    </div>
  )
}

/** Bir koşul satırı: dahil et anahtarı + değer seçici (kapalıyken soluk). */
function ConditionRow({
  label,
  on,
  onToggle,
  children,
}: {
  label: string
  on: boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="flex items-center gap-2 text-sm text-slate-300">
        <Toggle on={on} onToggle={onToggle} label={`${label} koşulunu dahil et`} />
        {label}
      </span>
      <div className={on ? '' : 'pointer-events-none opacity-35'}>{children}</div>
    </div>
  )
}
