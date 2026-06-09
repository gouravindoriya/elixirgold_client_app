import { useEffect, useMemo, useRef, useState } from 'react';

import { siteConfig } from '@/config/site-config';
import { resolveCityBhavValue } from '@/services/city-bhav';
import {
    fetchCarousel,
    fetchCities,
    fetchCommodityRates,
    type CityOption,
    type CommodityDashboardRate,
    type CommodityMapping,
    type StreamRate,
} from '@/services/home-api';
import { buildRateCards } from '@/services/home-data';
import { parseStreamData } from '@/services/stream-parser';

function findPreferredCity(cities: CityOption[]): string {
  if (cities.length === 0) {
    return '';
  }
  const indore = cities.find((city) => city.cityName.toLowerCase() === 'indore');
  return indore?._id ?? cities[0]._id;
}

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

export function useHomeData() {
  const [rates, setRates] = useState<StreamRate[]>([]);
  const [cities, setCities] = useState<CityOption[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(true);
  const [selectedCityId, setSelectedCityId] = useState('');
  const [commodityRates, setCommodityRates] = useState<CommodityDashboardRate[]>([]);
  const [commodityMapping, setCommodityMapping] = useState<CommodityMapping>(siteConfig.commodityMapping);
  const [carouselImages, setCarouselImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [cityError, setCityError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const activeRequestRef = useRef<AbortController | null>(null);
  const didFetchCarouselRef = useRef(false);

  useEffect(() => {
    const controller = new AbortController();

    fetchCities(controller.signal)
      .then((payload) => {
        setCities(payload);
        setSelectedCityId(findPreferredCity(payload));
        setCityError(null);
      })
      .catch((err: unknown) => {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setCityError(err instanceof Error ? err.message : 'Unable to fetch cities');
        }
      })
      .finally(() => {
        setCitiesLoading(false);
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchCommodityRates(controller.signal)
      .then((payload) => {
        setCommodityRates(payload.rates);
        setCommodityMapping(payload.mapping);
      })
      .catch(() => {
        // Keep defaults if commodities endpoint fails.
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    // Prevent double-fetch in StrictMode development
    if (didFetchCarouselRef.current) {
      return;
    }
    didFetchCarouselRef.current = true;

    const controller = new AbortController();

    fetchCarousel(controller.signal)
      .then((images) => {

        setCarouselImages(images);
      })
      .catch((err) => {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          console.error('[useHomeData] Carousel fetch failed:', err);
        }
        setCarouselImages([]);
      });

    return () => controller.abort();
  }, []);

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
        if (err instanceof DOMException && err.name === 'AbortError') {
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

  const selectedCity = useMemo(
    () => cities.find((city) => city._id === selectedCityId),
    [cities, selectedCityId]
  );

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

  return {
    rateCards,
    cities,
    citiesLoading,
    selectedCityId,
    setSelectedCityId,
    error,
    cityError,
    lastUpdated,
    carouselImages,
    selectedCityGoldBhav: selectedCityGoldRaw,
    selectedCitySilverBhav: selectedCitySilverRaw,
    rates,
  };
}
