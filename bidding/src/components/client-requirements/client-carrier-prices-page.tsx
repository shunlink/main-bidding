"use client";

import { HandCoins, Package, Truck } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { RouteSummaryInline, RouteVisual } from "@/components/bidding/route-visual";
import { ClientCuratedCarrierOffers } from "@/components/client-requirements/client-curated-carrier-offers";
import { FormCardSkeleton } from "@/components/loading/workspace-skeletons";
import { AsyncSection } from "@/components/motion/async-section";
import { RequirementStatusBadge } from "@/components/client-requirements/requirement-status-badge";
import { VEHICLE_TYPE_LABELS } from "@/features/client-requirements/constants";
import { fetchRequirementDetail, fetchRequirementsList } from "@/features/client-requirements/api";
import type {
  ClientRequirementDetail,
  ClientRequirementListItem,
} from "@/features/client-requirements/types";
import { formatDate } from "@/lib/format";
import { linkPath } from "@/lib/env";

export function ClientCarrierPricesPage({ companyId }: { companyId: string }) {
  const [items, setItems] = useState<ClientRequirementListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<ClientRequirementDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      setLoading(true);
      const result = await fetchRequirementsList(companyId, {
        search: "",
        status: "CURATED",
        vehicleType: "ALL",
        sortBy: "updatedAt",
        sortDir: "desc",
        page: 1,
        pageSize: 50,
      });
      setLoading(false);
      if (!result.ok) return;
      setItems(result.data.items);
      if (result.data.items[0]) setSelectedId(result.data.items[0].id);
    })();
  }, [companyId]);

  useEffect(() => {
    if (!selectedId) {
      setDetail(null);
      return;
    }
    setDetailLoading(true);
    void fetchRequirementDetail(companyId, selectedId).then((result) => {
      setDetailLoading(false);
      if (result.ok) setDetail(result.data);
      else setDetail(null);
    });
  }, [companyId, selectedId]);

  const selected = items.find((i) => i.id === selectedId) ?? null;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <HandCoins className="size-5 text-brand" /> Carrier prices
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Loads where the auction has closed and operations has published curated carrier rates. Pick a
          carrier below to award.
        </p>
      </div>

      <AsyncSection
        loading={loading}
        skeleton={
          <div className="space-y-4">
            <FormCardSkeleton rows={2} />
            <FormCardSkeleton rows={3} />
          </div>
        }
      >
        {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 px-6 py-12 text-center text-sm text-muted-foreground">
          No curated carrier prices yet. When the auction ends and admin sends rates, loads appear here.
        </div>
      ) : (
        <>
          <ul className="flex flex-wrap gap-2">
            {items.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`rounded-full border px-3 py-1.5 text-left text-xs font-medium transition ${
                    selectedId === item.id
                      ? "border-brand bg-brand/10 text-brand"
                      : "border-border bg-card hover:border-brand/40"
                  }`}
                >
                  <span className="block max-w-[200px] truncate">
                    <RouteSummaryInline summary={item.title} />
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {selected ? (
            <div className="space-y-4">
              <article className="rounded-2xl border border-border bg-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <RequirementStatusBadge status={selected.status} />
                    <p className="mt-2 text-lg font-semibold">
                      <RouteSummaryInline summary={selected.title} />
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <RouteSummaryInline summary={selected.routeSummary} />
                    </p>
                  </div>
                  <Link
                    href={linkPath(
                      `/client/requirements/${selected.id}?companyId=${encodeURIComponent(companyId)}`,
                    )}
                    className="text-xs font-medium text-brand hover:underline"
                  >
                    Open requirement
                  </Link>
                </div>

                {detailLoading ? (
                  <div className="mt-4">
                    <FormCardSkeleton rows={2} />
                  </div>
                ) : detail?.pickup && detail.destination ? (
                  <div className="mt-4 space-y-4">
                    <RouteVisual pickup={detail.pickup} destination={detail.destination} />
                    <dl className="grid gap-3 text-sm sm:grid-cols-2">
                      <div className="flex gap-2 rounded-lg border border-border bg-muted/20 px-3 py-2">
                        <Package className="size-4 shrink-0 text-brand" />
                        <div>
                          <dt className="text-xs text-muted-foreground">Cargo</dt>
                          <dd>{detail.materialDescription || "—"}</dd>
                        </div>
                      </div>
                      <div className="flex gap-2 rounded-lg border border-border bg-muted/20 px-3 py-2">
                        <Truck className="size-4 shrink-0 text-brand" />
                        <div>
                          <dt className="text-xs text-muted-foreground">Vehicle</dt>
                          <dd>
                            {VEHICLE_TYPE_LABELS[detail.vehicleType]} · {detail.quantity}{" "}
                            {detail.quantityUnit}
                          </dd>
                        </div>
                      </div>
                      <div className="sm:col-span-2 text-xs text-muted-foreground">
                        Pickup {formatDate(detail.timing.pickupAt)}
                        {detail.timing.deliveryBy
                          ? ` · Delivery by ${formatDate(detail.timing.deliveryBy)}`
                          : null}
                      </div>
                    </dl>
                  </div>
                ) : null}
              </article>

              <section className="rounded-2xl border border-border bg-card p-5">
                <h3 className="mb-3 font-semibold">Select a carrier</h3>
                <ClientCuratedCarrierOffers
                  requirementId={selected.id}
                  onAwarded={() => {
                    void fetchRequirementsList(companyId, {
                      search: "",
                      status: "CURATED",
                      vehicleType: "ALL",
                      sortBy: "updatedAt",
                      sortDir: "desc",
                      page: 1,
                      pageSize: 50,
                    }).then((r) => {
                      if (r.ok) setItems(r.data.items);
                    });
                  }}
                />
              </section>
            </div>
          ) : null}
        </>
        )}
      </AsyncSection>
    </div>
  );
}
