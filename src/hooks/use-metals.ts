import { useEffect, useState } from 'react';

import { fetchMetals, type MetalPrice } from '@/services/home-api';

export function useMetals() {
  const [metals, setMetals] = useState<MetalPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchMetals(controller.signal)
      .then((data) => {
        setMetals(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }

        setMetals([]);
        setError(err instanceof Error ? err.message : 'Failed to load metals');
      })
      .finally(() => {
        setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return { metals, loading, error };
}