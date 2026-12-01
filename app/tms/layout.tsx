import type { Metadata } from "next";
import "./tms.css";
import "./operations-console.css";

export const metadata: Metadata = {
  title: "SHUN LINK TMS - Transport Operations Command Centre",
  description: "Multi-client indent, market vehicle placement, trip execution, documentation, billing and settlement workspace.",
};

export default function TmsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
