import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jwtVerify } from "jose";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";

// 🔒 Fonction utilitaire pour lire le token (cookie ou Bearer)
async function getUserFromAuth(req: Request) {
  const cookieStore = await cookies();
  const cookieToken = cookieStore.get("token")?.value;

  const authHeader = req.headers.get("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : undefined;

  const token = cookieToken || bearerToken;
  if (!token) throw new Error("NO_TOKEN");

  const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
  const { payload } = await jwtVerify(token, secret);
  return payload;
}

export async function POST(req: Request) {
  try {
    // 🧠 Authentifie l'utilisateur
    const payload = await getUserFromAuth(req);

    if (payload.role !== "PLAYER") {
      return NextResponse.json(
        { error: "Accès refusé : réservé aux joueurs" },
        { status: 403 }
      );
    }

    const userId =
      typeof payload.id === "string"
        ? parseInt(payload.id)
        : (payload.id as number);

    if (!userId || isNaN(userId)) {
      return NextResponse.json(
        { error: "ID utilisateur invalide" },
        { status: 400 }
      );
    }

    // 🧾 Données envoyées depuis le front
    const { tournamentId, partnerPseudo } = await req.json();

    if (!tournamentId)
      return NextResponse.json(
        { error: "ID du tournoi requis" },
        { status: 400 }
      );

    if (!partnerPseudo?.trim()) {
      return NextResponse.json(
        { error: "Le pseudo du partenaire est obligatoire" },
        { status: 400 }
      );
    }

    // 🔍 Vérifie que le tournoi existe
    const tournament = await prisma.tournament.findUnique({
      where: { id: Number(tournamentId) },
    });

    if (!tournament) {
      return NextResponse.json(
        { error: "Tournoi introuvable" },
        { status: 404 }
      );
    }

    // 🔍 Vérifie le partenaire
    const partner = await prisma.user.findUnique({
      where: { pseudo: partnerPseudo },
    });

    if (!partner) {
      return NextResponse.json(
        { error: "Aucun joueur trouvé avec ce pseudo" },
        { status: 404 }
      );
    }

    if (partner.id === userId) {
      return NextResponse.json(
        { error: "Vous ne pouvez pas être votre propre partenaire" },
        { status: 400 }
      );
    }

    // 🧩 Vérifie si l’un des deux est déjà inscrit à ce tournoi
    const alreadyRegistered = await prisma.registration.findFirst({
      where: {
        tournamentId: Number(tournamentId),
        OR: [
          { userId },
          { partnerId: userId },
          { userId: partner.id },
          { partnerId: partner.id },
        ],
      },
    });

    if (alreadyRegistered) {
      return NextResponse.json(
        { error: "L’un des deux joueurs est déjà inscrit à ce tournoi ❌" },
        { status: 400 }
      );
    }

    // ✅ Vérifie la capacité du tournoi et crée l’inscription
    const registration = await prisma.$transaction(
      async (tx: Prisma.TransactionClient) => {
        const count = await tx.registration.count({
          where: { tournamentId: Number(tournamentId) },
        });

        const currentPlayers = count * 2;

        if (currentPlayers + 2 > tournament.maxTeams) {
          throw new Error("TOURNAMENT_FULL");
        }

        return await tx.registration.create({
          data: {
            userId,
            partnerId: partner.id,
            tournamentId: Number(tournamentId),
            status: "CONFIRMED",
          },
          include: { user: true, partner: true },
        });
      }
    );

    return NextResponse.json(
      { message: "Inscription réussie ✅", registration },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("❌ Erreur d'inscription :", error);

    if (error.message === "NO_TOKEN") {
      return NextResponse.json({ error: "Token manquant" }, { status: 401 });
    }

    if (error.message === "TOURNAMENT_FULL") {
      return NextResponse.json(
        { error: "Le tournoi est complet ❌" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
