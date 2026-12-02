"use client";

import { WorkspaceRouteTransition } from "@/components/motion/workspace-route-transition";

export default function VendorTemplate({ children }: { children: React.ReactNode }) {
  return <WorkspaceRouteTransition>{children}</WorkspaceRouteTransition>;
}