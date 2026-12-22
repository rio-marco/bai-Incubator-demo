import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/session";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { getCountryByCode, getCountryByName } from "@/lib/countries";
import { getMaxNationalNumberLength, sanitizeNationalNumberInput, validateNationalPhoneForCountry } from "@/lib/phone";

export const dynamic = "force-dynamic";

const COMPANY_NAME_RE = new RegExp("^[\\p{L}][\\p{L}\\s&.,'()\\-/’]*$", "u");
function isValidCompanyName(value: string) {
  const v = value.trim();
  if (!v) return false;
  // Must start with a letter and contain only letters/spaces/approved punctuation; no digits.
  return COMPANY_NAME_RE.test(v);
}
const CONTACT_NAME_RE = new RegExp("^[\\p{L}\\p{M}]+(?:[\\p{L}\\p{M}\\s'\\-’]*[\\p{L}\\p{M}])?$", "u");
function isValidContactName(value: string) {
  return CONTACT_NAME_RE.test(value.trim());
}
const DIAL_CODE_RE = /^\+[1-9]\d{0,3}$/;

function clean(value: unknown) {
  return String(value ?? "").trim();
}

function pickProfile(user: {
  name?: string;
  email?: string;
  companyName?: string;
  phone?: string;
  phoneDialCode?: string;
  website?: string;
  country?: string;
  countryCode?: string;
  companySize?: string;
}) {
  return {
    name: user.name ?? "",
    email: user.email ?? "",
    companyName: user.companyName ?? "",
    phone: user.phone ?? "",
    phoneDialCode: user.phoneDialCode ?? "",
    website: user.website ?? "",
    country: user.country ?? "",
    countryCode: user.countryCode ?? "",
    companySize: user.companySize ?? "",
  };
}

function validateProfile(body: unknown) {
  const data = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

  const name = clean(data.name);
  const companyName = clean(data.companyName);
  const phone = clean(data.phone).replace(/[\s()-]/g, "");
  const phoneDialCode = clean(data.phoneDialCode).replace(/\s+/g, "");
  const website = clean(data.website);
  const countryInput = clean(data.country);
  const countryCodeInput = clean(data.countryCode).toUpperCase();

  if (!companyName || !name) {
    return { error: "Company name and primary contact are required.", status: 400 as const };
  }

  if (companyName.length < 2 || companyName.length > 160) {
    return { error: "Company name must be between 2 and 160 characters.", status: 400 as const };
  }
  if (!isValidCompanyName(companyName)) {
    return {
      error: "Company name may include letters, spaces, and common business punctuation (& . , ' - ( ) /) only.",
      status: 400 as const,
    };
  }

  if (name.length < 2 || name.length > 120) {
    return { error: "Primary contact must be between 2 and 120 characters.", status: 400 as const };
  }
  if (!isValidContactName(name)) {
    return {
      error: "Primary contact may include letters, spaces, hyphens, and apostrophes only.",
      status: 400 as const,
    };
  }

  let websiteValue = "";
  if (website) {
    if (website.length > 300) {
      return { error: "Website must be 300 characters or fewer.", status: 400 as const };
    }
    try {
      const url = new URL(website);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        return { error: "Website must be a valid HTTP or HTTPS URL.", status: 400 as const };
      }
      if (!url.hostname.includes(".")) {
        return { error: "Website must include a valid domain.", status: 400 as const };
      }
      websiteValue = url.toString();
    } catch {
      return { error: "Website must be a valid URL (for example, https://example.com).", status: 400 as const };
    }
  }

  let country = "";
  let countryCode = "";
  if (countryInput || countryCodeInput) {
    const byCode = countryCodeInput ? getCountryByCode(countryCodeInput) : undefined;
    const byName = countryInput ? getCountryByName(countryInput) : undefined;

    if (countryCodeInput && !byCode) {
      return { error: "Please select a valid country.", status: 400 as const };
    }
    if (countryInput && !byName && !byCode) {
      return { error: "Please select a valid country.", status: 400 as const };
    }
    if (byCode && byName && byCode.code !== byName.code) {
      return { error: "Selected country and country code do not match.", status: 400 as const };
    }

    const resolved = byCode ?? byName;
    if (!resolved) {
      return { error: "Please select a valid country.", status: 400 as const };
    }
    country = resolved.name;
    countryCode = resolved.code;
  }

  let normalizedPhone = "";
  let normalizedDialCode = "";
  if (phone || phoneDialCode) {
    if (!countryCode) {
      return { error: "Select a country for the phone number.", status: 400 as const };
    }
    if (!phone || !phoneDialCode) {
      return { error: "Select a country dial code and enter a phone number.", status: 400 as const };
    }
    if (!DIAL_CODE_RE.test(phoneDialCode)) {
      return { error: "Please select a valid dial code.", status: 400 as const };
    }

    const selectedCountry = getCountryByCode(countryCode);
    if (!selectedCountry) {
      return { error: "Please select a valid country.", status: 400 as const };
    }

    // Require dial code to match the selected ISO country (dial codes can be shared, e.g. +1).
    if (selectedCountry.dialCode !== phoneDialCode) {
      return { error: "Dial code does not match the selected country.", status: 400 as const };
    }

    const sanitizedPhone = sanitizeNationalNumberInput(phone);
    if (!sanitizedPhone) {
      return { error: "Enter a phone number.", status: 400 as const };
    }
    if (sanitizedPhone !== phone) {
      return { error: "Phone number may contain digits only.", status: 400 as const };
    }

    const maxLen = getMaxNationalNumberLength(selectedCountry.code);
    if (sanitizedPhone.length > maxLen) {
      return { error: `Phone number is too long for the selected country (max ${maxLen} digits).`, status: 400 as const };
    }

    const phoneResult = validateNationalPhoneForCountry(sanitizedPhone, selectedCountry.code, selectedCountry.dialCode);
    if ("error" in phoneResult) {
      return { error: phoneResult.error, status: 400 as const };
    }

    normalizedPhone = phoneResult.normalizedPhone;
    normalizedDialCode = phoneResult.normalizedDialCode;
    country = selectedCountry.name;
    countryCode = selectedCountry.code;
  }

  return {
    value: {
      name,
      companyName,
      phone: normalizedPhone,
      phoneDialCode: normalizedDialCode,
      website: websiteValue,
      country,
      countryCode,
    },
  };
}

export async function GET() {
  try {
    const session = await getCurrentSession();

    if (!session || session.panel !== "client") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const user = await User.findById(session.sub)
      .select("name email companyName phone phoneDialCode website country countryCode companySize")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "Client account not found." }, { status: 404 });
    }

    return NextResponse.json(
      { profile: pickProfile(user) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Client profile GET error:", error);
    return NextResponse.json({ error: "Unable to load profile." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getCurrentSession();

    if (!session || session.panel !== "client") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const result = validateProfile(body);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    await connectDB();

    const user = await User.findByIdAndUpdate(
      session.sub,
      { $set: result.value },
      { new: true, runValidators: true },
    ).select("name email companyName phone phoneDialCode website country countryCode companySize").lean();

    if (!user) {
      return NextResponse.json({ error: "Client account not found." }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      message: "Profile updated successfully.",
      profile: pickProfile(user),
    });
  } catch (error) {
    console.error("Client profile PUT error:", error);
    return NextResponse.json({ error: "Unable to update profile." }, { status: 500 });
  }
}
