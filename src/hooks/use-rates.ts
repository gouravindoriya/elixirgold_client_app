import { siteConfig } from '@/config/site-config';
import { resolveCityBhavValue } from '@/services/city-bhav';
import type { CityOption } from '@/services/home-api';
import { fetchCommodityRates, type CommodityDashboardRate, type CommodityMapping, type StreamRate } from '@/services/home-api';
import { buildRateCards, formatValue } from '@/services/home-data';
import { parseStreamData } from '@/services/stream-parser';
import { useEffect, useMemo, useRef, useState } from 'react';

function getMappedValue(rates: CommodityDashboardRate[], id: number): number | null {
  const row = rates.find((rate) => rate.id === id);
  return row?.buy ?? null;
}

function getStreamFallback(rates: StreamRate[], mapping: CommodityMapping): {
  gold: number | null;
  silver: number | null;
} {
  const byId = new Map(rates.map((rate) => [rate.id, rate]));

  const gold =
    byId.get(String(mapping.indianGoldId))?.buy ??
    rates.find((rate) => /gold/i.test(rate.label))?.buy ??
    null;

  const silver =
    byId.get(String(mapping.indianSilverId))?.buy ??
    rates.find((rate) => /silver/i.test(rate.label))?.buy ??
    null;

  return { gold, silver };
}

function findBcastBuy(rates: StreamRate[], id: string, labelPattern: RegExp): number | null {
  const byId = rates.find((rate) => rate.id.trim() === id);
  if (byId?.buy !== null && byId?.buy !== undefined) {
    return byId.buy;
  }
  return rates.find((rate) => labelPattern.test(rate.label))?.buy ?? null;
}

function isAbortError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'name' in err &&
    (err as { name?: string }).name === 'AbortError'
  );
}

interface RateCardsData {
  rateCards: ReturnType<typeof buildRateCards>;
  bcastRateCards: Array<{
    title: string;
    value: string;
    rawValue: number | null;
  }>;
  selectedCityGoldBhav: number | null;
  selectedCitySilverBhav: number | null;
  error: string | null;
  lastUpdated: Date | null;
}

export function useRates(selectedCity: CityOption | undefined): RateCardsData {
  const [rates, setRates] = useState<StreamRate[]>([]);
  const [commodityRates, setCommodityRates] = useState<CommodityDashboardRate[]>([]);
  const [commodityMapping, setCommodityMapping] = useState<CommodityMapping>(siteConfig.commodityMapping);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const activeRequestRef = useRef<AbortController | null>(null);

  // Fetch commodity rates once on mount
  useEffect(() => {
    const controller = new AbortController();

    fetchCommodityRates(controller.signal)
      .then((payload) => {

        setCommodityRates(payload.rates);
        setCommodityMapping(payload.mapping);
      })
      .catch((err) => {
        if (!isAbortError(err)) {
          console.error('[useRates] Commodity rates error:', err);
        }
      });

    return () => controller.abort();
  }, []);

  // Stream polling
  useEffect(() => {
    let isActive = true;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const pollStream = async () => {
      activeRequestRef.current?.abort();
      const requestController = new AbortController();
      activeRequestRef.current = requestController;

      try {
        const timestamp = Date.now();
        const response = await fetch(`${siteConfig.api.streamUrl}?_=${timestamp}`, {
          signal: requestController.signal,
        });

        if (!response.ok) {
          throw new Error(`Stream failed (${response.status})`);
        }

        const text = await response.text();
        const parsed = parseStreamData(text);

        if (!isActive) {
          return;
        }

        if (parsed.length > 0) {
          setRates(parsed);
          setLastUpdated(new Date());
          setError(null);
        }
      } catch (err: unknown) {
        if (!isActive) {
          return;
        }
        if (isAbortError(err)) {
          return;
        }
        setError(err instanceof Error ? err.message : 'Stream error');
      }
    };

    pollStream();
    intervalId = setInterval(pollStream, Math.max(siteConfig.api.refreshMs, 250));

    return () => {
      isActive = false;
      activeRequestRef.current?.abort();
      if (intervalId) {
        clearInterval(intervalId);
      }
    };
  }, []);

  // Compute bhav values
  const commodityBhav = useMemo(() => {
    const streamFallback = getStreamFallback(rates, commodityMapping);
    const mappedGold = getMappedValue(commodityRates, commodityMapping.indianGoldId);
    const mappedSilver = getMappedValue(commodityRates, commodityMapping.indianSilverId);

    return {
      indianGoldRaw: streamFallback.gold ?? mappedGold,
      indianSilverRaw: streamFallback.silver ?? mappedSilver,
    };
  }, [rates, commodityMapping, commodityRates]);

  const selectedCityGoldRaw = useMemo(
    () => resolveCityBhavValue(commodityBhav.indianGoldRaw, selectedCity?.gold_price ?? 0),
    [commodityBhav.indianGoldRaw, selectedCity?.gold_price]
  );

  const selectedCitySilverRaw = useMemo(
    () => resolveCityBhavValue(commodityBhav.indianSilverRaw, selectedCity?.silver_price ?? 0),
    [commodityBhav.indianSilverRaw, selectedCity?.silver_price]
  );

  const rateCards = useMemo(
    () =>
      buildRateCards({
        city: selectedCity,
        indianGoldRaw: commodityBhav.indianGoldRaw,
        indianSilverRaw: commodityBhav.indianSilverRaw,
        selectedCityGoldRaw,
        selectedCitySilverRaw,
      }),
    [selectedCity, commodityBhav.indianGoldRaw, commodityBhav.indianSilverRaw, selectedCityGoldRaw, selectedCitySilverRaw]
  );

  const bcastRateCards = useMemo(
    () => [
      {
        title: 'GOLD SPOT',
        rawValue: findBcastBuy(rates, '2750', /gold\s*comex|comex\s*gold/i),
        currency: '$',
      },
      {
        title: 'SILVER SPOT',
        rawValue: findBcastBuy(rates, '2751', /silver\s*comex|comex\s*silver/i),
        currency: '$',
      },
      {
        title: 'INR',
        rawValue: findBcastBuy(rates, '2752', /inr\s*ex|usd\s*inr|usdinr|doll(?:a|e)r/i),
        currency: '₹',
      },
    ].map((card) => ({
      title: card.title,
      rawValue: card.rawValue,
      value: `${card.currency} ${formatValue(card.rawValue)}`,
    })),
    [rates]
  );

  return {
    rateCards,
    bcastRateCards,
    selectedCityGoldBhav: selectedCityGoldRaw,
    selectedCitySilverBhav: selectedCitySilverRaw,
    error,
    lastUpdated,
  };
}
