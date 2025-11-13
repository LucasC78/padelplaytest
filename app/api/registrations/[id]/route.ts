import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jwtVerify } from "jose";
import { cookies } from "next/headers";

// ✅ PATCH : un arbitre change le statut d'une inscription (accepted / refused)
export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    // 🔐 Lecture du token depuis les cookies sécurisés (httpOnly)
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token)
      return NextResponse.json({ error: "Token manquant" }, { status: 401 });

    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);

    if (payload.role !== "REFEREE") {
      return NextResponse.json({ error: "Accès refusé 🚫" }, { status: 403 });
    }

    const body = await req.json();
    const { status } = body;

    if (!["accepted", "refused"].includes(status)) {
      return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
    }

    const updated = await prisma.registration.update({
      where: { id: Number(id) },
      data: { status },
    });

    return NextResponse.json({
      message: `Inscription ${
        status === "accepted" ? "acceptée ✅" : "refusée ❌"
      }`,
      registration: updated,
    });
  } catch (error) {
    console.error("Erreur PATCH /registrations/[id] :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}

// ✅ DELETE : un joueur ou un arbitre peut annuler une inscription
export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const registrationId = Number(id);

    // 🔐 Lecture du token depuis les cookies sécurisés
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token)
      return NextResponse.json({ error: "Token manquant" }, { status: 401 });

    const secret = new TextEncoder().encode(process.env.JWT_SECRET!);
    const { payload } = await jwtVerify(token, secret);
    const userId =
      typeof payload.id === "string"
        ? parseInt(payload.id)
        : (payload.id as number);

    // 🔍 Récupération complète de l’inscription
    const registration = await prisma.registration.findUnique({
      where: { id: registrationId },
      include: { tournament: true },
    });

    if (!registration) {
      return NextResponse.json(
        { error: "Inscription introuvable" },
        { status: 404 }
      );
    }

    // 🔒 Vérifie les droits : joueur, partenaire ou arbitre organisateur
    if (
      registration.userId !== userId &&
      registration.partnerId !== userId &&
      registration.tournament.organizerId !== userId
    ) {
      return NextResponse.json({ error: "Accès refusé 🚫" }, { status: 403 });
    }

    // 🗑️ Suppression de l’inscription
    await prisma.registration.delete({ where: { id: registrationId } });

    return NextResponse.json(
      { message: "Inscription annulée avec succès ✅" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Erreur DELETE /registrations/[id] :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
