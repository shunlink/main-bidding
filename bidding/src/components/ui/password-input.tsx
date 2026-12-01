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
};

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, label, error, hint, showIcon = true, id, ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);
    const inputId = id ?? props.name;

    const control = (
      <div className="relative">
        {showIcon ? (
          <span className="pointer-events-none absolute left-3.5 top-1/2 z-10 -translate-y-1/2 text-muted-foreground [&_svg]:size-4">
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
            className,
          )}
          ref={ref}
          aria-invalid={Boolean(error)}
          {...props}
        />
        <button
          type="button"
          className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
        <Label htmlFor={inputId} className="text-[13px] text-foreground/85">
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
