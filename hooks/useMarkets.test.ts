import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";

const MARKETS_RESPONSE = {
  markets: [
    { asset: "USDC", supplyApr: 5.2, borrowApr: 7.8, utilization: 0.65, totalSupply: 10_000_000, totalBorrow: 6_500_000 },
    { asset: "XLM",  supplyApr: 8.5, borrowApr: 12.0, utilization: 0.71, totalSupply: 2_500_000, totalBorrow: 1_775_000 },
  ],
  timestamp: "2026-01-01T00:00:00.000Z",
  source: "test",
};

describe("useMarkets", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns null while loading then populates with market data", async () => {
    vi.mocked(global.fetch).mockResolvedValueOnce({
      ok: true,
      json: async () => MARKETS_RESPONSE,
    } as Response);

    const { useMarkets } = await import("./useMarkets");
    const { result } = renderHook(() => useMarkets());

    expect(result.current).toBeNull();

    await waitFor(() => {
      expect(result.current).not.toBeNull();
    });

    expect(result.current).toHaveLength(2);
    expect(result.current![0].asset).toBe("USDC");
  });

  it("concurrent mounts issue a single network request", async () => {
    vi.mocked(global.fetch).mockResolvedValue({
      ok: true,
      json: async () => MARKETS_RESPONSE,
    } as Response);

    const { useMarkets } = await import("./useMarkets");

    const { result: a } = renderHook(() => useMarkets());
    const { result: b } = renderHook(() => useMarkets());
    const { result: c } = renderHook(() => useMarkets());

    await waitFor(() => {
      expect(a.current).not.toBeNull();
      expect(b.current).not.toBeNull();
      expect(c.current).not.toBeNull();
    });

    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("returns null and leaves state intact when fetch fails", async () => {
    vi.mocked(global.fetch).mockRejectedValueOnce(new Error("Network error"));

    const { useMarkets } = await import("./useMarkets");
    const { result } = renderHook(() => useMarkets());

    // Give it time to settle
    await new Promise((r) => setTimeout(r, 50));

    expect(result.current).toBeNull();
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });
});
