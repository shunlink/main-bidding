"use client";

import { Eye, EyeOff, Lock } from "lucide-react";
import * as React from "react";

import { Label } from "@/components/ui/label";
import { inputBaseClass } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PasswordInputProps = Omit<React.ComponentProps<"input">, "type"> & {
  label?: string;
  error?: string;
  hint?: string;
  showIcon?: boolean;
  appearance?: "default" | "onDark";
};

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, label, error, hint, showIcon = true, id, appearance = "default", ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);
    const inputId = id ?? props.name;
    const onDark = appearance === "onDark";

    const control = (
      <div className="relative">
        {showIcon ? (
          <span className={cn("pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 [&_svg]:size-4", onDark ? "text-white/55" : "text-muted-foreground")}>
            <Lock />
          </span>
        ) : null}
        <input
          type={visible ? "text" : "password"}
          id={inputId}
          className={cn(
            inputBaseClass,
            showIcon ? "pl-10" : "",
            "pr-10",
            onDark && "border-white/15 bg-white/10 text-white shadow-none placeholder:text-white/40 hover:border-white/30 focus-visible:border-[#f5c518]",
            className,
          )}
          ref={ref}
          aria-invalid={Boolean(error)}
          {...props}
        />
        <button
          type="button"
          className={cn(
            "absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-md p-1.5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            onDark ? "text-white/60 hover:text-white" : "text-muted-foreground hover:text-foreground",
          )}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          tabIndex={-1}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    );

    if (!label) {
      return control;
    }

    return (
      <div className="space-y-1.5">
        <Label htmlFor={inputId} className={cn("text-[13px]", onDark ? "text-white/80" : "text-foreground/85")}>
          {label}
        </Label>
        {control}
        {hint && !error ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
        {error ? (
          <p className="text-xs font-medium text-destructive" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";
