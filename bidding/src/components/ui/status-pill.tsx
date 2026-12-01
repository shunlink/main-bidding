import { cn } from "@/lib/utils";

type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "muted";

const TONES: Record<Tone, string> = {
  neutral: "bg-foreground/[0.06] text-foreground ring-foreground/10",
  brand: "bg-brand/12 text-brand ring-brand/25",
  success: "bg-success/12 text-success ring-success/25",
  warning: "bg-warning/12 text-warning ring-warning/30",
  danger: "bg-destructive/12 text-destructive ring-destructive/25",
  muted: "bg-muted text-muted-foreground ring-border",
};

export function StatusPill({
  tone = "neutral",
  children,
  pulse = false,
  className,
}: {
  tone?: Tone;
  children: React.ReactNode;
  pulse?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
        TONES[tone],
        className,
      )}
    >
      <span className="relative flex size-1.5">
        {pulse ? (
          <span className="absolute inline-flex size-full animate-pulse-ring rounded-full bg-current" />
        ) : null}
        <span className="relative inline-flex size-1.5 rounded-full bg-current" />
      </span>
      {children}
    </span>
  );
}

const OFFER_TONES: Record<string, Tone> = {
  ACTIVE: "brand",
  AWAITING_CLIENT: "warning",
  AWAITING_VENDOR: "warning",
  AGREED: "success",
  AWARDED: "success",
  WITHDRAWN: "muted",
  REJECTED: "danger",
  SUPERSEDED: "muted",
  APPROVED: "success",
  SUBMITTED: "brand",
  UNDER_REVIEW: "brand",
  ADDITIONAL_INFO_REQUESTED: "warning",
  DRAFT: "muted",
  SUSPENDED: "danger",
};

export function toneForStatus(status: string | null | undefined): Tone {
  if (!status) return "muted";
  return OFFER_TONES[status] ?? "neutral";
}

export function humanizeStatus(status: string | null | undefined): string {
  if (!status) return "Not started";
  return status
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
