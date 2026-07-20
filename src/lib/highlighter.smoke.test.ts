import { describe, it, expect } from 'vitest'
import { getHighlighter, POLICY_LANG, POLICY_THEME } from './highlighter'
import { rbacCode, abacCode } from './policyText'
import { evaluate } from '../stores/abacStore'
import type { Action } from '../types'

describe('shiki highlighter (smoke)', () => {
  it('grameri derler ve karar token’larını anlamsal renklere boyar', async () => {
    const hl = await getHighlighter()

    const rbac = rbacCode('Viewer', {
      Admin: { Document: { read: true, write: true, delete: true }, Project: { read: true, write: true, delete: true } },
      Editor: { Document: { read: true, write: true, delete: false }, Project: { read: true, write: false, delete: false } },
      Viewer: { Document: { read: true, write: false, delete: false }, Project: { read: false, write: false, delete: false } },
    })
    const ctx = { hour: 22, location: 'outside' as const, isOwner: false }
    const abac = abacCode(ctx, (a: Action) => evaluate(a, ctx))

    const rbacHtml = hl.codeToHtml(rbac, { lang: POLICY_LANG, theme: POLICY_THEME })
    const abacHtml = hl.codeToHtml(abac, { lang: POLICY_LANG, theme: POLICY_THEME })

    expect(rbacHtml).toContain('<pre')
    // deny → gül (#fb7185), allow → yeşil (#34d399) tema renkleri HTML'de görünmeli
    expect(rbacHtml.toLowerCase()).toContain('#fb7185')
    expect(rbacHtml.toLowerCase()).toContain('#34d399')
    // ABAC çıktısında default-deny işareti ∅ kehribar (#fbbf24) olmalı
    expect(abacHtml.toLowerCase()).toContain('#fbbf24')
  })
})
