import { NextRequest, NextResponse } from "next/server";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";

const ROLE_BY_PREFIX: Record<string, string> = {
  "/admin": "ADMIN",
  "/manager": "MANAGER",
};

export async function middleware(req: NextRequest) {
  const prefix = Object.keys(ROLE_BY_PREFIX).find((p) =>
    req.nextUrl.pathname.startsWith(p)
  );

  if (!prefix) {
    return NextResponse.next();
  }

  const cookieHeader = req.headers.get("cookie") ?? "";

  const meRes = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { cookie: cookieHeader },
  });

  if (!meRes.ok) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const body = await meRes.json().catch(() => null);
  const role = body?.data?.user?.role;

  if (role !== ROLE_BY_PREFIX[prefix]) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/manager/:path*"],
};
