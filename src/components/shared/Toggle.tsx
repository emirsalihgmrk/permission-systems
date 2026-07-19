import { motion } from 'framer-motion'

interface ToggleProps {
  on: boolean
  onToggle: () => void
  /** Ekran okuyucular için: "Editor · Document · write" gibi */
  label: string
}

/** Yay animasyonlu izin anahtarı. Yeşil = allow, gri = deny. */
export function Toggle({ on, onToggle, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={`flex h-6 w-10 items-center rounded-full p-0.5 transition-colors duration-200 ${
        on ? 'justify-end bg-allow/80' : 'justify-start bg-line'
      }`}
    >
      <motion.span
        layout
        transition={{ type: 'spring', stiffness: 550, damping: 32 }}
        className="block size-5 rounded-full bg-white shadow-sm"
      />
    </button>
  )
}
