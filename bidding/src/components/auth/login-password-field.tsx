"use client";

import { PasswordInput } from "@/components/ui/password-input";

export function LoginPasswordField({
  appearance = "default",
  inputClassName,
  showIcon = false,
}: {
  appearance?: "default" | "onDark";
  inputClassName?: string;
  showIcon?: boolean;
}) {
  return (
    <PasswordInput
      label="Password"
      name="password"
      autoComplete="current-password"
      placeholder="Enter password"
      appearance={appearance}
      className={inputClassName}
      showIcon={showIcon}
      required
    />
  );
}
