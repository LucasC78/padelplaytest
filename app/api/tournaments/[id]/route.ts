import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// ✅ Récupérer un tournoi
export async function GET(
  _: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  const tournament = await prisma.tournament.findUnique({
    where: { id: Number(id) },
    include: { organizer: true, registrations: true },
  });

  if (!tournament)
    return NextResponse.json({ error: "Tournoi introuvable" }, { status: 404 });

  return NextResponse.json(tournament);
}

// ✅ PATCH : Mettre à jour un tournoi (modification partielle)
export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const data = await req.json();

    console.log("📦 Données reçues pour mise à jour :", data);

    // ✅ Conversion de la date au bon format ISO
    if (data.date) {
      data.date = new Date(data.date).toISOString();
    }

    const updated = await prisma.tournament.update({
      where: { id: Number(id) },
      data,
    });

    return NextResponse.json({
      message: "Tournoi mis à jour avec succès ✅",
      tournament: updated,
    });
  } catch (error) {
    console.error("❌ Erreur PATCH /tournaments/[id] :", error);
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour du tournoi" },
      { status: 500 }
    );
  }
}

// ❌ Supprimer un tournoi
export async function DELETE(
  _: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    await prisma.tournament.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      message: "Tournoi supprimé avec succès 🗑️",
    });
  } catch (error) {
    console.error("Erreur DELETE /tournaments/[id] :", error);
    return NextResponse.json(
      { error: "Erreur lors de la suppression du tournoi" },
      { status: 500 }
    );
  }
}
