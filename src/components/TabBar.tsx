import { motion } from 'framer-motion'

export type TabId = 'rbac' | 'abac'

const TABS: { id: TabId; label: string; hint: string }[] = [
  { id: 'rbac', label: 'RBAC', hint: 'rol tabanlı' },
  { id: 'abac', label: 'ABAC', hint: 'öznitelik tabanlı' },
]

export function TabBar({ active, onChange }: { active: TabId; onChange: (tab: TabId) => void }) {
  return (
    <nav aria-label="Model seçimi" className="inline-flex rounded-xl bg-panel-2 p-1 ring-1 ring-line">
      {TABS.map((tab) => {
        const isActive = tab.id === active
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            aria-current={isActive ? 'page' : undefined}
            className="relative px-4 py-2 text-sm font-medium"
          >
            {isActive && (
              <motion.span
                layoutId="tab-pill"
                className="absolute inset-0 rounded-lg bg-accent/20 ring-1 ring-accent/40"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }}
              />
            )}
            <span className={`relative z-10 ${isActive ? 'text-indigo-100' : 'text-slate-400'}`}>
              {tab.label}
              <span className="ml-1.5 text-[10px] uppercase tracking-wider opacity-60">
                {tab.hint}
              </span>
            </span>
          </button>
        )
      })}
    </nav>
  )
}
