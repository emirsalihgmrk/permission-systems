import { describe, it, expect } from 'vitest'
import type { AbacContext, Rule } from '../types'
import { evaluate, DEFAULT_RULES } from './abacStore'

const ctx = (patch: Partial<AbacContext> = {}): AbacContext => ({
  hour: 14,
  location: 'office',
  isOwner: true,
  ...patch,
})

describe('evaluate — varsayılan kurallar', () => {
  it('ofis + sahip + mesai içi: hepsi allow', () => {
    expect(evaluate('read', ctx()).allowed).toBe(true)
    expect(evaluate('write', ctx()).allowed).toBe(true)
    expect(evaluate('delete', ctx()).allowed).toBe(true)
  })

  // README senaryo 2: saat 22:00 → yazma "mesai dışı" ile kapanır
  it('mesai dışı yazmayı reddeder (deny)', () => {
    const d = evaluate('write', ctx({ hour: 22 }))
    expect(d.allowed).toBe(false)
    expect(d.logs[0].effect).toBe('deny')
    expect(d.logs[0].text).toContain('Mesai dışında')
  })

  // README senaryo 3: dışarı + sahip değil → Document okuma eşleşmez → varsayılan ret
  it('eşleşen kural yoksa default-deny (effect: none)', () => {
    const d = evaluate('read', ctx({ location: 'outside', isOwner: false }))
    expect(d.allowed).toBe(false)
    expect(d.logs[0].effect).toBe('none')
  })

  it('mesai sınırları: 09 dahil, 18 hariç', () => {
    expect(evaluate('write', ctx({ hour: 9 })).allowed).toBe(true)
    expect(evaluate('write', ctx({ hour: 18 })).allowed).toBe(false)
  })

  it('sahip her yerden okuyabilir', () => {
    expect(evaluate('read', ctx({ location: 'outside', isOwner: true })).allowed).toBe(true)
  })

  it('silme: ofis dışından yasak, sıkı koşullarda serbest', () => {
    expect(evaluate('delete', ctx({ location: 'outside' })).allowed).toBe(false)
    expect(evaluate('delete', ctx({ isOwner: true, location: 'office', hour: 10 })).allowed).toBe(true)
  })
})

describe('evaluate — motor semantiği', () => {
  it('deny-override: eşleşen tek deny, allow’u ezer', () => {
    const rules: Rule[] = [
      { id: 'a', action: 'read', effect: 'allow', description: 'her zaman', conditions: [] },
      { id: 'd', action: 'read', effect: 'deny', description: 'yasak', conditions: [] },
    ]
    const d = evaluate('read', ctx(), rules)
    expect(d.allowed).toBe(false)
    expect(d.logs[0].effect).toBe('deny')
  })

  it('boş kural seti: her şey default-deny', () => {
    const d = evaluate('write', ctx(), [])
    expect(d.allowed).toBe(false)
    expect(d.logs[0].effect).toBe('none')
  })

  it('DEFAULT_RULES mutasyona uğramadan kalır (referans bütünlüğü)', () => {
    expect(DEFAULT_RULES).toHaveLength(7)
  })
})
