import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const makeResponse = (markets: object[]) => ({
  ok: true,
  json: async () => ({
    markets,
    timestamp: "2026-06-29T12:00:00.000Z",
    source: "test",
  }),
} as Response);

describe("useMarketRates", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reports a loading state before the request resolves", () => {
    vi.mocked(global.fetch).mockImplementation(() => new Promise<Response>(() => undefined));

    // Import fresh after resetModules so cache is empty
    const { useMarketRates } = require("./useMarketRates");
    const { result } = renderHook(() => useMarketRates("USDC"));

    expect(result.current.isLoading).toBe(true);
    expect(result.current.rate).toBeNull();
  });

  it("returns the borrow APR from the markets response", async () => {
    vi.mocked(global.fetch).mockResolvedValue(
      makeResponse([{ asset: "USDC", supplyApr: 5.5, borrowApr: 11.25, utilization: 0.5, totalSupply: 1000, totalBorrow: 500 }])
    );

    const { useMarketRates } = await import("./useMarketRates");
    const { result } = renderHook(() => useMarketRates("USDC"));

    await waitFor(() => expect(result.current.rate).toBe(11.25));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("reports an error when the asset is missing from the response", async () => {
    vi.mocked(global.fetch).mockResolvedValue(
      makeResponse([{ asset: "XLM", supplyApr: 5.5, borrowApr: 8.25, utilization: 0.5, totalSupply: 1000, totalBorrow: 500 }])
    );

    const { useMarketRates } = await import("./useMarketRates");
    const { result } = renderHook(() => useMarketRates("USDC"));

    await waitFor(() => expect(result.current.error).toBeTruthy());
    expect(result.current.rate).toBeNull();
    expect(result.current.isLoading).toBe(false);
  });

  it("preserves a zero borrow APR", async () => {
    vi.mocked(global.fetch).mockResolvedValue(
      makeResponse([{ asset: "USDC", supplyApr: 0, borrowApr: 0, utilization: 0, totalSupply: 0, totalBorrow: 0 }])
    );

    const { useMarketRates } = await import("./useMarketRates");
    const { result } = renderHook(() => useMarketRates("USDC"));

    await waitFor(() => expect(result.current.rate).toBe(0));
    expect(result.current.isLoading).toBe(false);
  });

  it("returns empty state when no asset is provided", async () => {
    const { useMarketRates } = await import("./useMarketRates");
    const { result } = renderHook(() => useMarketRates(null));

    expect(result.current).toEqual({
      rate: null,
      isLoading: false,
      error: null,
      lastUpdated: null,
      source: null,
    });
  });
});
