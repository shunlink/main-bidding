import { timingSafeEqual } from "node:crypto";

import { AppError } from "@/lib/security/errors";
import {
  getOutboxProcessorSecret,
  getTmsIntegrationConfig,
} from "@/lib/env";

function bearerMatches(request: Request, secret: string): boolean {
  const authHeader = request.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice("Bearer ".length)
    : "";
  const a = Buffer.from(token);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function assertOutboxProcessorRequest(request: Request): void {
  const processorSecret = getOutboxProcessorSecret();
  if (!processorSecret || !bearerMatches(request, processorSecret)) {
    throw new AppError("Unauthorized.", {
      statusCode: 401,
      code: "UNAUTHORIZED",
      expose: true,
    });
  }
}

function integrationSecretHeaderMatches(
  request: Request,
  secret: string,
): boolean {
  const header = request.headers.get("x-tms-integration-secret") ?? "";
  const a = Buffer.from(header);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function assertTmsIntegrationInboundRequest(request: Request): void {
  const config = getTmsIntegrationConfig();
  if (!config) {
    throw new AppError("TMS integration is not configured.", {
      statusCode: 503,
      code: "NOT_CONFIGURED",
      expose: true,
    });
  }
  if (!bearerMatches(request, config.secret)) {
    throw new AppError("Unauthorized.", {
      statusCode: 401,
      code: "UNAUTHORIZED",
      expose: true,
    });
  }
}

export function assertTmsIntegrationSecretHeader(request: Request): void {
  const config = getTmsIntegrationConfig();
  if (!config) {
    throw new AppError("TMS integration is not configured.", {
      statusCode: 503,
      code: "NOT_CONFIGURED",
      expose: true,
    });
  }
  if (!integrationSecretHeaderMatches(request, config.secret)) {
    throw new AppError("Unauthorized.", {
      statusCode: 401,
      code: "UNAUTHORIZED",
      expose: true,
    });
  }
}
