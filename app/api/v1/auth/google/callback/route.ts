import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getApiBaseCandidates, getPrimaryApiBase } from "@/app/lib/api-config";

function getBackendCallbackUrl(request: NextRequest): URL {
  const apiBaseCandidates = getApiBaseCandidates({ includeInternal: true });

  const firstNonLoopBase =
    apiBaseCandidates.find((base) => {
      const target = new URL("/auth/google/callback", base);
      return !(target.origin === request.nextUrl.origin && target.pathname === request.nextUrl.pathname);
    }) ?? getPrimaryApiBase();

  const target = new URL("/auth/google/callback", firstNonLoopBase);

  request.nextUrl.searchParams.forEach((value, key) => {
    target.searchParams.set(key, value);
  });

  return target;
}

export function GET(request: NextRequest) {
  const target = getBackendCallbackUrl(request);
  return NextResponse.redirect(target, 302);
}
