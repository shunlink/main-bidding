import type { ReactNode } from "react";

import { inputBaseClass } from "@/components/ui/input";

type FormFieldProps = {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  required?: boolean;
  className?: string;
  children: ReactNode;
};

export function FormField({
  label,
  htmlFor,
  hint,
  error,
  required,
  className,
  children,
}: FormFieldProps) {
  return (
    <div className={`space-y-1.5 text-sm ${className ?? ""}`}>
      <label className="block text-[13px] font-medium text-foreground/85" htmlFor={htmlFor}>
        {label}
        {required ? <span className="text-brand"> *</span> : null}
      </label>
      {children}
      {hint && !error ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? (
        <p className="text-xs font-medium text-destructive" role="alert">{error}</p>
      ) : null}
    </div>
  );
}

export const fieldControlClass = inputBaseClass;
