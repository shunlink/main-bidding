"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useQueryParams } from "@/lib/use-query-params";

import {
  cancelRequirement,
  createRequirementDraft,
  fetchDashboardSummary,
  fetchRequirementDetail,
  fetchRequirementsList,
  publishRequirement,
  updateRequirementDraft,
} from "@/features/client-requirements/api";
import { DEFAULT_PAGE_SIZE } from "@/features/client-requirements/constants";
import type {
  ClientRequirementDetail,
  DashboardSummary,
  RequirementFormValues,
  RequirementsListQuery,
  RequirementsListResult,
} from "@/features/client-requirements/types";
import type { RequirementFormSubmitPhase } from "./requirement-form";
import {
  OnboardingLoadCreationGate,
  useOnboardingVerifiedForLoads,
} from "@/components/onboarding/onboarding-load-creation-gate";
import { linkPath } from "@/lib/env";
import {
  ClientRequirementsWorkspace,
  type ClientRequirementsViewMode,
} from "./client-requirements-workspace";
import { useRouter } from "next/navigation";

const DEFAULT_QUERY: RequirementsListQuery = {
  search: "",
  status: "ALL",
  vehicleType: "ALL",
  sortBy: "pickupAt",
  sortDir: "desc",
  page: 1,
  pageSize: DEFAULT_PAGE_SIZE,
};

type ClientRequirementsPortalProps = {
  companyId: string;
  viewMode?: ClientRequirementsViewMode;
  requirementId?: string;
};

function ClientRequirementsPortalInner({
  companyId,
  viewMode = "split",
  requirementId,
}: ClientRequirementsPortalProps) {
  const router = useRouter();
  const { searchParams } = useQueryParams();
  const requirementIdFromUrl = searchParams.get("requirementId");
  const urlSearch = searchParams.get("search") ?? "";
  const {
    loading: onboardingLoading,
    verified: onboardingVerified,
    error: onboardingError,
  } = useOnboardingVerifiedForLoads(companyId, "CLIENT");

  const [query, setQuery] = useState<RequirementsListQuery>(() => ({
    ...DEFAULT_QUERY,
    search: urlSearch,
  }));
  const [listResult, setListResult] = useState<RequirementsListResult>({
    items: [],
    total: 0,
    page: 1,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const [detailsById, setDetailsById] = useState<
    Record<string, ClientRequirementDetail>
  >({});
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);
  const [submitPhase, setSubmitPhase] =
    useState<RequirementFormSubmitPhase>("idle");
  const [lifecycleBusy, setLifecycleBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setListError(null);
    const [listResponse, summaryResponse] = await Promise.all([
      fetchRequirementsList(companyId, query),
      fetchDashboardSummary(companyId),
    ]);
    if (!listResponse.ok) {
      setListError(listResponse.message);
      setLoading(false);
      return;
    }
    if (!summaryResponse.ok) {
      setListError(summaryResponse.message);
      setLoading(false);
      return;
    }
    setListResult(listResponse.data);
    setSummary(summaryResponse.data);
    setDetailsById((current) => {
      const next = { ...current };
      for (const item of listResponse.data.items) {
        if (!next[item.id]) {
          next[item.id] = item as ClientRequirementDetail;
        }
      }
      return next;
    });
    setLoading(false);
  }, [companyId, query]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (urlSearch === query.search) return;
    setQuery((current) => ({ ...current, search: urlSearch, page: 1 }));
  }, [urlSearch, query.search]);

  const patchQuery = useCallback((patch: Partial<RequirementsListQuery>) => {
    setQuery((current) => ({ ...current, ...patch }));
  }, []);

  const upsertDetail = (detail: ClientRequirementDetail) => {
    setDetailsById((current) => ({ ...current, [detail.id]: detail }));
  };

  const handleCreate = async (values: RequirementFormValues) => {
    setMutationError(null);
    setSubmitPhase("submitting");
    const result = await createRequirementDraft(companyId, values);
    if (!result.ok) {
      setSubmitPhase("error");
      setMutationError(result.message);
      return;
    }
    setSubmitPhase("success");
    upsertDetail(result.data);
    await loadData();
    return result.data.id;
  };

  const handleEdit = async (
    requirementId: string,
    expectedVersion: number,
    values: RequirementFormValues,
  ) => {
    setMutationError(null);
    setSubmitPhase("submitting");
    const result = await updateRequirementDraft(companyId, requirementId, {
      ...values,
      expectedVersion,
    });
    if (!result.ok) {
      setSubmitPhase("error");
      setMutationError(result.message);
      return;
    }
    setSubmitPhase("success");
    upsertDetail(result.data);
    await loadData();
  };

  const handlePublish = async (detail: ClientRequirementDetail) => {
    setLifecycleBusy(true);
    setMutationError(null);
    const result = await publishRequirement(
      companyId,
      detail.id,
      detail.version,
    );
    setLifecycleBusy(false);
    if (!result.ok) {
      setMutationError(result.message);
      return;
    }
    upsertDetail(result.data);
    await loadData();
  };

  const handleCancel = async (detail: ClientRequirementDetail) => {
    if (
      !window.confirm(
        "Cancel this requirement? Vendors will no longer be able to participate.",
      )
    ) {
      return;
    }
    setLifecycleBusy(true);
    setMutationError(null);
    const result = await cancelRequirement(companyId, detail.id);
    setLifecycleBusy(false);
    if (!result.ok) {
      setMutationError(result.message);
      return;
    }
    upsertDetail(result.data);
    await loadData();
  };

  const handleSelect = useCallback(
    async (id: string) => {
      const result = await fetchRequirementDetail(companyId, id);
      if (result.ok) {
        setDetailsById((current) => ({ ...current, [result.data.id]: result.data }));
      }
    },
    [companyId],
  );

  useEffect(() => {
    if (viewMode === "list" && requirementIdFromUrl) {
      router.replace(
        linkPath(
          `/client/requirements/${encodeURIComponent(requirementIdFromUrl)}?companyId=${encodeURIComponent(companyId)}`,
        ),
      );
    }
  }, [viewMode, requirementIdFromUrl, companyId, router]);

  useEffect(() => {
    if (viewMode === "detail" && requirementId) {
      void handleSelect(requirementId);
    }
  }, [viewMode, requirementId, handleSelect]);

  const detailItems: ClientRequirementDetail[] = useMemo(() => {
    const listIds = new Set(listResult.items.map((item) => item.id));
    const fromList = listResult.items.map((item) => {
      const cached = detailsById[item.id];
      if (cached?.pickup) {
        return {
          ...cached,
          ...item,
          pickup: cached.pickup,
          destination: cached.destination,
          timing: cached.timing,
        };
      }
      return cached ?? (item as ClientRequirementDetail);
    });

    const pinnedId = requirementId ?? requirementIdFromUrl;
    if (pinnedId && !listIds.has(pinnedId)) {
      const cached = detailsById[pinnedId];
      if (cached) {
        return [cached, ...fromList];
      }
    }
    return fromList;
  }, [detailsById, listResult.items, requirementId, requirementIdFromUrl]);

  const canCreateLoads = !onboardingLoading && onboardingVerified;

  return (
    <>
      {onboardingError ? (
        <p
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
          role="alert"
        >
          {onboardingError}
        </p>
      ) : null}
      <ClientRequirementsWorkspace
      companyId={companyId}
      viewMode={viewMode}
      fixedRequirementId={requirementId ?? null}
      items={detailItems}
      loading={loading}
      showFormPanel={canCreateLoads}
      loadCreationBlocked={
        !onboardingLoading && !onboardingVerified
          ? <OnboardingLoadCreationGate companyId={companyId} kind="CLIENT" />
          : undefined
      }
      serverList={{
        query,
        result: listResult,
        onQueryChange: patchQuery,
        summary,
        listError,
      }}
      onRequirementSelect={handleSelect}
      mutations={{
        submitPhase,
        serverError: mutationError,
        lifecycleBusy,
        onCreateSubmit: handleCreate,
        onEditSubmit: handleEdit,
        onPublish: handlePublish,
        onCancel: handleCancel,
        onMutationReset: () => {
          setSubmitPhase("idle");
          setMutationError(null);
        },
      }}
    />
    </>
  );
}

export function ClientRequirementsPortal(props: ClientRequirementsPortalProps) {
  return (
    <Suspense
      fallback={
        <p className="p-8 text-sm text-muted-foreground">Loading deal desk…</p>
      }
    >
      <ClientRequirementsPortalInner {...props} />
    </Suspense>
  );
}
