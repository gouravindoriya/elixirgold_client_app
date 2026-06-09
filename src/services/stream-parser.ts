import type { StreamRate } from '@/services/home-api';

function toNumber(value: string | undefined): number | null {
  if (!value) {
    return null;
  }
  const sanitized = value.replace(/,/g, '').trim();
  if (!sanitized) {
    return null;
  }
  const parsed = Number.parseFloat(sanitized);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseJsonRates(text: string): StreamRate[] | null {
  try {
    const data = JSON.parse(text) as unknown;
    if (!Array.isArray(data)) {
      return null;
    }

    return data
      .map((item): StreamRate | null => {
        if (!item || typeof item !== 'object') {
          return null;
        }
        const row = item as Record<string, unknown>;
        const id = String(row.id ?? row.ID ?? row.instrumentId ?? '').trim();
        const label = String(row.label ?? row.name ?? row.instrument ?? '').trim();

        if (!id && !label) {
          return null;
        }

        return {
          id,
          label,
          buy: toNumber(String(row.buy ?? row.bid ?? row.ltp ?? '')),
          sell: toNumber(String(row.sell ?? row.ask ?? row.offer ?? '')),
        };
      })
      .filter((rate): rate is StreamRate => Boolean(rate));
  } catch {
    return null;
  }
}

export function parseStreamData(text: string): StreamRate[] {
  const jsonParsed = parseJsonRates(text);
  if (jsonParsed && jsonParsed.length > 0) {
    return jsonParsed;
  }

  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line): StreamRate | null => {
      const fields = line.split(/\t+|\|+|,+|\s{2,}/).map((field) => field.trim());
      if (fields.length < 2) {
        return null;
      }
      const [id, label, buy, sell] = fields;
      return {
        id: id ?? '',
        label: label ?? '',
        buy: toNumber(buy),
        sell: toNumber(sell),
      };
    })
    .filter((rate): rate is StreamRate => Boolean(rate));
}
