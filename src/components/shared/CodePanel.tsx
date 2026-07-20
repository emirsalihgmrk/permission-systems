import { useEffect, useState } from 'react'
import { getHighlighter, POLICY_LANG, POLICY_THEME } from '../../lib/highlighter'

interface CodePanelProps {
  title: string
  /** Pseudo-policy metni; Shiki ile tokenize edilip renklendirilir. */
  code: string
}

/**
 * Sayfanın "imza" öğesi: sol paneldeki her dokunuş bu konsolda anında koda
 * dönüşür. Shiki gramerimiz (policyGrammar) + temamız (policyTheme) token'ları
 * anlamsal renklere boyar: yeşil allow, gül deny, kehribar "kural yok".
 */
export function CodePanel({ title, code }: CodePanelProps) {
  const [html, setHtml] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    getHighlighter().then((hl) => {
      if (!alive) return
      setHtml(hl.codeToHtml(code, { lang: POLICY_LANG, theme: POLICY_THEME }))
    })
    return () => {
      alive = false
    }
  }, [code])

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
      {html ? (
        // Shiki, girişi kaçışlar (XSS güvenli); kendi <pre>'sini üretir.
        <div className="shiki-panel" dangerouslySetInnerHTML={{ __html: html }} />
      ) : (
        <pre className="overflow-x-auto p-4 font-mono text-xs leading-6 text-slate-300">
          {code}
        </pre>
      )}
    </section>
  )
}
