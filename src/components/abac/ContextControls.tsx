import { motion } from 'framer-motion'
import { isWorkingHours, useAbacStore, WORK_END, WORK_START } from '../../stores/abacStore'
import { Segmented } from '../shared/Segmented'
import { Toggle } from '../shared/Toggle'

export function ContextControls() {
  const ctx = useAbacStore((s) => s.ctx)
  const setCtx = useAbacStore((s) => s.setCtx)
  const working = isWorkingHours(ctx)

  return (
    <div className="space-y-5 rounded-2xl bg-panel/70 p-4 ring-1 ring-line">
      <p className="text-[11px] font-medium uppercase tracking-widest text-slate-500">
        Bağlam (öznitelikler) — canlı
      </p>

      <div>
        <div className="mb-1.5 flex items-center justify-between text-sm">
          <label htmlFor="hour-slider" className="text-slate-300">
            🕒 Saat
          </label>
          <span className="font-mono text-slate-200">
            {String(ctx.hour).padStart(2, '0')}:00
            <motion.span
              key={working ? 'in' : 'out'}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`ml-2 rounded-md px-1.5 py-0.5 text-[10px] ${
                working ? 'bg-allow/15 text-allow' : 'bg-deny/15 text-deny'
              }`}
            >
              {working ? 'mesai içi' : 'mesai dışı'}
            </motion.span>
          </span>
        </div>
        <input
          id="hour-slider"
          type="range"
          min={0}
          max={23}
          step={1}
          value={ctx.hour}
          onChange={(e) => setCtx({ hour: Number(e.target.value) })}
        />
        <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-600">
          <span>00</span>
          <span>
            mesai {String(WORK_START).padStart(2, '0')}–{WORK_END}
          </span>
          <span>23</span>
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-sm text-slate-300">📍 Konum (IP)</p>
        <Segmented
          name="location"
          value={ctx.location}
          onChange={(location) => setCtx({ location })}
          options={[
            { value: 'office', label: '🏢 Ofis' },
            { value: 'outside', label: '🌍 Dışarı' },
          ]}
        />
      </div>

      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-slate-300">👤 Document’ın sahibiyim</span>
        <Toggle
          on={ctx.isOwner}
          onToggle={() => setCtx({ isOwner: !ctx.isOwner })}
          label="Document sahipliği"
        />
      </div>
    </div>
  )
}
