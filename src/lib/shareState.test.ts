import { describe, it, expect, beforeEach } from 'vitest'
import type { PermissionMatrix } from '../types'
import { useRbacStore } from '../stores/rbacStore'
import { useAbacStore, DEFAULT_RULES } from '../stores/abacStore'
import { encodeState, decodeState, applyState } from './shareState'

const sampleMatrix = (): PermissionMatrix => ({
  Admin: { Document: { read: true, write: true, delete: true }, Project: { read: true, write: true, delete: true } },
  Editor: { Document: { read: false, write: false, delete: false }, Project: { read: true, write: false, delete: false } },
  Viewer: { Document: { read: true, write: false, delete: false }, Project: { read: false, write: false, delete: false } },
})

beforeEach(() => {
  useRbacStore.getState().resetMatrix()
  useRbacStore.getState().setActiveRole('Editor')
  useAbacStore.getState().resetRules()
  useAbacStore.getState().setCtx({ hour: 14, location: 'office', isOwner: true })
})

describe('encode/decode round-trip', () => {
  it('matris + rol + bağlam + kuralları korur', () => {
    useRbacStore.getState().setAll({ activeRole: 'Viewer', permissions: sampleMatrix() })
    useAbacStore.getState().setAll({
      ctx: { hour: 22, location: 'outside', isOwner: false },
      rules: [
        ...DEFAULT_RULES,
        { id: 'custom-1', action: 'read', effect: 'deny', description: 'ofis dışında', conditions: [{ attr: 'location', value: 'outside' }] },
      ],
    })

    const decoded = decodeState(encodeState())
    expect(decoded).not.toBeNull()
    expect(decoded!.rbac.activeRole).toBe('Viewer')
    expect(decoded!.rbac.permissions).toEqual(sampleMatrix())
    expect(decoded!.abac.ctx).toEqual({ hour: 22, location: 'outside', isOwner: false })
    expect(decoded!.abac.rules).toHaveLength(DEFAULT_RULES.length + 1)
    expect(decoded!.abac.rules.at(-1)!.id).toBe('custom-1')
  })

  it('Türkçe karakterli açıklamalar bozulmadan geçer', () => {
    useAbacStore.getState().setAll({
      ctx: { hour: 9, location: 'office', isOwner: true },
      rules: [{ id: 'tr', action: 'write', effect: 'allow', description: 'Şöförüñ çağırışı — İĞÜ', conditions: [] }],
    })
    const decoded = decodeState(encodeState())
    expect(decoded!.abac.rules[0].description).toBe('Şöförüñ çağırışı — İĞÜ')
  })

  it('applyState çözülmüş durumu store’lara yazar', () => {
    useRbacStore.getState().setAll({ activeRole: 'Admin', permissions: sampleMatrix() })
    const encoded = encodeState()

    useRbacStore.getState().resetMatrix()
    useRbacStore.getState().setActiveRole('Editor')

    applyState(decodeState(encoded)!)
    expect(useRbacStore.getState().activeRole).toBe('Admin')
    expect(useRbacStore.getState().permissions).toEqual(sampleMatrix())
  })
})

describe('decodeState — bozuk girdi', () => {
  it('geçersiz base64/JSON için null', () => {
    expect(decodeState('!!!not-valid!!!')).toBeNull()
    expect(decodeState('')).toBeNull()
  })

  it('şemaya uymayan JSON için null', () => {
    const raw = btoa(JSON.stringify({ foo: 'bar' }))
    expect(decodeState(raw)).toBeNull()
  })
})
