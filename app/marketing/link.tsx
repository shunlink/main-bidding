import type { ComponentPropsWithoutRef } from "react";

// Public content uses ordinary document navigation intentionally. The installed
// vinext 1.0.0-beta.2 production Link dispatcher throws during startTransition
// (reproduced on both desktop and mobile). Native links also avoid speculative
// requests to employee subdomains and work before JavaScript has hydrated.
export function MarketingLink({ children, ...props }: ComponentPropsWithoutRef<"a">) {
  return <a {...props}>{children}</a>;
}
