import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "SHUN LINK Webmail",
  description: "Private employee email for the SHUN LINK team.",
  robots: { index: false, follow: false },
};

export default function MailLayout({ children }: { children: React.ReactNode }) {
  return children;
}
