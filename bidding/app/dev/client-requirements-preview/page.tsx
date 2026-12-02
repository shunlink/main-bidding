import { notFound } from "next/navigation";

import { ClientConsoleDevPreview } from "@/components/client-requirements/client-console-dev-preview";

/**
 * @deprecated Prefer `/dev/client-console`. Kept for bookmark compatibility.
 */
export default function ClientRequirementsPreviewPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return <ClientConsoleDevPreview />;
}
