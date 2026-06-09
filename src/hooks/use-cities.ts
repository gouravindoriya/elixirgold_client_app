import { fetchCities, type CityOption } from '@/services/home-api';
import { useEffect, useState } from 'react';

function findPreferredCity(cities: CityOption[]): string {
  if (cities.length === 0) {
    return '';
  }
  const indore = cities.find((city) => city.cityName.toLowerCase() === 'indore');
  return indore?._id ?? cities[0]._id;
}

export function useCities() {
  const [cities, setCities] = useState<CityOption[]>([]);
  const [selectedCityId, setSelectedCityId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchCities(controller.signal)
      .then((payload) => {
        setCities(payload);
        setSelectedCityId(findPreferredCity(payload));
        setError(null);
      })
      .catch((err: unknown) => {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          const message = err instanceof Error ? err.message : 'Unable to fetch cities';
          console.error('[useCities] Error:', message);
          setError(message);
        }
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return {
    cities,
    selectedCityId,
    setSelectedCityId,
    loading,
    error,
  };
}
