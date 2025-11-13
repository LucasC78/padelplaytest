import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { token, newPassword } = await req.json();

    if (!token || !newPassword) {
      return NextResponse.json(
        { error: "Paramètres manquants" },
        { status: 400 }
      );
    }

    const record = await prisma.resetPasswordToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!record) {
      return NextResponse.json({ error: "Token invalide" }, { status: 400 });
    }

    if (record.expiresAt < new Date()) {
      return NextResponse.json({ error: "Token expiré" }, { status: 400 });
    }

    // ✅ Hash du nouveau mot de passe
    const hashed = await bcrypt.hash(newPassword, 10);

    // ✅ Mise à jour du mot de passe
    await prisma.user.update({
      where: { id: record.userId },
      data: { password: hashed },
    });

    // ✅ Supprimer le token pour éviter la réutilisation
    await prisma.resetPasswordToken.delete({
      where: { token },
    });

    return NextResponse.json({
      message: "Mot de passe mis à jour ✅",
    });
  } catch (error) {
    console.error("Erreur reset password :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
