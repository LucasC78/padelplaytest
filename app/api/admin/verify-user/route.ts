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

    if (record.expiresAt < new Date()) {
      return new Response("Token expiré ❌", { status: 400 });
    }

    const user = record.user;

    // ✅ Valider le compte
    await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true },
    });

    // ✅ Supprimer le token
    await prisma.emailVerification.delete({ where: { token } });

    // ✅ Transport mail
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    // ✅ Mail à l'utilisateur
    await transporter.sendMail({
      from: `"PadelPlay" <${process.env.MAIL_USER}>`,
      to: user.email,
      subject: "✅ Votre compte a été validé",
      html: `
        <h2>Bonjour ${user.name},</h2>
        <p>Votre compte <strong>PadelPlay</strong> vient d'être validé ✅</p>
        <p>Vous pouvez maintenant vous connecter.</p>
        <a href="${process.env.NEXT_PUBLIC_APP_URL}/"
         style="
           display:inline-block;
           margin-top:20px;
           padding:12px 24px;
           background:#10b981;
           color:white;
           text-decoration:none;
           font-weight:600;
           border-radius:8px;
           font-size:16px;">
        Se connecter →
      </a>
      `,
    });

    // ✅ Page HTML de confirmation
    return new Response(
      `
  <html>
    <body style="font-family: sans-serif; text-align: center; margin-top: 50px;">
      <h2 style="color: green;">✅ Compte validé avec succès</h2>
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
    console.error("❌ Erreur validate admin :", error);
    return new Response("Erreur interne du serveur", { status: 500 });
  }
}
