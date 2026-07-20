import { describe, it, expect } from 'vitest'
import type { AbacContext, Rule } from '../types'
import { matchesCondition, matchesRule, workingHours, describeConditions } from './conditions'

const ctx = (patch: Partial<AbacContext> = {}): AbacContext => ({
  hour: 14,
  location: 'office',
  isOwner: true,
  ...patch,
})

describe('workingHours', () => {
  it('09:00 mesai içi, 18:00 hariç', () => {
    expect(workingHours(ctx({ hour: 9 }))).toBe(true)
    expect(workingHours(ctx({ hour: 17 }))).toBe(true)
    expect(workingHours(ctx({ hour: 8 }))).toBe(false)
    expect(workingHours(ctx({ hour: 18 }))).toBe(false)
    expect(workingHours(ctx({ hour: 0 }))).toBe(false)
  })
})

describe('matchesCondition', () => {
  it('location', () => {
    expect(matchesCondition({ attr: 'location', value: 'office' }, ctx())).toBe(true)
    expect(matchesCondition({ attr: 'location', value: 'outside' }, ctx())).toBe(false)
  })
  it('isOwner', () => {
    expect(matchesCondition({ attr: 'isOwner', value: true }, ctx())).toBe(true)
    expect(matchesCondition({ attr: 'isOwner', value: false }, ctx({ isOwner: false }))).toBe(true)
  })
  it('workingHours', () => {
    expect(matchesCondition({ attr: 'workingHours', value: true }, ctx({ hour: 10 }))).toBe(true)
    expect(matchesCondition({ attr: 'workingHours', value: false }, ctx({ hour: 22 }))).toBe(true)
  })
})

describe('matchesRule', () => {
  const rule = (conditions: Rule['conditions']): Rule => ({
    id: 'x',
    action: 'write',
    effect: 'allow',
    description: '',
    conditions,
  })

  it('tüm koşulları AND ile birleştirir', () => {
    const r = rule([
      { attr: 'isOwner', value: true },
      { attr: 'workingHours', value: true },
    ])
    expect(matchesRule(r, ctx({ hour: 10, isOwner: true }))).toBe(true)
    expect(matchesRule(r, ctx({ hour: 22, isOwner: true }))).toBe(false)
    expect(matchesRule(r, ctx({ hour: 10, isOwner: false }))).toBe(false)
  })

  it('koşulsuz kural her zaman eşleşir', () => {
    expect(matchesRule(rule([]), ctx({ hour: 3, location: 'outside', isOwner: false }))).toBe(true)
  })
})

describe('describeConditions', () => {
  it('koşulsuzu ve birleşimi metne çevirir', () => {
    expect(describeConditions([])).toBe('her koşulda')
    expect(
      describeConditions([
        { attr: 'location', value: 'office' },
        { attr: 'workingHours', value: true },
      ]),
    ).toBe('ofiste + mesai içi')
  })
})
