/**
 * TMS handoff — bidding writes TripLink + OutboxEvent; `processOutboxBatch` calls TMS.
 */
import { getTmsIntegrationConfig } from "@/lib/env";

import { postAwardHandoff } from "./tms-http-client";
import type { AwardHandoffBody } from "./tms-schemas";

export type TmsIndentHandoffRequest = {
  idempotencyKey: string;
  loadRequirementId: string;
  bidId: string;
  bidAcceptanceId: string;
  clientCompanyExternalRef?: string;
  vendorCompanyExternalRef?: string;
  vendorPriceInr: string;
  clientPriceInr: string;
  currencyCode: "INR";
};

export type TmsIndentHandoffResult =
  | { ok: true; tmsIndentRef: string }
  | { ok: false; retryable: boolean; errorCode: string; message: string };

export interface TmsIntegrationAdapter {
  postAwardHandoff(body: AwardHandoffBody): Promise<TmsIndentHandoffResult>;
}

class HttpTmsAdapter implements TmsIntegrationAdapter {
  async postAwardHandoff(body: AwardHandoffBody): Promise<TmsIndentHandoffResult> {
    const result = await postAwardHandoff(body);
    if (!result.ok) {
      return {
        ok: false,
        retryable: result.error.retryable,
        errorCode: result.error.code ?? "TMS_ERROR",
        message: result.error.message,
      };
    }
    return {
      ok: true,
      tmsIndentRef:
        result.data.indentNumber ?? result.data.indentId ?? body.idempotencyKey,
    };
  }
}

class UnconfiguredTmsAdapter implements TmsIntegrationAdapter {
  async postAwardHandoff(): Promise<TmsIndentHandoffResult> {
    return {
      ok: false,
      retryable: false,
      errorCode: "TMS_NOT_CONFIGURED",
      message:
        "TMS integration credentials and endpoints are not configured for this environment.",
    };
  }
}

export function getTmsAdapter(): TmsIntegrationAdapter {
  if (getTmsIntegrationConfig()) {
    return new HttpTmsAdapter();
  }
  return new UnconfiguredTmsAdapter();
}
