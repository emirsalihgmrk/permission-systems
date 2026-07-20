import type { ThemeRegistrationRaw } from 'shiki/core'

/**
 * Kod paneli teması — scope'ları index.css'teki anlamsal palete bağlar.
 * allow→yeşil, deny→gül, nomatch→kehribar, anahtar kelime→çivit; böylece tam
 * Shiki'de bile renk kararın anlamını taşır.
 */
export const policyTheme: ThemeRegistrationRaw = {
  name: 'policy-dark',
  type: 'dark',
  bg: '#0e1626', // --color-panel-2
  fg: '#cbd5e1', // slate-300
  settings: [
    { scope: 'comment', settings: { foreground: '#64748b' } }, // slate-500
    { scope: 'string', settings: { foreground: '#a5b4fc' } }, // indigo-300
    { scope: 'keyword.control.policy', settings: { foreground: '#a5b4fc' } }, // key → indigo-300
    { scope: 'keyword.other.allow.policy', settings: { foreground: '#34d399' } }, // --color-allow
    { scope: 'keyword.other.deny.policy', settings: { foreground: '#fb7185' } }, // --color-deny
    { scope: 'keyword.other.nomatch.policy', settings: { foreground: '#fbbf24' } }, // --color-nomatch
    { scope: 'constant.language.boolean.policy', settings: { foreground: '#fbbf24' } },
    { scope: 'constant.numeric.policy', settings: { foreground: '#e2e8f0' } }, // slate-200
    { scope: 'punctuation.policy', settings: { foreground: '#475569' } }, // slate-600
  ],
}
