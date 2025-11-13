import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    if (!id) {
      return NextResponse.json(
        { error: "ID utilisateur manquant" },
        { status: 400 }
      );
    }

    // 🔍 Récupère les inscriptions où l'utilisateur est joueur principal OU partenaire
    const registrations = await prisma.registration.findMany({
      where: {
        OR: [{ userId: Number(id) }, { partnerId: Number(id) }],
      },
      include: {
        tournament: true,
        user: { select: { id: true, name: true, pseudo: true } },
        partner: { select: { id: true, name: true, pseudo: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(registrations);
  } catch (error) {
    console.error("❌ Erreur GET /api/registrations/user/[id] :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
