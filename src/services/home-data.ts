import type { CityOption } from '@/services/home-api';

export function formatValue(value: number | null): string {
  if (value === null || Number.isNaN(value)) {
    return '--';
  }
  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 2,
  }).format(value);
}

export type RateCard = {
  title: string;
  value: string;
  rawValue: number | null;
};

export function buildRateCards(args: {
  city: CityOption | undefined;
  indianGoldRaw: number | null;
  indianSilverRaw: number | null;
  selectedCityGoldRaw: number | null;
  selectedCitySilverRaw: number | null;
}): RateCard[] {
  const { city, indianGoldRaw, indianSilverRaw, selectedCityGoldRaw, selectedCitySilverRaw } = args;

  return [
    {
      title: 'Gold Indian',
      value: `₹ ${formatValue(indianGoldRaw)}`,
      rawValue: indianGoldRaw,
    },
    {
      title: 'Silver Indian',
      value: `₹ ${formatValue(indianSilverRaw)}`,
      rawValue: indianSilverRaw,
    },
    {
      title: city ? `${city.cityName} Gold` : 'City Gold',
      value: `₹ ${formatValue(selectedCityGoldRaw)}`,
      rawValue: selectedCityGoldRaw,
    },
    {
      title: city ? `${city.cityName} Silver` : 'City Silver',
      value: `₹ ${formatValue(selectedCitySilverRaw)}`,
      rawValue: selectedCitySilverRaw,
    },
  ];
}
