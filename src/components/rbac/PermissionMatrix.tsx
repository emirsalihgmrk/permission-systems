import { ACTIONS, RESOURCES, ROLES } from "../../types";
import type { ResourceKind } from "../../types";
import { useRbacStore } from "../../stores/rbacStore";
import { Toggle } from "../shared/Toggle";
import { Boxes, FileText } from "lucide-react";
import type { ReactNode } from "react";

const RESOURCE_ICON: Record<ResourceKind, ReactNode> = {
  Document: <FileText className="size-4" />,
  Project: <Boxes className="size-4" />,
};

export function PermissionMatrix() {
  const permissions = useRbacStore((s) => s.permissions);
  const activeRole = useRbacStore((s) => s.activeRole);
  const togglePermission = useRbacStore((s) => s.togglePermission);
  const resetMatrix = useRbacStore((s) => s.resetMatrix);

  return (
    <div className="space-y-3">
      <div className="flex items-baseline justify-between">
        <p className="text-[11px] font-medium uppercase tracking-widest text-slate-500">
          İzin matrisi — canlı
        </p>
        <button
          type="button"
          onClick={resetMatrix}
          className="text-[11px] text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline"
        >
          Sıfırla
        </button>
      </div>

      {RESOURCES.map((resource) => (
        <div
          key={resource}
          className="rounded-2xl bg-panel/70 p-3 ring-1 ring-line"
        >
          <p className="mb-2 text-sm font-semibold text-slate-200">
            <span
              aria-hidden
              className="mr-1 inline-flex align-middle text-slate-300"
            >
              {RESOURCE_ICON[resource]}
            </span>
            {resource}
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] text-slate-500">
                <th scope="col" className="pb-1.5 font-medium">
                  Rol
                </th>
                {ACTIONS.map((action) => (
                  <th
                    key={action}
                    scope="col"
                    className="pb-1.5 text-center font-mono font-medium"
                  >
                    {action}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROLES.map((role) => {
                const isActive = role === activeRole;
                return (
                  <tr
                    key={role}
                    className={isActive ? "bg-allow/5" : undefined}
                  >
                    <th
                      scope="row"
                      className="py-1.5 pr-2 text-left font-normal text-slate-300"
                    >
                      {role}
                      {isActive && (
                        <span
                          aria-label="aktif rol"
                          className="ml-1.5 text-[10px] text-allow"
                        >
                          ●
                        </span>
                      )}
                    </th>
                    {ACTIONS.map((action) => (
                      <td key={action} className="py-1.5">
                        <div className="flex justify-center">
                          <Toggle
                            on={permissions[role][resource][action]}
                            onToggle={() =>
                              togglePermission(role, resource, action)
                            }
                            label={`${role} · ${resource} · ${action}`}
                          />
                        </div>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
