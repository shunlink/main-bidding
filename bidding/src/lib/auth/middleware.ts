import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { edgeAuthConfig } from "@/lib/auth/edge-config";

const { auth } = NextAuth(edgeAuthConfig);

const GUEST_ONLY = new Set([
  "/login",
  "/client",
  "/vendor",
  "/register",
  "/client/register",
  "/vendor/register",
  "/forgot-password",
]);

function normalizeBase(raw: string | undefined): string {
  if (!raw || raw === "/") return "";
  return raw.startsWith("/") ? raw.replace(/\/$/, "") : `/${raw.replace(/\/$/, "")}`;
}

/**
 * Path relative to the Next.js app (no basePath).
 * Collapses accidental `/bidding/bidding/...` prefixes from older redirects.
 */
function appPathname(pathname: string): string {
  const base = normalizeBase(process.env.NEXT_PUBLIC_BASE_PATH ?? "/bidding");
  let path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  while (base && (path === base || path.startsWith(`${base}/`))) {
    path = path === base ? "/" : path.slice(base.length) || "/";
  }
  return path;
}

export default auth((request) => {
  const rawPath = request.nextUrl.pathname;
  const path = appPathname(rawPath);
  const isLoggedIn = Boolean(request.auth?.user);
  const base = normalizeBase(process.env.NEXT_PUBLIC_BASE_PATH ?? "/bidding");

  // Repair doubled base-path URLs before anything else.
  if (base && rawPath.startsWith(`${base}${base}`)) {
    const url = request.nextUrl.clone();
    // NextURL.pathname is app-relative (without basePath).
    url.pathname = path;
    return NextResponse.redirect(url);
  }

  // Root is not a marketing landing — guests → login, members → dashboard.
  if (path === "/") {
    const url = request.nextUrl.clone();
    url.pathname = isLoggedIn ? "/dashboard" : "/client";
    return NextResponse.redirect(url);
  }

  if (isLoggedIn && GUEST_ONLY.has(path)) {
    const url = request.nextUrl.clone();
    if (path === "/vendor" || path === "/vendor/register") {
      url.pathname = "/vendor/dashboard";
    } else if (path === "/client" || path === "/client/register") {
      url.pathname = "/client/dashboard";
    } else {
      url.pathname = "/dashboard";
    }
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
});
