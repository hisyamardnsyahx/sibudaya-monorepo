"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { withBasePath } from "@/app/lib/base-path";

const VISIT_ENDPOINT = withBasePath("/api/v1/analytics/visit");
const VISITOR_ID_STORAGE_KEY = "sibudaya_visitor_id";

function createVisitorId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function getVisitorId() {
  if (typeof window === "undefined") return undefined;

  try {
    const existingVisitorId = window.localStorage.getItem(VISITOR_ID_STORAGE_KEY);
    if (existingVisitorId) return existingVisitorId;

    const visitorId = createVisitorId();
    window.localStorage.setItem(VISITOR_ID_STORAGE_KEY, visitorId);
    return visitorId;
  } catch {
    return createVisitorId();
  }
}

export function PageVisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;

    const visitorId = getVisitorId();
    const payload = JSON.stringify({
      path: pathname,
      ...(visitorId ? { visitor_id: visitorId } : {}),
    });

    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon(VISIT_ENDPOINT, blob)) return;
    }

    fetch(VISIT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    }).catch(() => {
      // Analytics must never block page rendering or navigation.
    });
  }, [pathname]);

  return null;
}
