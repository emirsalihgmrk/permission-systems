import type { AbacContext, Action } from "../../types";
import { evaluate, useAbacStore } from "../../stores/abacStore";
import { DOCUMENT_CARDS, PROJECT_CARDS } from "../../lib/demoData";
import { abacCode } from "../../lib/policyText";
import { CodePanel } from "../shared/CodePanel";
import { ResourceBox } from "../shared/ResourceBox";
import { ContextControls } from "./ContextControls";
import { PolicyLog } from "./PolicyLog";
import { RuleEditor } from "./RuleEditor";
import { Boxes, FileText } from "lucide-react";

export function AbacTab() {
  const ctx = useAbacStore((s) => s.ctx);
  const rules = useAbacStore((s) => s.rules);

  // Aynı bağlam, tek fark: "sahiplik" bir kaynak özniteliğidir.
  // Sahiplik anahtarı Document'a bağlı; Project'in sahibi değilsin.
  const projectCtx: AbacContext = { ...ctx, isOwner: false };

  const decideDoc = (action: Action) => evaluate(action, ctx, rules);
  const doc = {
    read: evaluate("read", ctx, rules),
    write: evaluate("write", ctx, rules),
    del: evaluate("delete", ctx, rules),
  };
  const project = {
    read: evaluate("read", projectCtx, rules),
    write: evaluate("write", projectCtx, rules),
    del: evaluate("delete", projectCtx, rules),
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,400px)_1fr]">
      <section aria-label="Bağlam kontrolleri" className="space-y-4">
        <ContextControls />
        <RuleEditor />
        <PolicyLog />
      </section>

      <section aria-label="Sahne" className="space-y-3">
        <p className="text-[11px] font-medium uppercase tracking-widest text-slate-500">
          Sahne — bağlam değişince kilitler anında tepki verir
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <ResourceBox
            title="Document"
            icon={<FileText className="size-4" />}
            canRead={doc.read.allowed}
            canWrite={doc.write.allowed}
            canDelete={doc.del.allowed}
            cards={DOCUMENT_CARDS}
            lockReasons={doc.read.logs.map((l) => l.text)}
            footnote="Sahiplik anahtarı bu kaynağa bağlı."
          />
          <ResourceBox
            title="Project"
            icon={<Boxes className="size-4" />}
            canRead={project.read.allowed}
            canWrite={project.write.allowed}
            canDelete={project.del.allowed}
            cards={PROJECT_CARDS}
            lockReasons={project.read.logs.map((l) => l.text)}
            footnote="Bu kaynağın sahibi değilsin — aynı bağlam, farklı öznitelik."
          />
        </div>
      </section>

      <div className="lg:col-span-2">
        <CodePanel
          title="context + evaluate()"
          code={abacCode(ctx, decideDoc)}
        />
      </div>
    </div>
  );
}
