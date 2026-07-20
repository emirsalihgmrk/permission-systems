import type { LanguageRegistration } from 'shiki/core'

/**
 * Pseudo-policy için minimal TextMate grameri. Karar taşıyan token'ları ayrı
 * scope'lara ayırır (allow/deny/nomatch) — böylece tema onları anlamsal renklere
 * bağlayabilir ve "renkler bilgi taşır" ilkesi tam Shiki içinde de yaşar.
 */
export const policyGrammar: LanguageRegistration = {
  name: 'policy',
  scopeName: 'source.policy',
  patterns: [
    { include: '#comment' },
    { include: '#string' },
    { include: '#keyword' },
    { include: '#decision' },
    { include: '#boolean' },
    { include: '#number' },
    { include: '#punctuation' },
  ],
  repository: {
    comment: {
      match: '//.*',
      name: 'comment.line.double-slash.policy',
    },
    string: {
      match: '"[^"]*"',
      name: 'string.quoted.double.policy',
    },
    keyword: {
      match: '\\b(role|context|evaluate)\\b',
      name: 'keyword.control.policy',
    },
    decision: {
      patterns: [
        { match: '\\b(allow|ALLOW)\\b|✓', name: 'keyword.other.allow.policy' },
        { match: '\\b(deny|DENY)\\b|✗', name: 'keyword.other.deny.policy' },
        { match: '∅', name: 'keyword.other.nomatch.policy' },
      ],
    },
    boolean: {
      match: '\\b(true|false)\\b',
      name: 'constant.language.boolean.policy',
    },
    number: {
      match: '\\b\\d{1,2}:\\d{2}\\b|\\b\\d+\\b',
      name: 'constant.numeric.policy',
    },
    punctuation: {
      match: '[\\[\\]{}():,*]',
      name: 'punctuation.policy',
    },
  },
}
