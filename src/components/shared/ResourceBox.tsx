import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";
import type { ResourceCard } from "../../lib/demoData";
import { Card } from "./Card";
import { LockOverlay } from "./LockOverlay";

interface ResourceBoxProps {
  title: string;
  icon: ReactNode;
  canRead: boolean;
  canWrite: boolean;
  canDelete: boolean;
  cards: ResourceCard[];
  /** Kilitliyken gösterilecek gerekçeler */
  lockReasons: string[];
  /** Kutuya özel kısa dipnot (ör. sahiplik farkı) */
  footnote?: string;
}

function PermissionChip({ on, label }: { on: boolean; label: string }) {
  return (
    <span
      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ring-1 transition-colors ${
        on
          ? "bg-allow/10 text-allow ring-allow/30"
          : "bg-panel-2 text-slate-500 ring-line line-through"
      }`}
    >
      {label}
    </span>
  );
}

/**
 * Sahnedeki görsel obje. Hangi sekmede olduğunu bilmez;
 * RBAC matristen, ABAC evaluate()'ten aynı prop'larla besler.
 */
export function ResourceBox({
  title,
  icon,
  canRead,
  canWrite,
  canDelete,
  cards,
  lockReasons,
  footnote,
}: ResourceBoxProps) {
  return (
    <motion.article
      layout
      className="relative min-h-56 overflow-hidden rounded-2xl bg-panel/70 p-4 ring-1 ring-line"
    >
      <header className="mb-3 flex items-center justify-between gap-2">
        <h3 className="font-semibold tracking-tight">
          <span
            aria-hidden
            className="mr-1.5 inline-flex align-middle text-slate-300"
          >
            {icon}
          </span>
          {title}
        </h3>
        <div className="flex gap-1">
          <PermissionChip on={canRead} label="read" />
          <PermissionChip on={canWrite} label="write" />
          <PermissionChip on={canDelete} label="del" />
        </div>
      </header>

      <motion.div
        aria-hidden={!canRead}
        animate={{
          filter: canRead ? "blur(0px)" : "blur(6px)",
          opacity: canRead ? 1 : 0.35,
          scale: canRead ? 1 : 0.98,
        }}
        transition={{ duration: 0.25 }}
        className="space-y-2"
      >
        {cards.map((card) => (
          <Card
            key={card.id}
            title={card.title}
            canWrite={canWrite}
            canDelete={canDelete}
          />
        ))}
      </motion.div>

      {footnote && (
        <p className="mt-3 text-[11px] leading-snug text-slate-500">
          {footnote}
        </p>
      )}

      <AnimatePresence>
        {!canRead && <LockOverlay reasons={lockReasons} />}
      </AnimatePresence>
    </motion.article>
  );
}
