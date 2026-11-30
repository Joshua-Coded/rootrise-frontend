// Extracts Africa from world-atlas into public/africa.geo.json for the countries map.
// Run once after changing the country list: node scripts/build-africa-map.mjs
import { readFileSync, writeFileSync } from "node:fs";
import countries from "i18n-iso-countries";
import { feature } from "topojson-client";

const AFRICA = [
  'DZ', 'AO', 'BJ', 'BW', 'BF', 'BI', 'CV', 'CM', 'CF', 'TD', 'KM', 'CG', 'CD', 'CI', 'DJ', 'EG', 'GQ', 'ER', 'SZ', 'ET',
  'GA', 'GM', 'GH', 'GN', 'GW', 'KE', 'LS', 'LR', 'LY', 'MG', 'MW', 'ML', 'MR', 'MU', 'MA', 'MZ', 'NA', 'NE', 'NG', 'RW',
  'ST', 'SN', 'SC', 'SL', 'SO', 'ZA', 'SS', 'SD', 'TZ', 'TG', 'TN', 'UG', 'ZM', 'ZW',
];
// Drawn as land for a complete outline, but not one of the 54 selectable countries
const CONTEXT = ['EH', 'Somaliland'];

const topology = JSON.parse(readFileSync('node_modules/world-atlas/countries-50m.json', 'utf8'));
const world = feature(topology, topology.objects.countries);

const numericToAlpha2 = new Map(AFRICA.map((code) => [countries.alpha2ToNumeric(code), code]));
const contextNumeric = new Set(CONTEXT.map((code) => countries.alpha2ToNumeric(code)).filter(Boolean));

const round = (value) => Math.round(value * 100) / 100;
const roundCoords = (coords) => (typeof coords[0] === 'number' ? [round(coords[0]), round(coords[1])] : coords.map(roundCoords));

const features = world.features
  .filter((f) => numericToAlpha2.has(f.id) || contextNumeric.has(f.id) || CONTEXT.includes(f.properties.name))
  .map((f) => ({
    type: 'Feature',
    properties: { code: numericToAlpha2.get(f.id) ?? null, name: f.properties.name },
    geometry: { type: f.geometry.type, coordinates: roundCoords(f.geometry.coordinates) },
  }));

const found = new Set(features.map((f) => f.properties.code).filter(Boolean));
const missing = AFRICA.filter((code) => !found.has(code));
writeFileSync('public/africa.geo.json', JSON.stringify({ type: 'FeatureCollection', features }));
console.log(`Wrote ${features.length} features (${found.size} of ${AFRICA.length} countries)${missing.length ? `; not in the atlas: ${missing.join(', ')}` : ''}`);
