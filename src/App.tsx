import { useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { TabBar, type TabId } from './components/TabBar'
import { RbacTab } from './components/rbac/RbacTab'
import { AbacTab } from './components/abac/AbacTab'
import { ShareButton } from './components/ShareButton'

export default function App() {
  const [tab, setTab] = useState<TabId>('rbac')

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <header className="mb-7 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                <span aria-hidden>🔐</span> Permission Playground
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-400">
                İzinleri elle değiştir, kutuların kilitlenişini izle, alttaki konsolda policy’nin
                anlık koda dönüşünü gör. Solda kural — sağda sonuç.
              </p>
            </div>
            <ShareButton />
          </header>

          <TabBar active={tab} onChange={setTab} />

          <AnimatePresence mode="wait">
            <motion.main
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
              className="mt-6"
            >
              {tab === 'rbac' ? <RbacTab /> : <AbacTab />}
            </motion.main>
          </AnimatePresence>

          <footer className="mt-10 border-t border-line pt-4 text-xs text-slate-500">
            İskelet sürümü · Tüm state client-side (Zustand) · MIT
          </footer>
        </div>
      </div>
    </MotionConfig>
  )
}
