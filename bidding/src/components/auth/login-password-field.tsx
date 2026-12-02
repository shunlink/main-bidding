"use client";

import { PasswordInput } from "@/components/ui/password-input";

export function LoginPasswordField({ appearance = "default" }: { appearance?: "default" | "onDark" }) {
  return (
    <PasswordInput
      label="Password"
      name="password"
      autoComplete="current-password"
      placeholder="Enter password"
      appearance={appearance}
      required
    />
  );
}
