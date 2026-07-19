import { motion } from "framer-motion";
import { Lock } from "lucide-react";

interface LockOverlayProps {
  /** Kilidin nedenleri; ABAC'ta motorun log'ları, RBAC'ta eksik izin */
  reasons: string[];
}

/** `read` yoksa kutunun üzerine iner: kilit yayla düşer, gerekçeler sırayla belirir. */
export function LockOverlay({ reasons }: LockOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.15 } }}
      className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-1.5 rounded-2xl bg-ink/50 backdrop-blur-[3px]"
    >
      <motion.span
        aria-hidden
        initial={{ scale: 0.4, rotate: -14, y: -10 }}
        animate={{ scale: 1, rotate: 0, y: 0 }}
        exit={{ scale: 0.6, rotate: 10, opacity: 0 }}
        transition={{ type: "spring", stiffness: 340, damping: 17 }}
        className="inline-flex text-slate-200 drop-shadow-lg"
      >
        <Lock className="size-10" />
      </motion.span>
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.06 }}
        className="text-xs font-medium text-slate-300"
      >
        read izni yok
      </motion.p>
      <ul className="mt-0.5 space-y-1 px-5 text-center">
        {reasons.map((reason, i) => (
          <motion.li
            key={reason}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 + i * 0.08 }}
            className="font-mono text-[11px] text-deny/90"
          >
            {reason}
          </motion.li>
        ))}
      </ul>
    </motion.div>
  );
}
