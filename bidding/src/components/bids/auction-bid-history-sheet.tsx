"use client";

import { Sheet } from "@/components/ui/sheet";
import { formatInr } from "@/lib/format";

export type AuctionBidHistoryRow = {
  eventKey: string;
  bidAmount: number;
  vendorName: "You" | "Competitor";
  occurredAt: string;
};

function formatTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rows: AuctionBidHistoryRow[];
};

export function AuctionBidHistorySheet({ open, onOpenChange, rows }: Props) {
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title="Full bid history"
      description="Every recorded bid event for this auction, newest first."
    >
      <div className="flex-1 overflow-y-auto px-1">
        <table className="w-full text-left text-sm">
          <thead className="sticky top-0 bg-background text-[10px] uppercase text-muted-foreground">
            <tr>
              <th className="px-2 py-2 font-medium">Time</th>
              <th className="px-2 py-2 font-medium">Vendor</th>
              <th className="px-2 py-2 font-medium">Amount</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-2 py-6 text-center text-muted-foreground">
                  No bids yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.eventKey} className="border-t border-border">
                  <td className="px-2 py-2 tabular-nums text-xs">{formatTime(row.occurredAt)}</td>
                  <td className="px-2 py-2 text-xs">{row.vendorName}</td>
                  <td className="px-2 py-2 font-mono text-xs tabular-nums">
                    {formatInr(String(row.bidAmount))}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Sheet>
  );
}
