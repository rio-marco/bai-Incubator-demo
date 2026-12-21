import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models/User";
import { Agent } from "@/lib/models/Agent";
import { USER_STATUS, AGENT_STATUS } from "@/constants/status";

const COOKIE_NAME = "bai_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12;

export type SessionPanel = "client" | "agent" | "admin";

export type SessionPayload = {
  sub: string;
  panel: SessionPanel;
  sessionVersion: number;
  iat: number;
  exp: number;
};

function getSecret(): Uint8Array {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 characters.");
  }

  return new TextEncoder().encode(secret);
}

export async function createSessionToken(
  userId: string,
  panel: SessionPanel,
  sessionVersion = 0,
): Promise<string> {
  return new SignJWT({ panel, sessionVersion })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .setIssuer("bai-app")
    .setAudience("bai-app-users")
    .sign(getSecret());
}

export async function verifySessionToken(
  token: string,
): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
      issuer: "bai-app",
      audience: "bai-app-users",
    });

    if (
      typeof payload.sub !== "string" ||
      !["client", "agent", "admin"].includes(String(payload.panel)) ||
      typeof payload.iat !== "number" ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }

    return {
      sub: payload.sub,
      panel: payload.panel as SessionPanel,
      // Existing sessions without this claim are treated as version 0.
      sessionVersion:
        typeof payload.sessionVersion === "number" ? payload.sessionVersion : 0,
      iat: payload.iat,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(
  response: import("next/server").NextResponse,
  userId: string,
  panel: SessionPanel,
  sessionVersion = 0,
) {
  const token = await createSessionToken(userId, panel, sessionVersion);

  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(
  response: import("next/server").NextResponse,
) {
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  const token = cookies().get(COOKIE_NAME)?.value;

  if (!token) return null;

  const session = await verifySessionToken(token);

  if (!session) return null;

  // Admin authentication remains separate from Client/Agent authentication.
  if (session.panel === "admin") return session;

  try {
    await connectDB();

    if (session.panel === "client") {
      const user = await User.findById(session.sub)
        .select("_id status emailVerifiedAt sessionVersion")
        .lean();

      if (
        !user ||
        user.status !== USER_STATUS.ACTIVE ||
        !user.emailVerifiedAt ||
        Number(user.sessionVersion ?? 0) !== session.sessionVersion
      ) {
        return null;
      }
    }

    if (session.panel === "agent") {
      const agent = await Agent.findById(session.sub)
        .select("_id status emailVerifiedAt sessionVersion")
        .lean();

      if (
        !agent ||
        agent.status !== AGENT_STATUS.ACTIVE ||
        !agent.emailVerifiedAt ||
        Number(agent.sessionVersion ?? 0) !== session.sessionVersion
      ) {
        return null;
      }
    }

    return session;
  } catch (error) {
    console.error("Session validation failed:", error);
    return null;
  }
}
