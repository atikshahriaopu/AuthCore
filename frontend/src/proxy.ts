import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, secondsLeft } from "@/lib/session";

// A quick redirect based on the cookie alone. The backend still checks the
// token on every request for data.
export function proxy(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const signedIn = token !== undefined && secondsLeft(token) > 0;
  const isAuthPage = ["/login", "/register"].includes(request.nextUrl.pathname);

  if (signedIn && isAuthPage) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  if (!signedIn && !isAuthPage) {
    return NextResponse.redirect(
      new URL(token ? "/login?notice=expired" : "/login", request.url),
    );
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/register", "/dashboard/:path*"],
};
