import { motion } from "framer-motion";
import { PencilLine, Trash2 } from "lucide-react";

interface CardProps {
  title: string;
  canWrite: boolean;
  canDelete: boolean;
}

/** Kaynağın içindeki tek bir öğe. Butonlar izinlerin en görünür yüzü. */
export function Card({ title, canWrite, canDelete }: CardProps) {
  return (
    <motion.div
      layout
      whileHover={{ y: -2 }}
      className="rounded-xl bg-panel p-3 ring-1 ring-line/80"
    >
      <p className="mb-2 truncate text-sm text-slate-200">{title}</p>
      <div className="flex gap-2">
        <motion.button
          type="button"
          whileTap={canWrite ? { scale: 0.94 } : undefined}
          disabled={!canWrite}
          title={canWrite ? "Düzenle" : "write izni yok"}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent/15 px-2.5 py-1 text-xs text-indigo-200 ring-1 ring-accent/30 transition disabled:cursor-not-allowed disabled:opacity-35 disabled:saturate-0"
        >
          <PencilLine className="size-3.5" />
          Düzenle
        </motion.button>
        <motion.button
          type="button"
          whileTap={canDelete ? { scale: 0.94 } : undefined}
          disabled={!canDelete}
          title={canDelete ? "Sil" : "delete izni yok"}
          className="inline-flex items-center gap-1.5 rounded-lg bg-deny/10 px-2.5 py-1 text-xs text-rose-200 ring-1 ring-deny/30 transition disabled:cursor-not-allowed disabled:opacity-35 disabled:saturate-0"
        >
          <Trash2 className="size-3.5" />
          Sil
        </motion.button>
      </div>
    </motion.div>
  );
}
