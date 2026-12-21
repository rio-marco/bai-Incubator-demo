import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { verifyPassword, sanitizeEmail } from "@/lib/auth";
import { Admin } from "@/lib/models/Admin";
import { ADMIN_STATUS } from "@/constants/status";
import { setSessionCookie } from "@/lib/session";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = sanitizeEmail(body.email || "");
    const password = String(body.password || "");
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    await connectDB();
    const admin = await Admin.findOne({ email }).select("+passwordHash");
    if (!admin || !(await verifyPassword(password, admin.passwordHash))) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 },
      );
    }
    if (admin.status !== ADMIN_STATUS.ACTIVE) {
      return NextResponse.json(
        { error: "Admin account is not active" },
        { status: 403 },
      );
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const response = NextResponse.json({
      ok: true,
      panel: "admin",
      account: {
        id: String(admin._id),
        email: admin.email,
        name: admin.name,
        role: admin.role,
        permissions: admin.permissions,
        status: admin.status,
      },
    });
    await setSessionCookie(response, String(admin._id), "admin");
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Login failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
