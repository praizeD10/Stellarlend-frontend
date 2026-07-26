import { useMarkets } from "./useMarkets";

export interface UseMarketRatesResult {
  rate: number | null;
  isLoading: boolean;
  error: string | null;
  lastUpdated: string | null;
  source: string | null;
}

export function useMarketRates(asset?: string | null): UseMarketRatesResult {
  const markets = useMarkets();

  const normalizedAsset = asset?.trim().toUpperCase() ?? null;

  if (!normalizedAsset) {
    return { rate: null, isLoading: false, error: null, lastUpdated: null, source: null };
  }

  if (markets === null) {
    return { rate: null, isLoading: true, error: null, lastUpdated: null, source: null };
  }

  const market = markets.find((m) => m.asset.toUpperCase() === normalizedAsset);

  if (!market || typeof market.borrowApr !== "number") {
    return {
      rate: null,
      isLoading: false,
      error: `No borrow rate available for ${normalizedAsset}`,
      lastUpdated: null,
      source: null,
    };
  }

  return { rate: market.borrowApr, isLoading: false, error: null, lastUpdated: null, source: null };
}
