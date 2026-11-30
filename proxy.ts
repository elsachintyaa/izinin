import { NextResponse, type NextRequest } from "next/server";

// Pengalihan cepat berdasarkan keberadaan cookie. Keabsahan sesi & role TETAP diperiksa di server
// (layout dan halaman memanggil requireEmployee/requireHr), jadi ini bukan satu-satunya pagar.
const PROTECTED = ["/beranda", "/ajukan", "/riwayat", "/notifikasi", "/profil", "/hr"];

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (isProtected && !req.cookies.get("izinin_session")) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/|images/|favicon.ico).*)"] };
