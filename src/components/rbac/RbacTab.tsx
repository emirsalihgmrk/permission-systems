import { useRbacStore } from "../../stores/rbacStore";
import { DOCUMENT_CARDS, PROJECT_CARDS } from "../../lib/demoData";
import { rbacLines } from "../../lib/policyText";
import { CodePanel } from "../shared/CodePanel";
import { ResourceBox } from "../shared/ResourceBox";
import { PermissionMatrix } from "./PermissionMatrix";
import { RoleSwitcher } from "./RoleSwitcher";
import { Boxes, FileText } from "lucide-react";

export function RbacTab() {
  const activeRole = useRbacStore((s) => s.activeRole);
  const permissions = useRbacStore((s) => s.permissions);

  const doc = permissions[activeRole].Document;
  const project = permissions[activeRole].Project;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,400px)_1fr]">
      <section aria-label="Kontroller" className="space-y-5">
        <RoleSwitcher />
        <PermissionMatrix />
      </section>

      <section aria-label="Sahne" className="space-y-3">
        <p className="text-[11px] font-medium uppercase tracking-widest text-slate-500">
          Sahne — {activeRole} olarak görüyorsun
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <ResourceBox
            title="Document"
            icon={<FileText className="size-4" />}
            canRead={doc.read}
            canWrite={doc.write}
            canDelete={doc.delete}
            cards={DOCUMENT_CARDS}
            lockReasons={[`${activeRole} rolünde Document.read kapalı`]}
          />
          <ResourceBox
            title="Project"
            icon={<Boxes className="size-4" />}
            canRead={project.read}
            canWrite={project.write}
            canDelete={project.delete}
            cards={PROJECT_CARDS}
            lockReasons={[`${activeRole} rolünde Project.read kapalı`]}
          />
        </div>
      </section>

      <div className="lg:col-span-2">
        <CodePanel
          title="policy.pseudo"
          lines={rbacLines(activeRole, permissions)}
        />
      </div>
    </div>
  );
}
