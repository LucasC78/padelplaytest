import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ------------------------------------------------------------
  // 1️⃣ Routes à ignorer (aucune auth demandée)
  // ------------------------------------------------------------
  const publicRoutes = [
    "/api/admin",
    "/api/auth/login",
    "/api/auth/register",
    "/api/auth/reset-password",
    "/api/auth/forgot-password",
    "/api/auth/admin-verify",
  ];

  for (const route of publicRoutes) {
    if (pathname.startsWith(route)) {
      return NextResponse.next();
    }
  }

  // ------------------------------------------------------------
  // 2️⃣ Récupération du JWT (pour les routes protégées)
  // ------------------------------------------------------------
  const token = req.cookies.get("token")?.value;

  if (!token) {
    return NextResponse.json(
      { error: "Veuillez vous reconnecter." },
      { status: 401 }
    );
  }

  // ------------------------------------------------------------
  // 3️⃣ Vérification du token JWT
  // ------------------------------------------------------------
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);

    // Si GET → accès ouvert
    if (req.method === "GET") {
      return NextResponse.next();
    }

    // Autoriser les joueurs à POST sur /register
    if (pathname.includes("/register")) {
      return NextResponse.next();
    }

    // Seuls les arbitres peuvent modifier les tournois
    if (payload.role !== "REFEREE") {
      return NextResponse.json(
        { error: "Accès refusé : réservé aux arbitres" },
        { status: 403 }
      );
    }

    return NextResponse.next();
  } catch (err) {
    console.error("Erreur token :", err);
    return NextResponse.json(
      { error: "Token invalide ou expiré" },
      { status: 403 }
    );
  }
}

// ------------------------------------------------------------
// 4️⃣ Routes protégées par ce middleware
// ------------------------------------------------------------
export const config = {
  matcher: [
    "/api/tournaments/:path*",
    "/api/registrations/:path*",
    "/api/auth/me",
    "/api/auth/logout",
  ],
};
