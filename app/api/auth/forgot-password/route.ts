import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import crypto from "crypto";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email obligatoire" }, { status: 400 });
    }

    // ✅ Chercher l'utilisateur
    const user = await prisma.user.findUnique({ where: { email } });

    // ✅ On renvoie un message générique pour éviter de leak l’existence d'un compte
    if (!user) {
      return NextResponse.json({
        message:
          "Si un compte existe avec cet email, vous recevrez un lien de réinitialisation.",
      });
    }

    // ✅ Génération du token de reset
    const token = crypto.randomBytes(40).toString("hex");
    const expiresAt = new Date(Date.now() + 1000 * 60 * 30); // 30 min

    // ✅ Sauvegarde du token
    await prisma.resetPasswordToken.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    });

    // ✅ Lien de reset
    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL}/reset-password?token=${token}`;

    // ✅ Envoi de l'email
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    console.log("MAIL_USER =", process.env.MAIL_USER);
    console.log("MAIL_PASS =", process.env.MAIL_PASS ? "OK" : "MISSING");
    console.log("ADMIN_EMAIL =", process.env.ADMIN_EMAIL);
    console.log("URL =", process.env.NEXT_PUBLIC_APP_URL);

    await transporter.sendMail({
      from: `"PadelPlay" <${process.env.MAIL_USER}>`,
      to: email,
      subject: "Réinitialisation de votre mot de passe 🔐",
      html: `
        <h2>Réinitialisation du mot de passe</h2>
        <p>Cliquez sur le bouton ci-dessous pour réinitialiser votre mot de passe :</p>

        <a href="${resetUrl}"
           style="display:inline-block;margin-top:16px;padding:12px 20px;
                  background:#2563eb;color:white;border-radius:6px;text-decoration:none;">
           🔐 Réinitialiser mon mot de passe
        </a>

        <p style="margin-top:20px;font-size:13px;color:#666">
          Ce lien expirera dans 30 minutes.
        </p>
      `,
    });

    return NextResponse.json({
      message:
        "Si un compte existe avec cet email, un lien de réinitialisation a été envoyé.",
    });
  } catch (error) {
    console.error("Erreur forgot-password :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}
