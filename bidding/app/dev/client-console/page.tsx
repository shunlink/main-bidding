import { notFound } from "next/navigation";

import { ClientConsoleDevPreview } from "@/components/client-requirements/client-console-dev-preview";

/**
 * Fixture-driven shipper console preview (dashboard + requirements list).
 * Development only — not exposed in production.
 */
export default function ClientConsoleDevPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }
  return <ClientConsoleDevPreview />;
}