import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jwtVerify } from "jose";
import { cookies } from "next/headers";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ error: "Token manquant" }, { status: 401 });
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);

    // 🔒 Vérifie que c’est bien un arbitre
    if (payload.role !== "REFEREE") {
      return NextResponse.json({ error: "Accès refusé 🚫" }, { status: 403 });
    }

    // 🔍 Vérifie que l’arbitre est bien l’organisateur du tournoi
    const tournament = await prisma.tournament.findUnique({
      where: { id: Number(id) },
    });

    if (!tournament) {
      return NextResponse.json(
        { error: "Tournoi introuvable" },
        { status: 404 }
      );
    }

    if (tournament.organizerId !== payload.id) {
      return NextResponse.json(
        { error: "Non autorisé pour ce tournoi 🚫" },
        { status: 403 }
      );
    }

    // 🧾 Récupère toutes les inscriptions avec infos joueur
    const registrations = await prisma.registration.findMany({
      where: { tournamentId: Number(id) },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            pseudo: true,
            licenceNumber: true, // 👈 ajouté ici
          },
        },
        partner: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            pseudo: true,
            licenceNumber: true, // 👈 et ici aussi
          },
        },
      },
    });

    return NextResponse.json(registrations, { status: 200 });
  } catch (error) {
    console.error("Erreur GET /registrations/tournament/[id] :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
