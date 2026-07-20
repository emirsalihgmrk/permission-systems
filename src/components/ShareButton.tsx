import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Link2 } from 'lucide-react'
import { writeStateToHash } from '../lib/shareState'

/**
 * Güncel RBAC + ABAC durumunu (özel kurallar dahil) URL hash'ine yazar ve
 * tam bağlantıyı panoya kopyalar. Canlı senkron yerine açık eylem — URL gürültüsüz.
 */
export function ShareButton() {
  const [copied, setCopied] = useState(false)

  const share = async () => {
    const url = writeStateToHash()
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Pano erişimi yoksa hash yine güncellendi; kullanıcı URL'yi elle kopyalayabilir.
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex items-center gap-1.5 rounded-xl bg-panel px-3 py-1.5 text-sm text-slate-300 ring-1 ring-line transition-colors hover:text-slate-100"
    >
      <AnimatePresence mode="wait" initial={false}>
        {copied ? (
          <motion.span
            key="copied"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="inline-flex items-center gap-1.5 text-allow"
          >
            <Check className="size-4" /> Kopyalandı
          </motion.span>
        ) : (
          <motion.span
            key="share"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="inline-flex items-center gap-1.5"
          >
            <Link2 className="size-4" /> Bağlantıyı kopyala
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  )
}
