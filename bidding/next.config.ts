import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectDir = path.dirname(fileURLToPath(import.meta.url));
loadEnvConfig(projectDir);

const rawBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/bidding";
const basePath =
  rawBasePath === "" || rawBasePath === "/"
    ? ""
    : rawBasePath.startsWith("/")
      ? rawBasePath.replace(/\/$/, "")
      : `/${rawBasePath.replace(/\/$/, "")}`;

const nextConfig: NextConfig = {
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  poweredByHeader: false,
  outputFileTracingRoot: projectDir,
};

export default nextConfig;
