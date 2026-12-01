import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SHUN LINK Control — Employee Operations",
  description: "Internal freight placement, trip and settlement workspace for the SHUN LINK team.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "SHUN LINK Control — Employee Operations",
    description: "Internal SHUN LINK operations workspace.",
    images: [],
  },
  twitter: {
    title: "SHUN LINK Control — Employee Operations",
    description: "Internal SHUN LINK operations workspace.",
    images: [],
  },
};

export default function OperationsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
