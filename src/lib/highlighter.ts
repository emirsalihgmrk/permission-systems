import type { HighlighterCore } from 'shiki/core'
import { policyGrammar } from './policyGrammar'
import { policyTheme } from './policyTheme'

/**
 * Tek seferlik highlighter. Fine-grained core + JS regex engine (WASM'siz) ile
 * yalnızca özel gramerimizi ve temamızı yükler. Shiki dinamik import edilir —
 * ayrı bir parça olarak, uygulama kabuğu ilk boyandıktan sonra yüklenir.
 */
let highlighterPromise: Promise<HighlighterCore> | null = null

export function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = (async () => {
      const [{ createHighlighterCore }, { createJavaScriptRegexEngine }] = await Promise.all([
        import('shiki/core'),
        import('shiki/engine/javascript'),
      ])
      return createHighlighterCore({
        themes: [policyTheme],
        langs: [policyGrammar],
        engine: createJavaScriptRegexEngine(),
      })
    })()
  }
  return highlighterPromise
}

export const POLICY_LANG = 'policy'
export const POLICY_THEME = 'policy-dark'
