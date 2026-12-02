import { NextResponse, type NextRequest } from "next/server";

// The original site uses ".html" URLs. We keep them as the public URLs and map them to clean App Router routes.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname.endsWith(".html")) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(0, -5) || "/";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|api/).*\\.html)"],
};
