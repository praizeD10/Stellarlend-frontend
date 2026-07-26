"use client";

import { useState, useEffect } from "react";
import type { AssetMarket, MarketsResponse } from "@/lib/markets/types";

// Module-level cache shared across all hook instances
let cache: AssetMarket[] | null = null;
let fetchPromise: Promise<void> | null = null;
let listeners: Array<() => void> = [];

function notify() {
  listeners.forEach((l) => l());
}

function fetchAllMarkets() {
  if (fetchPromise) return fetchPromise;

  fetchPromise = fetch("/api/markets")
    .then((res) => {
      if (!res.ok) throw new Error("Failed to fetch markets");
      return res.json() as Promise<MarketsResponse>;
    })
    .then((data) => {
      cache = data.markets;
      notify();
    })
    .catch(() => {
      // leave cache as-is; components stay with previous data or null
    })
    .finally(() => {
      fetchPromise = null;
    });

  return fetchPromise;
}

export function useMarkets(): AssetMarket[] | null {
  const [markets, setMarkets] = useState<AssetMarket[] | null>(cache);

  useEffect(() => {
    // Already populated — nothing to do
    if (cache !== null) {
      setMarkets(cache);
      return;
    }

    let cancelled = false;

    const listener = () => {
      if (!cancelled) setMarkets(cache);
    };

    listeners.push(listener);
    fetchAllMarkets();

    return () => {
      cancelled = true;
      listeners = listeners.filter((l) => l !== listener);
    };
  }, []);

  return markets;
}

// Test helper — lets tests reset the module-level state between runs
export function _resetMarketsCache() {
  cache = null;
  fetchPromise = null;
  listeners = [];
}
