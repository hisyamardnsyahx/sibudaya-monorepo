import { NextResponse } from "next/server";
import { getApiBaseCandidates } from "@/app/lib/api-config";

export async function GET() {
  const apiBases = getApiBaseCandidates({ includeInternal: true });

  for (const base of apiBases) {
    const authUrl = `${base}/auth/google`;

    try {
      const probe = await fetch(authUrl, {
        method: "GET",
        redirect: "manual",
      });

      const isRedirect = probe.status >= 300 && probe.status < 400;
      const locationHeader = probe.headers.get("location");

      if (isRedirect && locationHeader) {
        return NextResponse.redirect(locationHeader, 302);
      }

      if (probe.ok) {
        return NextResponse.redirect(authUrl, 302);
      }
    } catch {
      // Try next backend candidate.
    }
  }

  return NextResponse.json(
    {
      statusCode: 503,
      message: "Backend auth service tidak tersedia di seluruh fallback port.",
    },
    { status: 503 },
  );
}
