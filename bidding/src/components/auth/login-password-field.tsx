"use client";

import { PasswordInput } from "@/components/ui/password-input";

export function LoginPasswordField() {
  return (
    <PasswordInput
      label="Password"
      name="password"
      autoComplete="current-password"
      placeholder="••••••••"
      required
    />
  );
}
