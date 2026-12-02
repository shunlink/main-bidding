import { Gavel, Layers, Truck, Zap } from "lucide-react";

import { AuthFeatureRow } from "@/components/auth/auth-feature-row";
import { AuthLiveBidCard } from "@/components/auth/auth-live-bid-card";
import type { AuthPersona } from "@/components/auth/auth-persona";
import { ClientLiveBidCard } from "@/components/auth/client-live-bid-card";
import { cn } from "@/lib/utils";

const VENDOR_FEATURES = [
  { Icon: Gavel, label: "Real-Time Bidding" },
  { Icon: Layers, label: "Smart Load Matching" },
  { Icon: Zap, label: "Faster Trip Allocation" },
] as const;

const CLIENT_FEATURES = [
  { Icon: Gavel, label: "Post Freight Requirements" },
  { Icon: Layers, label: "Receive Competitive Bids" },
  { Icon: Truck, label: "Ensure Reliable Shipment Execution" },
] as const;

const HERO_COPY = {
  vendor: {
    headline: (
      <>
        Bid. Win. Move. with <span className="text-[#f5c518]">ShunLink.</span>
      </>
    ),
    body: "A smarter freight marketplace with real-time bidding, load matching and faster trip allocation.",
  },
  client: {
    headline: (
      <>
        Move Your Freight Smarter with <span className="text-[#f5c518]">ShunLink.</span>
      </>
    ),
    body: "Post your freight requirements, receive competitive bids and get reliable shipment execution — all in one place.",
  },
} as const;

export function AuthHeroColumn({
  persona,
  className,
}: {
  persona: AuthPersona;
  className?: string;
}) {
  const isClient = persona === "client";
  const copy = HERO_COPY[persona];
  const features = isClient ? CLIENT_FEATURES : VENDOR_FEATURES;

  return (
    <section className={cn("flex flex-col gap-6 lg:gap-8", className)}>
      <header className="max-w-xl space-y-3">
        <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-[2.65rem] lg:leading-[1.12]">
          {copy.headline}
        </h2>
        <p className="max-w-md text-sm leading-relaxed text-white/75 sm:text-[15px]">{copy.body}</p>
      </header>

      <div
        className="w-full max-w-[min(100%,24rem)] [perspective:1000px] lg:max-w-md"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div className="origin-left lg:[transform:rotateY(7deg)_rotateX(4deg)_translateZ(0)]">
          {isClient ? <ClientLiveBidCard /> : <AuthLiveBidCard />}
        </div>
      </div>

      <AuthFeatureRow items={[...features]} className="pt-1 lg:mt-auto lg:pt-6" />
    </section>
  );
}