import { getSessionCookie } from "better-auth/cookies";
import { NextRequest, NextResponse } from "next/server";

export function middleware(request: NextRequest) {
    const sessionCookie = getSessionCookie(request);
    const { pathname } = request.nextUrl;

    if (!sessionCookie && pathname.startsWith("/user-app")) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    if (sessionCookie && pathname === "/") {
        return NextResponse.redirect(new URL("/user-app", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};
