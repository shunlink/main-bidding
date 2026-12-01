"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";

export function SubmitButton({
  children,
  pendingLabel = "Please wait…",
}: {
  children: ReactNode;
  pendingLabel?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="brand" size="lg" className="group w-full" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="animate-spin" /> {pendingLabel}
        </>
      ) : (
        <>
          {children}
          <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
        </>
      )}
    </Button>
  );
}
