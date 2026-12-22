import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const panel = pathname.startsWith("/client/") ? "client" : "agent";

  // Login, registration and forgot-password pages remain public.
  const publicRoutes = [
    `/${panel}/login`,
    `/${panel}/register`,
    `/${panel}/forgot-password`,
  ];

  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  const loginUrl = new URL(`/${panel}/login`, request.url);
  const token = request.cookies.get("bai_session")?.value;

  if (!token) {
    return NextResponse.redirect(loginUrl);
  }

  try {
    const secret = process.env.SESSION_SECRET;

    if (!secret || secret.length < 32) {
      return NextResponse.redirect(loginUrl);
    }

    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret),
      {
        algorithms: ["HS256"],
        issuer: "bai-app",
        audience: "bai-app-users",
      },
    );

    if (
      typeof payload.sub !== "string" ||
      !["client", "agent", "admin"].includes(String(payload.panel))
    ) {
      return NextResponse.redirect(loginUrl);
    }

    if (payload.panel !== panel) {
      if (payload.panel === "client" || payload.panel === "agent") {
        return NextResponse.redirect(
          new URL(`/${payload.panel}/dashboard`, request.url),
        );
      }

      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    return NextResponse.next();
  } catch {
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ["/client/:path*", "/agent/:path*"],
};
