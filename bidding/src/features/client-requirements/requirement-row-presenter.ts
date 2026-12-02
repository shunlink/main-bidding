import type { ClientRequirementListItem, RequirementStatus } from "@/features/client-requirements/types";

export function formatRequirementRef(id: string) {
  const tail = id.replace(/[^a-zA-Z0-9]/g, "").slice(-5).toUpperCase();
  return tail ? `REQ-${tail}` : id.slice(0, 12);
}

export function bidsPill(
  status: RequirementStatus,
  bidCount: number,
): { label: string; className: string } | null {
  if (status === "AUCTION_LIVE" && bidCount > 0) {
    return {
      label: `Live – ${bidCount} ${bidCount === 1 ? "Bid" : "Bids"}`,
      className: "border-dashed border-blue-300/80 bg-blue-50 text-blue-600",
    };
  }
  if (bidCount > 0) {
    return {
      label: `${bidCount} ${bidCount === 1 ? "Bid" : "Bids"}`,
      className: "border-emerald-200/70 bg-emerald-50 text-emerald-700",
    };
  }
  return null;
}

export function requirementStatusLabel(status: RequirementStatus): string {
  switch (status) {
    case "CURATED":
    case "AUCTION_CLOSED":
      return "Rates Ready";
    case "PUBLISHED":
    case "AUCTION_LIVE":
      return "Live";
    case "INDENT_CREATED":
      return "In Transit";
    case "AWARDED":
      return "Awarded";
    case "DRAFT":
      return "Draft";
    case "CLOSED":
      return "Closed";
    case "CANCELLED":
      return "Cancelled";
    default:
      return status;
  }
}

export function requirementStatusBadgeClass(status: RequirementStatus): string {
  switch (status) {
    case "CURATED":
    case "AUCTION_CLOSED":
      return "border-amber-200/70 bg-amber-50 text-amber-700";
    case "PUBLISHED":
    case "AUCTION_LIVE":
      return "border-emerald-200/70 bg-emerald-50 text-emerald-700";
    case "AWARDED":
      return "border-teal-200/70 bg-teal-50 text-teal-700";
    case "INDENT_CREATED":
      return "border-indigo-200/70 bg-indigo-50 text-indigo-700";
    case "DRAFT":
      return "border-slate-200/80 bg-slate-100 text-slate-600";
    default:
      return "border-slate-200/80 bg-slate-100 text-slate-600";
  }
}

export function requirementRowAction(status: RequirementStatus, bidCount: number) {
  switch (status) {
    case "CURATED":
    case "AUCTION_CLOSED":
      if (status === "CURATED" || bidCount > 0) {
        return { label: "Compare & Award", emphasis: true };
      }
      return { label: "Review", emphasis: false };
    case "AUCTION_LIVE":
      return { label: "View Bids", emphasis: false };
    case "INDENT_CREATED":
      return { label: "Track Shipment", emphasis: false };
    case "AWARDED":
      return { label: "View Details", emphasis: false };
    case "DRAFT":
      return { label: "Edit Draft", emphasis: false };
  }
  return { label: "View Details", emphasis: false };
}

export function requirementDetailPath(companyId: string, item: ClientRequirementListItem) {
  const tab =
    item.status === "CURATED" || item.status === "AUCTION_CLOSED" ? "&tab=rates" : "";
  return `/client/requirements/${encodeURIComponent(item.id)}?companyId=${encodeURIComponent(companyId)}${tab}`;
}

export function cargoLine(item: ClientRequirementListItem) {
  const qty = `${item.quantity} ${item.quantityUnit}`;
  const material = item.materialDescription.trim();
  if (material) {
    const short = material.split(/[.;]/)[0]?.trim() ?? material;
    return `${short.length > 40 ? `${short.slice(0, 37)}…` : short} · ${qty}`;
  }
  return qty;
}