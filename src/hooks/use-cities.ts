import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { fetchCities, type CityOption } from '@/services/home-api';
import { useEffect, useState } from 'react';

const SELECTED_CITY_KEY = 'goldberry.selected-city-id';

function findPreferredCity(cities: CityOption[]): string {
  if (cities.length === 0) {
    return '';
  }
  const indore = cities.find((city) => city.cityName.toLowerCase() === 'indore');
  return indore?._id ?? cities[0]._id;
}

async function getStoredCityId(): Promise<string | null> {
  if (Platform.OS === 'web') {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(SELECTED_CITY_KEY);
  }

  return SecureStore.getItemAsync(SELECTED_CITY_KEY);
}

async function storeCityId(cityId: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(SELECTED_CITY_KEY, cityId);
    }
    return;
  }

  await SecureStore.setItemAsync(SELECTED_CITY_KEY, cityId);
}

export function useCities() {
  const [cities, setCities] = useState<CityOption[]>([]);
  const [selectedCityId, setSelectedCityId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchCities(controller.signal)
      .then(async (payload) => {
        setCities(payload);
        const storedCityId = await getStoredCityId();
        const preferredCityId = payload.some((city) => city._id === storedCityId)
          ? storedCityId
          : findPreferredCity(payload);
        setSelectedCityId(preferredCityId);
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

  const updateSelectedCityId = (cityId: string) => {
    setSelectedCityId(cityId);
    void storeCityId(cityId).catch((err: unknown) => {
      console.error('[useCities] Unable to save selected city:', err);
    });
  };

  return {
    cities,
    selectedCityId,
    setSelectedCityId: updateSelectedCityId,
    loading,
    error,
  };
}
