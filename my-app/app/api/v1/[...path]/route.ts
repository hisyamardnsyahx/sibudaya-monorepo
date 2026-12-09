import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getPrimaryApiBase } from "@/app/lib/api-config";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "content-length",
  "host",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

type RouteContext = {
  params: Promise<{ path?: string[] }>;
};

async function proxyApiV1Request(request: NextRequest, context: RouteContext) {
  const { path = [] } = await context.params;
  const target = new URL(`${getPrimaryApiBase()}/${path.map(encodeURIComponent).join("/")}`);

  request.nextUrl.searchParams.forEach((value, key) => {
    target.searchParams.append(key, value);
  });

  const headers = new Headers(request.headers);
  HOP_BY_HOP_HEADERS.forEach((header) => headers.delete(header));
  headers.delete("accept-encoding");
  headers.delete("origin");
  headers.delete("referer");

  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.arrayBuffer();

  try {
    const upstream = await fetch(target, {
      method: request.method,
      headers,
      body,
      redirect: "manual",
    });

    const responseHeaders = new Headers();
    upstream.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (
        !HOP_BY_HOP_HEADERS.has(lowerKey) &&
        lowerKey !== "set-cookie" &&
        lowerKey !== "content-security-policy" &&
        lowerKey !== "strict-transport-security" &&
        lowerKey !== "x-frame-options"
      ) {
        responseHeaders.set(key, value);
      }
    });

    const setCookies = (
      upstream.headers as Headers & { getSetCookie?: () => string[] }
    ).getSetCookie?.();

    if (setCookies?.length) {
      setCookies.forEach((cookie) => responseHeaders.append("set-cookie", cookie));
    } else {
      const setCookie = upstream.headers.get("set-cookie");
      if (setCookie) responseHeaders.append("set-cookie", setCookie);
    }

    return new NextResponse(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown proxy error";
    return NextResponse.json(
      {
        statusCode: 502,
        message: "Gagal meneruskan request ke backend.",
        target: target.toString(),
        error: message,
      },
      { status: 502 },
    );
  }
}

export const GET = proxyApiV1Request;
export const POST = proxyApiV1Request;
export const PATCH = proxyApiV1Request;
export const PUT = proxyApiV1Request;
export const DELETE = proxyApiV1Request;
