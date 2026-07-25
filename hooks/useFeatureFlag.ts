"use client";

import { useState, useEffect } from "react";

const FAILURE_TTL_MS = 30_000; // retry after 30 s on failure

const cache = new Map<string, Record<string, boolean>>();
let fetchPromise: Promise<void> | null = null;
let failedAt: number | null = null;

function isCacheValid() {
  if (!cache.has("__all__")) return false;
  if (failedAt !== null) return Date.now() - failedAt < FAILURE_TTL_MS;
  return true;
}

export function useFeatureFlag(name: string, defaultValue = false): boolean {
  const [flags, setFlags] = useState<Record<string, boolean>>(() => {
    return isCacheValid() ? (cache.get("__all__") ?? {}) : {};
  });

  useEffect(() => {
    if (isCacheValid()) return;

    if (!fetchPromise) {
      fetchPromise = fetch("/api/feature-flags")
        .then((res) => {
          if (!res.ok) throw new Error("Failed to fetch feature flags");
          return res.json() as Promise<Record<string, boolean>>;
        })
        .then((data) => {
          failedAt = null;
          cache.set("__all__", data);
        })
        .catch(() => {
          failedAt = Date.now();
          cache.delete("__all__");
        })
        .finally(() => {
          fetchPromise = null;
        });
    }

    let cancelled = false;

    fetchPromise.then(() => {
      if (cancelled) return;
      setFlags(cache.get("__all__") ?? {});
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (name in flags) {
    return flags[name];
  }

  return defaultValue;
}
