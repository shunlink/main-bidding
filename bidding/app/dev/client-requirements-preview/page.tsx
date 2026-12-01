import { Suspense } from "react";

import { ClientRequirementsWorkspace } from "@/components/client-requirements";
import { DEV_SAMPLE_REQUIREMENT_DETAILS } from "@/features/client-requirements/fixtures/dev-sample-requirements";

/**
 * Development preview for isolated client-requirements UI.
 * Uses fixtures only — not connected to authentication or APIs.
 */
export default function ClientRequirementsPreviewPage() {
  return (
    <main className="persona-client h-dvh bg-background text-foreground">
      <Suspense fallback={<p className="p-8 text-sm text-muted-foreground">Loading preview…</p>}>
        <ClientRequirementsWorkspace
          companyId="preview-company"
          items={DEV_SAMPLE_REQUIREMENT_DETAILS}
          showFormPanel
        />
      </Suspense>
    </main>
  );
}
