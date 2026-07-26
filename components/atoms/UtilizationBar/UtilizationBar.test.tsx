import { render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { UtilizationBar } from "./UtilizationBar";

const makeResponse = (markets: object[]) =>
  Promise.resolve({
    ok: true,
    json: async () => ({ markets, timestamp: "2026-01-01T00:00:00Z", source: "test" }),
  } as Response);

describe("UtilizationBar", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows loading state initially", () => {
    vi.mocked(global.fetch).mockImplementation(() => new Promise<Response>(() => {}));
    render(<UtilizationBar asset="XLM" />);
    expect(screen.getByTestId("utilization-loading-XLM")).toBeInTheDocument();
  });

  it("renders 0.0% when utilization is 0", async () => {
    vi.mocked(global.fetch).mockResolvedValue(
      makeResponse([{ asset: "XLM", utilization: 0 }]) as unknown as Response
    );
    render(<UtilizationBar asset="XLM" />);
    await waitFor(() => expect(screen.getByText("0.0%")).toBeInTheDocument());
  });

  it("clamps utilization above 1 to 100%", async () => {
    vi.mocked(global.fetch).mockResolvedValue(
      makeResponse([{ asset: "XLM", utilization: 1.5 }]) as unknown as Response
    );
    render(<UtilizationBar asset="XLM" />);
    await waitFor(() => expect(screen.getByText("100.0%")).toBeInTheDocument());
  });

  it("renders correct percentage for a mid-range value", async () => {
    vi.mocked(global.fetch).mockResolvedValue(
      makeResponse([{ asset: "XLM", utilization: 0.456 }]) as unknown as Response
    );
    render(<UtilizationBar asset="XLM" />);
    await waitFor(() => expect(screen.getByText("45.6%")).toBeInTheDocument());
  });

  it("shows N/A when the asset is missing from the response", async () => {
    vi.mocked(global.fetch).mockResolvedValue(
      makeResponse([]) as unknown as Response
    );
    render(<UtilizationBar asset="XLM" />);
    await waitFor(() => {
      expect(screen.getByTestId("utilization-missing-XLM")).toBeInTheDocument();
      expect(screen.getByText("N/A")).toBeInTheDocument();
    });
  });
});
