import type { CodeLine } from '../../lib/policyText'

const TONE_CLASS: Record<NonNullable<CodeLine['tone']>, string> = {
  allow: 'text-allow',
  deny: 'text-deny',
  nomatch: 'text-nomatch',
  key: 'text-indigo-300',
  muted: 'text-slate-500',
}

interface CodePanelProps {
  title: string
  lines: CodeLine[]
}

/**
 * Sayfanın "imza" öğesi: sol paneldeki her dokunuş bu konsolda anında
 * koda dönüşür. Satır renkleri karar motorunun dilini konuşur
 * (yeşil allow, gül deny, kehribar "kural yok").
 */
export function CodePanel({ title, lines }: CodePanelProps) {
  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-2xl bg-panel-2 ring-1 ring-line"
    >
      <div className="flex items-center gap-3 border-b border-line px-4 py-2.5">
        <span aria-hidden className="flex gap-1.5">
          <i className="size-2.5 rounded-full bg-deny/70" />
          <i className="size-2.5 rounded-full bg-nomatch/70" />
          <i className="size-2.5 rounded-full bg-allow/70" />
        </span>
        <span className="font-mono text-xs text-slate-400">{title}</span>
        <span className="ml-auto font-mono text-[10px] uppercase tracking-widest text-slate-600">
          canlı
        </span>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-6">
        {lines.map((line, i) => (
          <div key={i} className={line.tone ? TONE_CLASS[line.tone] : 'text-slate-300'}>
            {line.text.length > 0 ? line.text : ' '}
          </div>
        ))}
      </pre>
    </section>
  )
}
