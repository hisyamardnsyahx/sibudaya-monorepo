"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const VISIT_ENDPOINT = "/api/v1/analytics/visit";

export function PageVisitTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;

    const payload = JSON.stringify({ path: pathname });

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
