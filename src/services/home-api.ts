import { siteConfig } from '@/config/site-config';

export type CityOption = {
  _id: string;
  cityName: string;
  gold_price: number;
  silver_price: number;
};

export type CommodityDashboardRate = {
  id: number;
  name: string;
  buy: number | null;
};

export type CommodityMapping = {
  indianGoldId: number;
  indianSilverId: number;
};

export type CommodityPayload = {
  rates: CommodityDashboardRate[];
  mapping: CommodityMapping;
};

export type StreamRate = {
  id: string;
  label: string;
  buy: number | null;
  sell: number | null;
};

export type MetalPrice = {
  _id: string;
  metal_name: string;
  metal_price: number;
};

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}



function toNumber(value: unknown): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function normalizeCity(item: unknown): CityOption | null {
  if (!item || typeof item !== 'object') {
    return null;
  }

  const city = item as Record<string, unknown>;
  const id = String(city._id ?? city.id ?? '').trim();
  const cityName = String(city.cityName ?? city.city_name ?? city.name ?? '').trim();

  if (!id || !cityName) {
    return null;
  }

  return {
    _id: id,
    cityName,
    gold_price: toNumber(city.gold_price ?? city.goldPrice),
    silver_price: toNumber(city.silver_price ?? city.silverPrice),
  };
}

export async function fetchCities(signal?: AbortSignal): Promise<CityOption[]> {
  const data = await fetchJson<
    | {
        cities?: unknown[];
        data?: unknown[];
        result?: unknown[];
      }
    | unknown[]
  >(siteConfig.api.citiesUrl, signal);

  const source = Array.isArray(data) ? data : data.cities ?? data.data ?? data.result ?? [];
  return source.map(normalizeCity).filter((city): city is CityOption => Boolean(city));
}

export async function fetchCommodityRates(signal?: AbortSignal): Promise<CommodityPayload> {
  const data = await fetchJson<
    | {
        rates?: CommodityDashboardRate[];
        mapping?: Partial<CommodityMapping>;
      }
    | CommodityDashboardRate[]
  >(siteConfig.api.commoditiesUrl, signal);

  if (Array.isArray(data)) {
    return {
      rates: data,
      mapping: siteConfig.commodityMapping,
    };
  }

  return {
    rates: data.rates ?? [],
    mapping: {
      indianGoldId: data.mapping?.indianGoldId ?? siteConfig.commodityMapping.indianGoldId,
      indianSilverId: data.mapping?.indianSilverId ?? siteConfig.commodityMapping.indianSilverId,
    },
  };
}

export async function fetchCarousel(signal?: AbortSignal): Promise<string[]> {
  const data = await fetchJson<{ images?: string[] } | string[]>(siteConfig.api.carouselUrl, signal);
  if (Array.isArray(data)) {
    return data;
  }
  return data.images ?? [];
}

export async function fetchMetals(signal?: AbortSignal): Promise<MetalPrice[]> {
  const data = await fetchJson<{ metals?: unknown[] } | unknown[]>(`${siteConfig.apiBaseUrl}metals`, signal);
  const source = Array.isArray(data) ? data : data.metals ?? [];

  return source
    .map((item) => {
      if (!item || typeof item !== 'object') {
        return null;
      }

      const metal = item as Record<string, unknown>;
      const _id = String(metal._id ?? metal.id ?? '').trim();
      const metal_name = String(metal.metal_name ?? metal.metalName ?? metal.name ?? '').trim();
      const metal_price = Number(metal.metal_price ?? metal.metalPrice ?? 0);

      if (!_id || !metal_name) {
        return null;
      }

      return {
        _id,
        metal_name,
        metal_price: Number.isFinite(metal_price) ? metal_price : 0,
      };
    })
    .filter((metal): metal is MetalPrice => Boolean(metal));
}
