import { motion } from "framer-motion";
import type { ReactNode } from "react";

interface SegmentedProps<T extends string> {
  /** layoutId çakışmasın diye grup adı ("role", "location"…) */
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: ReactNode }[];
}

/** Seçim hapı seçenekler arasında yayla kayar. */
export function Segmented<T extends string>({
  name,
  value,
  onChange,
  options,
}: SegmentedProps<T>) {
  return (
    <div className="inline-flex rounded-xl bg-panel-2 p-1 ring-1 ring-line">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            aria-pressed={active}
            className="relative px-3 py-1.5 text-sm"
          >
            {active && (
              <motion.span
                layoutId={`segmented-${name}`}
                className="absolute inset-0 rounded-lg bg-accent/20 ring-1 ring-accent/40"
                transition={{ type: "spring", bounce: 0.22, duration: 0.5 }}
              />
            )}
            <span
              className={`relative z-10 ${active ? "text-indigo-100" : "text-slate-400"}`}
            >
              {opt.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
