import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import type { Action, PermissionMatrix, ResourceKind, Role } from '../types'

/**
 * Başlangıç matrisi bilerek "asimetrik": Editor, Document'a yazabilir ama
 * Project'e yazamaz; Viewer, Project'i hiç göremez. Böylece iki kutu
 * aynı rolde bile farklı davranır — RBAC'ın kaynak-başına doğası görünür olur.
 */
const initialMatrix: PermissionMatrix = {
  Admin: {
    Document: { read: true, write: true, delete: true },
    Project: { read: true, write: true, delete: true },
  },
  Editor: {
    Document: { read: true, write: true, delete: false },
    Project: { read: true, write: false, delete: false },
  },
  Viewer: {
    Document: { read: true, write: false, delete: false },
    Project: { read: false, write: false, delete: false },
  },
}

interface RbacState {
  /** Sahne (sağ panel) bu rolün gözünden render edilir */
  activeRole: Role
  permissions: PermissionMatrix
  setActiveRole: (role: Role) => void
  togglePermission: (role: Role, resource: ResourceKind, action: Action) => void
  resetMatrix: () => void
  /** URL'den durum yüklerken toplu güncelleme için. */
  setAll: (patch: Partial<Pick<RbacState, 'activeRole' | 'permissions'>>) => void
}

export const useRbacStore = create<RbacState>()(
  immer((set) => ({
    activeRole: 'Editor',
    permissions: structuredClone(initialMatrix),

    setActiveRole: (role) =>
      set((s) => {
        s.activeRole = role
      }),

    togglePermission: (role, resource, action) =>
      set((s) => {
        s.permissions[role][resource][action] = !s.permissions[role][resource][action]
      }),

    resetMatrix: () =>
      set((s) => {
        s.permissions = structuredClone(initialMatrix)
      }),

    setAll: (patch) =>
      set((s) => {
        if (patch.activeRole) s.activeRole = patch.activeRole
        if (patch.permissions) s.permissions = patch.permissions
      }),
  })),
)
