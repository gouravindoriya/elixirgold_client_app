import { siteConfig } from '@/config/site-config';

export interface CarouselImagePayload {
  imageData?: string;
  image?: string;
  imageUrl?: string;
  url?: string;
}

type CarouselResponse = {
  images?: Array<CarouselImagePayload | string>;
  data?: Array<CarouselImagePayload | string>;
  result?: Array<CarouselImagePayload | string>;
};

function normalizeCarouselImage(item: CarouselImagePayload | string): string | null {
  if (typeof item === 'string') {
    const value = item.trim();
    return value.length > 0 ? value : null;
  }

  const candidate = item.imageData ?? item.image ?? item.imageUrl ?? item.url;
  if (typeof candidate !== 'string') {
    return null;
  }

  const value = candidate.trim();
  return value.length > 0 ? value : null;
}

export async function fetchCarouselImages(signal?: AbortSignal): Promise<string[]> {
  const response = await fetch(siteConfig.api.carouselUrl, { signal });
  if (!response.ok) {
    throw new Error(`Carousel request failed with status ${response.status}`);
  }

  const payload = (await response.json()) as CarouselResponse | Array<CarouselImagePayload | string>;

  const source = Array.isArray(payload)
    ? payload
    : payload.images ?? payload.data ?? payload.result ?? [];

  return source
    .map(normalizeCarouselImage)
    .filter((value): value is string => Boolean(value));
}
