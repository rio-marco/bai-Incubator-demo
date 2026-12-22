import { getCountries, getCountryCallingCode, type CountryCode } from "libphonenumber-js";

export type CountryOption = {
  code: string; // ISO alpha-2
  name: string;
  dialCode: string; // e.g. +1
};

let cached: CountryOption[] | null = null;

export function getCountryOptions(): CountryOption[] {
  if (cached) return cached;

  const displayNames =
    typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function"
      ? new Intl.DisplayNames(["en"], { type: "region" })
      : null;

  cached = getCountries()
    .map((code) => {
      let name: string = code;
      try {
        name = displayNames?.of(code) ?? code;
      } catch {
        name = code;
      }
      const cc = code as CountryCode;
      return {
        code,
        name,
        dialCode: `+${getCountryCallingCode(cc)}`,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return cached;
}

export function getCountryByCode(code: string): CountryOption | undefined {
  const normalized = code.trim().toUpperCase();
  return getCountryOptions().find((country) => country.code === normalized);
}

export function getCountryByName(name: string): CountryOption | undefined {
  const normalized = name.trim().toLowerCase();
  return getCountryOptions().find((country) => country.name.toLowerCase() === normalized);
}
