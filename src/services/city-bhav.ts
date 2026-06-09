export function resolveCityBhavValue(baseValue: number | null, cityAddon: number): number | null {
  if (baseValue === null) {
    return null;
  }
  return baseValue + cityAddon;
}
