import type { ReactNode } from "react";
import type { ClientRequirementDetail } from "@/features/client-requirements/types";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { Card } from "@/components/ui/card";
import { ClientOnlyNotice } from "./client-only-notice";
import { RequirementStatusBadge } from "./requirement-status-badge";

type RequirementDetailsViewProps = {
  requirement: ClientRequirementDetail;
  /** When false, omit client budget even if present (vendor-safe mode). */
  showClientBudget?: boolean;
};

function formatDateTime(iso?: string) {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatLocation(location: ClientRequirementDetail["pickup"]) {
  const parts = [
    location.label,
    [location.city, location.state].filter(Boolean).join(", "),
    location.pincode,
  ].filter(Boolean);
  return parts.join(" · ");
}

export function RequirementDetailsView({
  requirement,
  showClientBudget = true,
}: RequirementDetailsViewProps) {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-semibold text-slate-900">
            <RouteSummaryInline summary={requirement.title} />
          </h2>
          <RequirementStatusBadge status={requirement.status} />
        </div>
        <p className="text-sm text-slate-600">
          ID {requirement.id} · Updated {formatDateTime(requirement.updatedAt)}
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Route">
          <dl className="space-y-3">
            <DetailRow label="Pickup" value={formatLocation(requirement.pickup)} />
            <DetailRow
              label="Destination"
              value={formatLocation(requirement.destination)}
            />
            <DetailRow
              label="Route summary"
              value={<RouteSummaryInline summary={requirement.routeSummary} />}
            />
          </dl>
        </Card>
        <Card title="Schedule & load">
          <dl className="space-y-3">
            <DetailRow
              label="Pickup at"
              value={formatDateTime(requirement.timing.pickupAt)}
            />
            <DetailRow
              label="Deliver by"
              value={formatDateTime(requirement.timing.deliveryBy)}
            />
            <DetailRow
              label="Arrange pickup within"
              value={`${requirement.timing.bidDurationHours} hours total (vendors bid for ${Math.max(1, requirement.timing.bidDurationHours - 1)}h after start; closes at least 1h before pickup)`}
            />
            <DetailRow
              label="Quantity"
              value={`${requirement.quantity} ${requirement.quantityUnit}`}
            />
            <DetailRow
              label="Vehicle type"
              value={VEHICLE_TYPE_LABELS[requirement.vehicleType]}
            />
          </dl>
        </Card>
      </div>

      <Card title="Material & vehicle">
        <dl className="space-y-3">
          <DetailRow
            label="Material"
            value={requirement.materialDescription}
          />
          <DetailRow
            label="Vehicle requirements"
            value={requirement.vehicleRequirements || "—"}
          />
          <DetailRow
            label="Additional instructions"
            value={requirement.additionalInstructions || "—"}
          />
        </dl>
      </Card>

      {showClientBudget && requirement.clientBudgetInr ? (
        <section className="space-y-2">
          <ClientOnlyNotice />
          <Card title="Client budget (INR)">
            <p className="text-lg font-semibold text-slate-900">
              ₹{requirement.clientBudgetInr}
            </p>
          </Card>
        </section>
      ) : null}

      {requirement.publishedAt ? (
        <p className="text-xs text-slate-500">
          Published {formatDateTime(requirement.publishedAt)}
        </p>
      ) : null}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm text-slate-800">{value}</dd>
    </div>
  );
}
