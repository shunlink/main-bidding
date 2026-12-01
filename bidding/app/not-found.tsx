import { ArrowLeft, Compass } from "lucide-react";
import Link from "next/link";

import { BrandMark } from "@/components/layout/brand-mark";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b border-border px-6 py-4">
        <BrandMark href="/" persona="neutral" />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <p className="text-6xl font-bold tracking-tight text-brand">404</p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-2 max-w-md text-sm text-muted-foreground">
          This link may be outdated, or the load or trip may have been removed. Use the sidebar or go
          back to your dashboard.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="brand">
            <Link href="/">
              <Compass className="size-4" /> Bidding home
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/login">
              <ArrowLeft className="size-4" /> Sign in
            </Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
