"use client";

import {
  ArrowRight,
  Building2,
  Camera,
  ChevronDown,
  Clock,
  FileText,
  Gavel,
  HelpCircle,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  Truck,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ComponentType } from "react";

import { BrandMark } from "@/components/layout/brand-mark";
import { VendorPageShell } from "@/components/layout/vendor-page-shell";
import { clientAssets } from "@/lib/client-assets";
import { HERO_NAVY_SWEEP_CARD } from "@/lib/hero-gradients";
import { linkPath } from "@/lib/env";
import { cn } from "@/lib/utils";

type StakeholderRole = "CLIENT" | "VENDOR";
type FaqCategory = "ALL" | "CLIENT" | "VENDOR" | "AUCTION";

type WorkflowStep = {
  step: string;
  title: string;
  description: string;
  icon: ComponentType<{ className?: string }>;
};

type FaqItem = {
  id: string;
  category: Exclude<FaqCategory, "ALL">;
  badge: string;
  question: string;
  answer: string;
};

const CLIENT_STEPS: WorkflowStep[] = [
  {
    step: "01",
    title: "Post Load Requirement",
    description:
      "Specify pickup and drop locations, cargo material, tonnage, vehicle body requirement, pickup date, auction duration, and confidential target budget.",
    icon: Package,
  },
  {
    step: "02",
    title: "Run Live Reverse Auction",
    description:
      "Once published, verified carriers see the load on the Load Board and compete by submitting progressively lower quotes during the bidding window.",
    icon: Gavel,
  },
  {
    step: "03",
    title: "Compare Quotes & Award",
    description:
      "Inspect ranked offers with L1 lowest rates highlighted. Your target budget stays private from carriers, and competing bidder identities stay isolated.",
    icon: Trophy,
  },
  {
    step: "04",
    title: "Execute & Settle Invoices",
    description:
      "Awarded loads hand off directly into TMS operations for truck placement and LR tracking, with itemized invoices and payment records synced back to you.",
    icon: FileText,
  },
];

const VENDOR_STEPS: WorkflowStep[] = [
  {
    step: "01",
    title: "Discover Verified Loads",
    description:
      "Filter live freight opportunities on the Load Board by city, cargo, vehicle body type, or Open Today pickup window, and bookmark target lanes.",
    icon: Search,
  },
  {
    step: "02",
    title: "Quote in Auction Room",
    description:
      "Review cargo specs, vehicle requirements, and remaining countdown time. Place competitive downward rates before the bidding timer ends.",
    icon: Clock,
  },
  {
    step: "03",
    title: "Track Trips & Upload POD",
    description:
      "Won loads appear under Assigned Trips with 4-stage execution milestones, live GPS status, advance requests, and Front/Back Proof of Delivery upload.",
    icon: Truck,
  },
  {
    step: "04",
    title: "Request Payouts & Statements",
    description:
      "Monitor Total Outstanding and Lifetime Settled balances synced from TMS, initiate trip payouts, download CSV statements, and maintain Fleet records.",
    icon: Wallet,
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "reverse-auction",
    category: "AUCTION",
    badge: "Bidding Mechanics",
    question: "How does reverse auction bidding work on ShunLink?",
    answer:
      "Clients publish freight requirements with pickup schedule, vehicle body type, and an auction window. Verified vendors compete by quoting lower freight rates — the lowest active quote holds the L1 position. When bidding closes or rates are ready, the shipper reviews ranked bids and awards the load.",
  },
  {
    id: "vendor-countdown",
    category: "VENDOR",
    badge: "Vendors · Countdown",
    question: "How is the vendor auction countdown time calculated?",
    answer:
      "To give shippers and operations a 1-hour buffer before dispatch cutoff, the vendor-facing countdown reflects Total Client Duration minus 1 Hour. Bidding stops automatically as soon as that countdown hits zero, while authorized administrators or bid controllers can also close a bid early if needed.",
  },
  {
    id: "privacy-confidentiality",
    category: "CLIENT",
    badge: "Clients · Privacy",
    question: "Can vendors see the client's budget or other carriers' identities?",
    answer:
      "No. Target budgets set by the client are kept strictly on the client console and are never exposed to carriers. Inside the vendor Auction Room, carriers only see their own bid, current L1 position, and anonymized rank status without competitor details.",
  },
  {
    id: "post-award-tms",
    category: "AUCTION",
    badge: "Execution Flow",
    question: "What happens immediately after a requirement is awarded to a vendor?",
    answer:
      "Once awarded, the requirement transitions into TMS operations where an indent and trip (LR) are created. The vendor sees the shipment under Assigned Trips with real-time progress across Awarded, Dispatched, In Transit, and Delivered stages.",
  },
  {
    id: "advance-pod",
    category: "VENDOR",
    badge: "Vendors · Trips",
    question: "When can carriers request an advance or upload Proof of Delivery (POD)?",
    answer:
      "In Trip Detail, vendors can submit an advance request once placement is confirmed and the trip is inside the eligible advance window. POD upload (Front and Back copies in image or PDF format) unlocks once delivery status is confirmed in operations.",
  },
  {
    id: "payments-sync",
    category: "AUCTION",
    badge: "Payments & Billing",
    question: "Where do invoices, settlements, and payment figures come from?",
    answer:
      "Both the client Invoices/Payments pages and the vendor Payments console sync directly from TMS financial ledgers. Shippers can track billed vs paid invoices, while vendors can inspect Outstanding vs Lifetime Settled amounts and download CSV statements.",
  },
  {
    id: "fleet-onboarding",
    category: "VENDOR",
    badge: "Vendors · Fleet",
    question: "Why should vendors keep Trucks, Drivers, and KYC documents updated?",
    answer:
      "Approved KYC onboarding unlocks active bidding across the Load Board. Maintaining accurate truck registrations, body types, and driver phone/licence records under Fleet speeds up vehicle placement after winning an auction.",
  },
  {
    id: "edit-or-cancel",
    category: "CLIENT",
    badge: "Clients · Controls",
    question: "Can a client edit or cancel a freight requirement after creating it?",
    answer:
      "Draft requirements can be edited freely before publishing. Published or live requirements can be cancelled cleanly if plans change prior to final trip completion, and bidding windows are tracked automatically.",
  },
];

function FaqBody({
  initialRole = "VENDOR",
  portalMode = "public",
}: {
  initialRole?: StakeholderRole;
  portalMode?: "client" | "vendor" | "public";
}) {
  const [roleTab, setRoleTab] = useState<StakeholderRole>(initialRole);
  const [faqCategory, setFaqCategory] = useState<FaqCategory>("ALL");
  const [search, setSearch] = useState("");
  const [openId, setOpenId] = useState<string>("reverse-auction");

  const steps = roleTab === "CLIENT" ? CLIENT_STEPS : VENDOR_STEPS;

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return FAQ_ITEMS.filter((item) => {
      if (faqCategory !== "ALL" && item.category !== faqCategory) return false;
      if (!q) return true;
      return (
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.badge.toLowerCase().includes(q)
      );
    });
  }, [faqCategory, search]);

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-[#0B132B]/85 bg-[#0B132B] text-white shadow-[0_20px_50px_-28px_rgba(11,19,43,0.7)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={clientAssets.bannerTruck}
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[78%_54%] opacity-85 saturate-[1.06]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: HERO_NAVY_SWEEP_CARD }}
        />
        <div className="relative z-10 flex flex-col gap-5 px-6 py-7 sm:px-8 sm:py-9 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FACC15] backdrop-blur-sm">
              <Sparkles className="size-3" /> Platform Guide &amp; FAQ
            </span>
            <h2 className="mt-3 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
              How ShunLink <span className="text-[#FACC15]">Freight Bidding</span> Works
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-200/90">
              A transparent reverse-auction workflow connecting Shippers (Clients) and Verified
              Carriers (Vendors) — from publishing load requirements and live L1 bidding to TMS
              trip execution, POD verification, and settlement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setRoleTab("CLIENT")}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition",
                roleTab === "CLIENT"
                  ? "bg-[#FACC15] text-[#0F172A] shadow-md"
                  : "border border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20",
              )}
            >
              <Building2 className="size-3.5" /> Client Guide
            </button>
            <button
              type="button"
              onClick={() => setRoleTab("VENDOR")}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition",
                roleTab === "VENDOR"
                  ? "bg-[#FACC15] text-[#0F172A] shadow-md"
                  : "border border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20",
              )}
            >
              <Truck className="size-3.5" /> Vendor Guide
            </button>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold tracking-tight text-[#0F172A] sm:text-xl">
              {roleTab === "CLIENT"
                ? "For Clients (Shippers): Post, Compare & Award"
                : "For Vendors (Carriers): Quote, Win & Settle"}
            </h3>
            <p className="text-xs text-slate-500 sm:text-sm">
              {roleTab === "CLIENT"
                ? "Step-by-step lifecycle from posting freight demand to invoice closure."
                : "End-to-end carrier flow from Load Board bidding to TMS delivery and payouts."}
            </p>
          </div>

          <div className="inline-flex rounded-full border border-slate-200/80 bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setRoleTab("CLIENT")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                roleTab === "CLIENT"
                  ? "bg-[#FACC15] text-[#0F172A]"
                  : "text-slate-600 hover:text-[#0F172A]",
              )}
            >
              Client (Shipper)
            </button>
            <button
              type="button"
              onClick={() => setRoleTab("VENDOR")}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                roleTab === "VENDOR"
                  ? "bg-[#FACC15] text-[#0F172A]"
                  : "text-slate-600 hover:text-[#0F172A]",
              )}
            >
              Vendor (Carrier)
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={`${roleTab}-${item.step}`}
                className="flex flex-col justify-between rounded-3xl border border-slate-200/75 bg-white p-5 shadow-[0_12px_32px_-22px_rgba(15,23,42,0.2)] transition hover:border-[#FACC15]/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="grid size-10 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FFFBEB] text-[#CA8A04]">
                      <Icon className="size-4.5" />
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold tabular-nums text-slate-600">
                      Step {item.step}
                    </span>
                  </div>
                  <h4 className="mt-4 text-sm font-bold text-[#0F172A]">{item.title}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200/75 bg-white p-5 shadow-[0_14px_40px_-28px_rgba(15,23,42,0.25)] sm:p-6">
        <div className="flex flex-col gap-4 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-bold text-[#0F172A]">
              <span className="grid size-8 place-items-center rounded-xl border border-[#FACC15]/30 bg-[#FFFBEB] text-[#CA8A04]">
                <HelpCircle className="size-4" />
              </span>
              Frequently Asked Questions
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Quick answers about reverse bidding rules, countdown buffers, trips, POD, and payouts.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions…"
              aria-label="Search FAQs"
              className="h-10 w-full rounded-full border border-slate-200/60 bg-white/30 pl-10 pr-4 text-xs text-[#0F172A] shadow-2xs backdrop-blur-md placeholder:text-slate-500 focus-visible:border-[#FACC15] focus-visible:bg-white/60 focus-visible:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              ["ALL", "All Questions"],
              ["CLIENT", "For Clients"],
              ["VENDOR", "For Vendors"],
              ["AUCTION", "Auction & Payments"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFaqCategory(key)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                faqCategory === key
                  ? "bg-[#FACC15] text-[#0F172A] shadow-2xs"
                  : "border border-slate-200/80 bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-2.5">
          {filteredFaqs.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-8 text-center text-sm text-slate-500">
              No questions matched your filter. Clear the search box to see all answers.
            </p>
          ) : (
            filteredFaqs.map((item) => {
              const expanded = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={cn(
                    "overflow-hidden rounded-2xl border transition",
                    expanded
                      ? "border-[#FACC15]/70 bg-[#FFFBEB]/40"
                      : "border-slate-200/75 bg-white hover:border-slate-300",
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setOpenId(expanded ? "" : item.id)}
                    className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left sm:px-5"
                  >
                    <div className="min-w-0">
                      <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#CA8A04]">
                        {item.badge}
                      </span>
                      <p className="mt-0.5 text-sm font-semibold text-[#0F172A]">
                        {item.question}
                      </p>
                    </div>
                    <ChevronDown
                      className={cn(
                        "size-4 shrink-0 text-slate-500 transition-transform duration-200",
                        expanded && "rotate-180 text-[#0F172A]",
                      )}
                    />
                  </button>
                  {expanded ? (
                    <div className="border-t border-slate-100/80 px-4 pb-4 pt-3 text-xs leading-relaxed text-slate-600 sm:px-5 sm:text-sm">
                      {item.answer}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-slate-200/75 bg-white px-6 py-5 shadow-2xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FFFBEB] text-[#CA8A04]">
            {portalMode === "client" ? <ShieldCheck className="size-5" /> : <Camera className="size-5" />}
          </span>
          <div>
            <p className="text-sm font-bold text-[#0F172A]">
              {portalMode === "client"
                ? "Ready to source carrier rates?"
                : portalMode === "vendor"
                  ? "Ready to quote active loads?"
                  : "Get started with ShunLink"}
            </p>
            <p className="text-xs text-slate-500">
              {portalMode === "client"
                ? "Post a requirement from your shipper console to start receiving competitive quotes."
                : portalMode === "vendor"
                  ? "Jump straight to the Load Board or check Assigned Trips & Payments."
                  : "Sign in to your Client or Vendor account to participate in live freight bidding."}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {portalMode === "client" ? (
            <Link
              href={linkPath("/client/requirements")}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-2xs hover:bg-[#eab308]"
            >
              Go to Requirements <ArrowRight className="size-3.5" />
            </Link>
          ) : portalMode === "vendor" ? (
            <>
              <Link
                href={linkPath("/vendor/requirements")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-2xs hover:bg-[#eab308]"
              >
                Open Load Board <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href={linkPath("/vendor/trips")}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Assigned Trips
              </Link>
            </>
          ) : (
            <>
              <Link
                href={linkPath("/client")}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#FACC15] px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-2xs hover:bg-[#eab308]"
              >
                Client Sign In <ArrowRight className="size-3.5" />
              </Link>
              <Link
                href={linkPath("/vendor")}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Vendor Sign In
              </Link>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export function BiddingFaqShellView({
  initialRole,
  portalMode,
}: {
  initialRole: StakeholderRole;
  portalMode: "client" | "vendor";
}) {
  return (
    <VendorPageShell
      showHero={false}
      eyebrow="FAQ"
      title="How It Works & FAQ"
      contentClassName="space-y-5"
      heroChildren={
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#FACC15]/30 bg-[#FEF9C3]/75 text-[#CA8A04] shadow-2xs">
            <HelpCircle className="size-5" strokeWidth={2} />
          </span>
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-[#0F172A] sm:text-2xl">
              How It Works &amp; FAQ
            </h1>
            <p className="truncate text-xs text-slate-500">
              Platform guide for clients (shippers) and vendors (carriers).
            </p>
          </div>
        </div>
      }
    >
      <FaqBody initialRole={initialRole} portalMode={portalMode} />
    </VendorPageShell>
  );
}

export function BiddingFaqPublicView({
  initialRole = "CLIENT",
}: {
  initialRole?: StakeholderRole;
}) {
  return (
    <div className="min-h-dvh bg-[#F4F7FB]">
      <header className="border-b border-white/10 bg-[#0B132B] px-4 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <BrandMark href={linkPath("/")} persona="client" />
          <div className="flex items-center gap-2.5">
            <Link
              href={linkPath("/client")}
              className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              Client Sign In
            </Link>
            <Link
              href={linkPath("/vendor")}
              className="rounded-full bg-[#FACC15] px-4 py-1.5 text-xs font-semibold text-[#0F172A] transition hover:bg-[#eab308]"
            >
              Vendor Sign In
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <FaqBody initialRole={initialRole} portalMode="public" />
      </main>
    </div>
  );
}
