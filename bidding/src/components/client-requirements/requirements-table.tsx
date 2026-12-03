import type { ClientRequirementListItem } from "@/features/client-requirements/types";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RouteSummaryInline } from "@/components/bidding/route-visual";
import { cn } from "@/lib/utils";
import { RequirementStatusBadge } from "./requirement-status-badge";

type RequirementsTableProps = {
  items: ClientRequirementListItem[];
  onRowSelect?: (id: string) => void;
  selectedId?: string | null;
};

function formatDateTime(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function RequirementsTable({
  items,
  onRowSelect,
  selectedId,
}: RequirementsTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <Table>
        <caption className="sr-only">Client load requirements</caption>
        <TableHeader>
          <TableRow>
            <TableHead>Status</TableHead>
            <TableHead>Title</TableHead>
            <TableHead>Route</TableHead>
            <TableHead>Vehicle</TableHead>
            <TableHead>Qty</TableHead>
            <TableHead>Pickup</TableHead>
            <TableHead>Updated</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <TableRow
                key={item.id}
                className={cn(
                  onRowSelect && "cursor-pointer",
                  isSelected && "bg-secondary/70",
                )}
                onClick={
                  onRowSelect ? () => onRowSelect(item.id) : undefined
                }
                onKeyDown={
                  onRowSelect
                    ? (event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          onRowSelect(item.id);
                        }
                      }
                    : undefined
                }
                tabIndex={onRowSelect ? 0 : undefined}
                aria-selected={onRowSelect ? isSelected : undefined}
              >
                <TableCell className="whitespace-nowrap">
                  <RequirementStatusBadge status={item.status} />
                </TableCell>
                <TableCell className="font-medium text-foreground">
                  <RouteSummaryInline summary={item.title} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  <RouteSummaryInline summary={item.routeSummary} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {VEHICLE_TYPE_LABELS[item.vehicleType]}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {item.quantity} {item.quantityUnit}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateTime(item.pickupAt)}
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {formatDateTime(item.updatedAt)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
