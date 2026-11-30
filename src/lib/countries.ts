import { CountryCode, getCountries, getCountryCallingCode, isValidPhoneNumber, parsePhoneNumberFromString } from "libphonenumber-js";

// lib/countries.ts - the 54 African countries RootRise serves, plus helpers for any country.
// Kept in step with rootrise_backend/src/common/countries.ts.

export const AFRICAN_COUNTRIES: Record<string, { currency: string; region: Region }> = {
  DZ: { currency: 'DZD', region: 'North' }, EG: { currency: 'EGP', region: 'North' }, LY: { currency: 'LYD', region: 'North' },
  MA: { currency: 'MAD', region: 'North' }, SD: { currency: 'SDG', region: 'North' }, TN: { currency: 'TND', region: 'North' },
  BJ: { currency: 'XOF', region: 'West' }, BF: { currency: 'XOF', region: 'West' }, CV: { currency: 'CVE', region: 'West' },
  CI: { currency: 'XOF', region: 'West' }, GM: { currency: 'GMD', region: 'West' }, GH: { currency: 'GHS', region: 'West' },
  GN: { currency: 'GNF', region: 'West' }, GW: { currency: 'XOF', region: 'West' }, LR: { currency: 'LRD', region: 'West' },
  ML: { currency: 'XOF', region: 'West' }, MR: { currency: 'MRU', region: 'West' }, NE: { currency: 'XOF', region: 'West' },
  NG: { currency: 'NGN', region: 'West' }, SN: { currency: 'XOF', region: 'West' }, SL: { currency: 'SLE', region: 'West' },
  TG: { currency: 'XOF', region: 'West' },
  AO: { currency: 'AOA', region: 'Central' }, CM: { currency: 'XAF', region: 'Central' }, CF: { currency: 'XAF', region: 'Central' },
  TD: { currency: 'XAF', region: 'Central' }, CG: { currency: 'XAF', region: 'Central' }, CD: { currency: 'CDF', region: 'Central' },
  GQ: { currency: 'XAF', region: 'Central' }, GA: { currency: 'XAF', region: 'Central' }, ST: { currency: 'STN', region: 'Central' },
  BI: { currency: 'BIF', region: 'East' }, KM: { currency: 'KMF', region: 'East' }, DJ: { currency: 'DJF', region: 'East' },
  ER: { currency: 'ERN', region: 'East' }, ET: { currency: 'ETB', region: 'East' }, KE: { currency: 'KES', region: 'East' },
  MG: { currency: 'MGA', region: 'East' }, MW: { currency: 'MWK', region: 'East' }, MU: { currency: 'MUR', region: 'East' },
  MZ: { currency: 'MZN', region: 'East' }, RW: { currency: 'RWF', region: 'East' }, SC: { currency: 'SCR', region: 'East' },
  SO: { currency: 'SOS', region: 'East' }, SS: { currency: 'SSP', region: 'East' }, TZ: { currency: 'TZS', region: 'East' },
  UG: { currency: 'UGX', region: 'East' }, ZM: { currency: 'ZMW', region: 'East' }, ZW: { currency: 'USD', region: 'East' },
  BW: { currency: 'BWP', region: 'Southern' }, SZ: { currency: 'SZL', region: 'Southern' }, LS: { currency: 'LSL', region: 'Southern' },
  NA: { currency: 'NAD', region: 'Southern' }, ZA: { currency: 'ZAR', region: 'Southern' },
};

export type Region = 'North' | 'West' | 'Central' | 'East' | 'Southern';
export const REGIONS: Region[] = ['East', 'West', 'Southern', 'Central', 'North'];

export const AFRICAN_CODES = Object.keys(AFRICAN_COUNTRIES);
export const isAfrican = (code?: string | null) => Boolean(code && AFRICAN_COUNTRIES[code]);

const regionNames = typeof Intl !== 'undefined' ? new Intl.DisplayNames(['en'], { type: 'region' }) : null;
export const countryName = (code: string) => {
  try {
    return regionNames?.of(code) ?? code;
  } catch {
    return code;
  }
};

export const currencyFor = (code: string) => AFRICAN_COUNTRIES[code]?.currency ?? 'USD';

// Every country with a dialling code, for investors who can be anywhere
export const ALL_COUNTRY_CODES = (getCountries() as string[]).filter((code) => code.length === 2);

export const callingCode = (code: string) => {
  try {
    return `+${getCountryCallingCode(code as CountryCode)}`;
  } catch {
    return '';
  }
};

// Joins a dialling code and a number typed the local way ("0712 345 678") into E.164 ("+254712345678")
export const toE164 = (code: string, local: string) => {
  const digits = local.replace(/\D/g, '').replace(/^0+/, '');
  return digits ? `${callingCode(code)}${digits}` : '';
};

export const isValidFor = (code: string, e164: string) => {
  try {
    return isValidPhoneNumber(e164, code as CountryCode) && parsePhoneNumberFromString(e164)?.country === code;
  } catch {
    return false;
  }
};

// Shows "+254 712 345 678" for a stored E.164 number
export const formatPhone = (e164: string) => parsePhoneNumberFromString(e164)?.formatInternational() ?? e164;
