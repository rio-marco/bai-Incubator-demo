import { parsePhoneNumberFromString, validatePhoneNumberLength, type CountryCode } from "libphonenumber-js/max";
import { Metadata } from "libphonenumber-js/core";
import maxMetadata from "libphonenumber-js/metadata.max.json";

type MetadataWithTypes = Metadata & {
  type(type: string): { possibleLengths(): number[] } | undefined;
  possibleLengths(): number[];
};

const maxLengthCache = new Map<string, number>();

export function getMaxNationalNumberLength(countryCode: string): number {
  const cc = countryCode.trim().toUpperCase();
  if (!cc) return 15;
  const cached = maxLengthCache.get(cc);
  if (cached) return cached;

  const metadata = new Metadata(maxMetadata) as MetadataWithTypes;
  try {
    metadata.selectNumberingPlan(cc as CountryCode);
    const standardLengths = ["FIXED_LINE", "MOBILE"].flatMap(
      (type) => metadata.type(type)?.possibleLengths() ?? [],
    );
    const lengths = standardLengths.length > 0 ? standardLengths : metadata.possibleLengths();
    const resolved = lengths.length > 0 ? Math.max(...lengths) : 15;
    maxLengthCache.set(cc, resolved);
    return resolved;
  } catch {
    maxLengthCache.set(cc, 15);
    return 15;
  }
}

export function sanitizeNationalNumberInput(value: string): string {
  return value.replace(/\D+/g, "");
}

export function validateNationalPhoneForCountry(
  nationalNumber: string,
  countryCode: string,
  dialCode: string,
): { error: string } | { normalizedPhone: string; normalizedDialCode: string; countryCode: CountryCode } {
  const digits = sanitizeNationalNumberInput(nationalNumber);
  const cc = countryCode.trim().toUpperCase() as CountryCode;
  const expectedDial = dialCode.trim();

  if (!cc) return { error: "Select a country for the phone number." };
  if (!expectedDial) return { error: "Select a dial code." };
  if (!digits) return { error: "Enter a phone number." };
  if (digits !== nationalNumber) {
    return { error: "Phone number may contain digits only." };
  }

  const maxLen = getMaxNationalNumberLength(cc);
  if (digits.length > maxLen) {
    return { error: `Phone number is too long for the selected country (max ${maxLen} digits).` };
  }

  const lengthResult = validatePhoneNumberLength(digits, cc);
  if (lengthResult === "TOO_SHORT") {
    return { error: "Phone number is too short for the selected country." };
  }
  if (lengthResult === "TOO_LONG") {
    return { error: `Phone number is too long for the selected country (max ${maxLen} digits).` };
  }

  const parsed = parsePhoneNumberFromString(digits, cc);
  if (!parsed || !parsed.isValid() || parsed.country !== cc) {
    return { error: "Enter a valid phone number for the selected country." };
  }

  const parsedDial = `+${parsed.countryCallingCode}`;
  if (parsedDial !== expectedDial) {
    return { error: "Dial code does not match the selected country." };
  }

  return {
    normalizedPhone: parsed.nationalNumber,
    normalizedDialCode: parsedDial,
    countryCode: cc,
  };
}
