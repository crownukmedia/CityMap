export const DEFAULT_CITY = 'faisalabad';

export function selectCity(cities, requested) {
  if (requested && Object.hasOwn(cities, requested)) return requested;
  return Object.hasOwn(cities, DEFAULT_CITY) ? DEFAULT_CITY : Object.keys(cities)[0];
}
