import * as React from "react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type BaseInputProps = React.ComponentProps<"input"> & {
  label?: string;
  error?: string;
  hint?: string;
  icon?: React.ReactNode;
  /** Light text and a translucent field, for the dusk login card. */
  appearance?: "default" | "onDark";
};

export const inputBaseClass =
  "flex h-11 w-full rounded-lg border border-input bg-card px-3.5 text-sm text-foreground shadow-[inset_0_1px_0_rgb(0_0_0/0.02)] transition-[border-color,box-shadow] duration-200 file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-foreground placeholder:text-muted-foreground/70 hover:border-foreground/25 focus-visible:border-brand focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-destructive";

const Input = React.forwardRef<HTMLInputElement, BaseInputProps>(
  ({ className, type, label, error, hint, icon, id, appearance = "default", ...props }, ref) => {
    const inputId = id ?? props.name;
    const onDark = appearance === "onDark";
    const control = (
      <input
        type={type}
        id={inputId}
        className={cn(
          inputBaseClass,
          icon ? "pl-10" : "",
          type === "file" ? "py-2" : "",
          onDark && "border-white/15 bg-white/10 text-white shadow-none placeholder:text-white/40 hover:border-white/30 focus-visible:border-[#f5c518]",
          className,
        )}
        ref={ref}
        aria-invalid={Boolean(error)}
        {...props}
      />
    );
    const field = icon ? (
      <div className="relative">
        <span className={cn("pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 [&_svg]:size-4", onDark ? "text-white/55" : "text-muted-foreground")}>
          {icon}
        </span>
        {control}
      </div>
    ) : (
      control
    );

    if (!label) {
      return field;
    }

    return (
      <div className="space-y-1.5">
        <Label htmlFor={inputId} className={cn("text-[13px]", onDark ? "text-white/80" : "text-foreground/85")}>
          {label}
        </Label>
        {field}
        {hint && !error ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
        {error ? (
          <p className="text-xs font-medium text-destructive" role="alert">{error}</p>
        ) : null}
      </div>
    );
  },
);
Input.displayName = "Input";

export { Input };
