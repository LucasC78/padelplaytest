import { prisma } from "@/lib/prisma";
import nodemailer from "nodemailer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");

    if (!token) {
      return new Response("Token manquant ❌", { status: 400 });
    }

    const record = await prisma.emailVerification.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!record) {
      return new Response("Token invalide ❌", { status: 400 });
    }

    const user = record.user;

    // ✅ On supprime user + token
    await prisma.user.delete({ where: { id: user.id } });
    await prisma.emailVerification.delete({ where: { token } });

    // ✅ Mail de refus
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    await transporter.sendMail({
      from: `"PadelPlay" <${process.env.MAIL_USER}>`,
      to: user.email,
      subject: "❌ Votre compte a été refusé",
      html: `
        <h2>Bonjour ${user.name},</h2>
        <p>Votre demande de création de compte a été <strong>refusée</strong>.</p>
        <p>Contactez l’administration pour plus d’informations.</p>
      `,
    });

    // ✅ Page admin stylée
    return new Response(
      `
  <html>
    <body style="font-family: sans-serif; text-align: center; margin-top: 50px;">
      <h2 style="color: red;">❌ Compte refusé</h2>
      <p>L'utilisateur a été notifié par email.</p>
    </body>
  </html>
`,
      {
        status: 200,
        headers: {
          "Content-Type": "text/html; charset=utf-8",
        },
      }
    );
  } catch (error) {
    console.error("❌ Erreur refuse admin :", error);
    return new Response("Erreur interne du serveur", { status: 500 });
  }
}
