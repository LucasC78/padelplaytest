import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import nodemailer from "nodemailer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");
    const action = searchParams.get("action"); // accept | reject

    if (!token || !action) {
      return new Response("Paramètres manquants ❌", { status: 400 });
    }

    // ✅ Vérifie si le token existe
    const record = await prisma.emailVerification.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!record) {
      return new Response("Token invalide ❌", { status: 400 });
    }

    if (record.expiresAt < new Date()) {
      return new Response("Token expiré ❌", { status: 400 });
    }

    const user = record.user;

    // ✅ Transporteur mail
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    // ✅ Actions : ACCEPT / REJECT
    if (action === "accept") {
      await prisma.user.update({
        where: { id: user.id },
        data: { isVerified: true },
      });

      await prisma.emailVerification.delete({ where: { token } });

      // ✅ Email de confirmation à l'utilisateur
      await transporter.sendMail({
        from: `"PadelPlay" <${process.env.MAIL_USER}>`,
        to: user.email,
        subject: "Votre compte est validé ✅",
        html: `
            <h2>Bonjour ${user.name} 👋</h2>
            <p>Votre compte <strong>PadelPlay</strong> vient d'être validé ✅</p>
            <p>Vous pouvez désormais vous connecter.</p>
        `,
      });

      return new Response(`
        <html>
          <body style="font-family: sans-serif; text-align: center; margin-top: 50px;">
            <h2 style="color: green;">✅ Compte validé avec succès</h2>
            <p>L'utilisateur a été notifié.</p>
          </body>
        </html>
      `);
    }

    // ❌ REJECT
    if (action === "reject") {
      await prisma.user.delete({ where: { id: user.id } });
      await prisma.emailVerification.delete({ where: { token } });

      // ✅ Email de refus
      await transporter.sendMail({
        from: `"PadelPlay" <${process.env.MAIL_USER}>`,
        to: user.email,
        subject: "Votre compte a été refusé ❌",
        html: `
            <h2>Bonjour ${user.name}</h2>
            <p>Votre demande de création de compte a été <strong>refusée</strong>.</p>
            <p>Contactez l'administration si besoin.</p>
        `,
      });

      return new Response(`
        <html>
          <body style="font-family: sans-serif; text-align: center; margin-top: 50px;">
            <h2 style="color: red;">❌ Compte refusé</h2>
            <p>L'utilisateur a été notifié.</p>
          </body>
        </html>
      `);
    }

    return new Response("Action invalide ❌", { status: 400 });
  } catch (error) {
    console.error("❌ Erreur admin verification :", error);
    return new Response("Erreur interne du serveur", { status: 500 });
  }
}
