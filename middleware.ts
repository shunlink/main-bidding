import { NextRequest, NextResponse } from "next/server";

function resolveBiddingOrigin(): string | null {
  const raw =
    process.env.BIDDING_DEV_URL ??
    process.env.BIDDING_SERVICE_URL ??
    (process.env.NODE_ENV === "development" ? "http://localhost:3002" : null);
  if (!raw) {
    return null;
  }
  return raw.replace(/\/$/, "");
}

/** Proxy /bidding to the bidding Next app (runtime env — works with start:with-bidding). */
export function middleware(request: NextRequest) {
  const origin = resolveBiddingOrigin();
  if (!origin) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;
  if (pathname !== "/bidding" && !pathname.startsWith("/bidding/")) {
    return NextResponse.next();
  }

  const destination = new URL(`${pathname}${search}`, origin);
  return NextResponse.rewrite(destination);
}

export const config = {
  matcher: ["/bidding", "/bidding/:path*"],
};
