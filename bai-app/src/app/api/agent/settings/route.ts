import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/session";
import { connectDB } from "@/lib/db";
import { Agent } from "@/lib/models/Agent";
import { getCountryByCode, getCountryByName } from "@/lib/countries";

export const dynamic = "force-dynamic";

const COMPANY_NAME_RE = new RegExp("^[\\p{L}][\\p{L}\\s&.,'()\\-/’]*$", "u");
const CONTACT_NAME_RE = new RegExp("^[\\p{L}\\p{M}]+(?:[\\p{L}\\p{M}\\s'\\-’]*[\\p{L}\\p{M}])?$", "u");
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CONTROL_RE = /[\u0000-\u001F\u007F]/;
const PREF_KEYS = ["notifyTasks", "notifyApprovals", "notifyPayouts", "notifyFailures"] as const;
type PrefKey = (typeof PREF_KEYS)[number];
const SETTINGS_FIELDS =
  "organizationName contactPerson email businessEmail country countryCode organizationType website notifyTasks notifyApprovals notifyPayouts notifyFailures";

type AgentSettingsRow = {
  organizationName?: string;
  contactPerson?: string;
  email?: string;
  businessEmail?: string;
  country?: string;
  countryCode?: string;
  organizationType?: string;
  website?: string;
  notifyTasks?: boolean;
  notifyApprovals?: boolean;
  notifyPayouts?: boolean;
  notifyFailures?: boolean;
};

function clean(value: unknown) {
  return String(value ?? "").trim();
}

function pickSettings(agent: AgentSettingsRow) {
  const country = clean(agent.country);
  const countryCode = clean(agent.countryCode).toUpperCase();
  let resolved = countryCode ? getCountryByCode(countryCode) : undefined;
  if (!resolved && country) resolved = getCountryByName(country);

  return {
    organizationName: clean(agent.organizationName),
    primaryContact: clean(agent.contactPerson),
    businessEmail: clean(agent.businessEmail) || clean(agent.email),
    website: clean(agent.website),
    country: resolved ? resolved.name : country,
    countryCode: resolved ? resolved.code : countryCode,
    organizationType: clean(agent.organizationType),
    notifyTasks: agent.notifyTasks !== false,
    notifyApprovals: agent.notifyApprovals !== false,
    notifyPayouts: agent.notifyPayouts !== false,
    notifyFailures: agent.notifyFailures !== false,
  };
}

function validateSettings(body: unknown) {
  const data = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

  if (data.onlyPreferences === true) {
    const prefs: Partial<Record<PrefKey, boolean>> = {};
    for (const key of PREF_KEYS) {
      if (key in data) {
        if (typeof data[key] !== "boolean") {
          return { error: `${key} must be a boolean.`, status: 400 as const };
        }
        prefs[key] = data[key] as boolean;
      }
    }
    return { value: { onlyPreferences: true as const, prefs } };
  }

  const organizationName = clean(data.organizationName);
  const primaryContact = clean(data.primaryContact);
  const businessEmail = clean(data.businessEmail).toLowerCase();
  const website = clean(data.website);
  const countryInput = clean(data.country);
  const countryCodeInput = clean(data.countryCode).toUpperCase();
  const organizationType = clean(data.organizationType);

  const missing: string[] = [];
  if (!organizationName) missing.push("Organization name");
  if (!primaryContact) missing.push("Primary contact");
  if (!businessEmail) missing.push("Business email");
  if (!website) missing.push("Website");
  if (!countryCodeInput || !countryInput) missing.push("Country");
  if (!organizationType) missing.push("Organization type");
  if (missing.length) {
    return {
      error: `Please complete all required fields: ${missing.join(", ")}.`,
      status: 400 as const,
    };
  }

  if (organizationName.length < 2 || organizationName.length > 160) {
    return { error: "Organization name must be between 2 and 160 characters.", status: 400 as const };
  }
  if (!COMPANY_NAME_RE.test(organizationName)) {
    return {
      error: "Organization name may include letters, spaces, and common business punctuation (& . , ' - ( ) /) only.",
      status: 400 as const,
    };
  }

  if (primaryContact.length < 2 || primaryContact.length > 120) {
    return { error: "Primary contact must be between 2 and 120 characters.", status: 400 as const };
  }
  if (!CONTACT_NAME_RE.test(primaryContact)) {
    return {
      error: "Primary contact may include letters, spaces, hyphens, and apostrophes only.",
      status: 400 as const,
    };
  }

  if (businessEmail.length > 254 || !EMAIL_RE.test(businessEmail)) {
    return { error: "Business email must be a valid email address.", status: 400 as const };
  }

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
  } catch {
    return { error: "Website must be a valid URL (for example, https://example.com).", status: 400 as const };
  }

  const byCode = getCountryByCode(countryCodeInput);
  const byName = getCountryByName(countryInput);
  if (!byCode || !byName || byCode.code !== byName.code) {
    return { error: "Please select a valid country from the list.", status: 400 as const };
  }

  if (organizationType.length < 2 || organizationType.length > 160 || CONTROL_RE.test(organizationType)) {
    return { error: "Organization type must be between 2 and 160 characters.", status: 400 as const };
  }

  const prefs: Record<PrefKey, boolean> = {
    notifyTasks: true,
    notifyApprovals: true,
    notifyPayouts: true,
    notifyFailures: true,
  };
  for (const key of PREF_KEYS) {
    if (typeof data[key] !== "boolean") {
      return { error: "Notification preferences are required.", status: 400 as const };
    }
    prefs[key] = data[key] as boolean;
  }

  return {
    value: {
      onlyPreferences: false as const,
      set: {
        organizationName,
        contactPerson: primaryContact,
        businessEmail,
        website,
        country: byCode.name,
        countryCode: byCode.code,
        organizationType,
        ...prefs,
      },
    },
  };
}

export async function GET() {
  try {
    const session = await getCurrentSession();
    if (!session || session.panel !== "agent") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const agent = await Agent.findById(session.sub).select(SETTINGS_FIELDS).lean();
    if (!agent) {
      return NextResponse.json({ error: "Agent account not found." }, { status: 404 });
    }

    return NextResponse.json(
      { settings: pickSettings(agent) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Agent settings GET error:", error);
    return NextResponse.json({ error: "Unable to load settings." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const session = await getCurrentSession();
    if (!session || session.panel !== "agent") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const result = validateSettings(body);
    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    await connectDB();

    const update = result.value.onlyPreferences
      ? result.value.prefs
      : result.value.set;

    const agent = await Agent.findByIdAndUpdate(
      session.sub,
      { $set: update },
      { new: true, runValidators: true },
    )
      .select(SETTINGS_FIELDS)
      .lean();

    if (!agent) {
      return NextResponse.json({ error: "Agent account not found." }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      message: "Organization settings saved.",
      settings: pickSettings(agent),
    });
  } catch (error) {
    console.error("Agent settings PUT error:", error);
    return NextResponse.json({ error: "Unable to save settings." }, { status: 500 });
  }
}
