import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";

/* ================================
   🔹 Récupérer tous les tournois
================================ */
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token)
      return NextResponse.json({ error: "Token manquant" }, { status: 401 });

    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);

    const tournaments = await prisma.tournament.findMany({
      include: { organizer: true, registrations: true },
      orderBy: { date: "asc" },
    });

    return NextResponse.json(tournaments, { status: 200 });
  } catch (err) {
    console.error("Erreur GET /tournaments :", err);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}

/* ================================
   🔹 Créer un tournoi
================================ */
export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token)
      return NextResponse.json({ error: "Token manquant" }, { status: 401 });

    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);

    // Seuls les arbitres peuvent créer un tournoi
    if (payload.role !== "REFEREE") {
      return NextResponse.json(
        { error: "Accès refusé : réservé aux arbitres" },
        { status: 403 }
      );
    }

    const organizerId =
      typeof payload.id === "string"
        ? parseInt(payload.id)
        : (payload.id as number);

    if (!organizerId || isNaN(organizerId)) {
      return NextResponse.json(
        { error: "ID utilisateur invalide dans le token" },
        { status: 400 }
      );
    }

    // ✅ Récupération des données envoyées depuis le front
    const body = await req.json();
    const {
      name,
      city,
      address,
      category,
      date,
      price,
      level,
      maxTeams,
      description,
    } = body;

    // Vérification basique
    if (!name || !city || !address || !date || !price || !level || !maxTeams) {
      return NextResponse.json(
        { error: "Tous les champs sont obligatoires." },
        { status: 400 }
      );
    }

    // ✅ Création du tournoi avec l’adresse
    const newTournament = await prisma.tournament.create({
      data: {
        name,
        city,
        address, // 🆕 ajouté ici
        category,
        date: new Date(date),
        price,
        level,
        maxTeams,
        description,
        organizerId,
      },
    });

    return NextResponse.json(
      { message: "Tournoi créé avec succès ✅", tournament: newTournament },
      { status: 201 }
    );
  } catch (err) {
    console.error("Erreur POST /tournaments :", err);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
