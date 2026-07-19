import { ROLES } from "../../types";
import { useRbacStore } from "../../stores/rbacStore";
import { Segmented } from "../shared/Segmented";
import type { Role } from "../../types";
import { Eye, PencilLine, Shield } from "lucide-react";
import type { ReactNode } from "react";

const ROLE_ICON: Record<Role, ReactNode> = {
  Admin: <Shield className="size-4" />,
  Editor: <PencilLine className="size-4" />,
  Viewer: <Eye className="size-4" />,
};

export function RoleSwitcher() {
  const activeRole = useRbacStore((s) => s.activeRole);
  const setActiveRole = useRbacStore((s) => s.setActiveRole);

  return (
    <div>
      <p className="mb-2 text-[11px] font-medium uppercase tracking-widest text-slate-500">
        Aktif rol — sahne bu gözle çizilir
      </p>
      <Segmented
        name="role"
        value={activeRole}
        onChange={setActiveRole}
        options={ROLES.map((role) => ({
          value: role,
          label: (
            <span className="inline-flex items-center gap-1.5">
              {ROLE_ICON[role]}
              <span>{role}</span>
            </span>
          ),
        }))}
      />
    </div>
  );
}
