import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { selectCity } from './city.js';
import { BRAND } from './brand.js';
import { DEFAULT_CRITERIA, matchSociety } from './filters.js';

const read = (file) => JSON.parse(readFileSync(new URL(`../public/data/${file}`, import.meta.url), 'utf8'));

it('starts in Faisalabad and respects explicit Lahore links', () => {
  const cities = { lahore: {}, faisalabad: {} };
  expect(selectCity(cities, null)).toBe('faisalabad');
  expect(selectCity(cities, 'unknown')).toBe('faisalabad');
  expect(selectCity(cities, 'lahore')).toBe('lahore');
  expect(selectCity({ lahore: {} }, null)).toBe('lahore');
});

it('offers both cities with matching map and card data', () => {
  const cities = read('cities.json');
  expect(cities).toMatchObject({ lahore: { name: 'Lahore' }, faisalabad: { name: 'Faisalabad' } });
  for (const [id, { name }] of Object.entries(cities)) {
    const { city, societies } = read(`${id}.json`);
    expect(city).toMatchObject({ id, name });
    expect(BRAND.tagline(name)).toContain(name);
    const details = read(`${id}-details.json`);
    const markers = new Set(read(`${id}-shapes.geojson`).features.map((f) => f.properties.sid));
    expect(societies.length).toBeGreaterThan(0);
    expect(societies.every((s) => details[s.id] && markers.has(s.id))).toBe(true);
  }
});

it.each(['rent', 'buy'])('has searchable Faisalabad %s listings', (mode) => {
  const { city, societies } = read('faisalabad.json');
  const criteria = { ...DEFAULT_CRITERIA, mode, kinds: city.locale.default_kinds, bhk: [3] };
  expect(societies.some((s) => s.prices[3]?.[mode] && matchSociety(s, criteria) === 'match')).toBe(true);
});

it('keeps unpriced mapped areas out of budget matches', () => {
  const { societies } = read('faisalabad.json');
  const area = societies.find((s) => !s.sale_count && !s.rent_count);
  expect(matchSociety(area, { ...DEFAULT_CRITERIA, kinds: ['society'], maxPrice: 10000000 })).toBe('unknown');
});
