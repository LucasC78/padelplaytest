import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password, role, pseudo, licenceNumber } = body;

    if (!name || !email || !password || !pseudo || !licenceNumber) {
      return NextResponse.json(
        { error: "Tous les champs sont obligatoires" },
        { status: 400 }
      );
    }

    // Vérifications
    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail)
      return NextResponse.json(
        { error: "Cet email est déjà utilisé" },
        { status: 400 }
      );

    const existingPseudo = await prisma.user.findUnique({
      where: { pseudo },
    });
    if (existingPseudo)
      return NextResponse.json(
        { error: "Ce pseudo est déjà utilisé" },
        { status: 400 }
      );

    const existingLicence = await prisma.user.findUnique({
      where: { licenceNumber },
    });
    if (existingLicence)
      return NextResponse.json(
        { error: "Cette licence est déjà utilisée" },
        { status: 400 }
      );

    // Hash du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Création du compte non vérifié
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        pseudo,
        licenceNumber,
        role: role === "REFEREE" ? "REFEREE" : "PLAYER",
        isVerified: false,
      },
    });

    // ✅ Token admin pour validation/refus
    const adminToken = crypto.randomBytes(40).toString("hex");

    await prisma.emailVerification.create({
      data: {
        userId: newUser.id,
        token: adminToken,
        expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
      },
    });

    // ✅ URLs admin
    const acceptUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/admin/verify-user?token=${adminToken}`;
    const refuseUrl = `${process.env.NEXT_PUBLIC_APP_URL}/api/admin/refuse-user?token=${adminToken}`;

    // ✅ Transport email
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
      },
    });

    // ✅ Mail envoyé à l’ADMIN
    await transporter.sendMail({
      from: `"PadelPlay Admin" <${process.env.MAIL_USER}>`,
      to: process.env.ADMIN_EMAIL, // ✅ TON email admin
      subject: "🔔 Nouveau compte à vérifier - PadelPlay",
      html: `
        <h2>Nouveau compte à vérifier ✅</h2>

        <p>Un utilisateur vient de créer un compte :</p>

        <ul>
          <li><strong>Nom :</strong> ${name}</li>
          <li><strong>Email :</strong> ${email}</li>
          <li><strong>Pseudo :</strong> ${pseudo}</li>
          <li><strong>Licence :</strong> ${licenceNumber}</li>
          <li><strong>Rôle :</strong> ${role}</li>
        </ul>

        <p>Voulez-vous valider ce compte ?</p>

        <a href="${acceptUrl}"
           style="background:#10b981;color:white;padding:10px 16px;
                  border-radius:6px;text-decoration:none;">
           ✅ Accepter
        </a>

        <a href="${refuseUrl}"
           style="background:#dc2626;color:white;padding:10px 16px;
                  border-radius:6px;text-decoration:none;margin-left:12px;">
           ❌ Refuser
        </a>

        <p style="margin-top:20px;font-size:13px;color:#666">
          Ce lien expire dans 24h.
        </p>
      `,
    });

    return NextResponse.json(
      {
        message:
          "Compte créé ✅. Il est en attente de validation par l’administrateur.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("❌ Erreur création utilisateur :", error);
    return NextResponse.json(
      { error: "Erreur interne du serveur" },
      { status: 500 }
    );
  }
}

// import { NextResponse } from "next/server";
// import { prisma } from "@/lib/prisma";
// import bcrypt from "bcryptjs";
// import crypto from "crypto";
// import nodemailer from "nodemailer";

// export async function POST(req: Request) {
//   try {
//     const body = await req.json();
//     const { name, email, password, role, pseudo, licenceNumber } = body;

//     // 🔍 Vérification des champs requis
//     if (!name || !email || !password || !pseudo || !licenceNumber) {
//       return NextResponse.json(
//         { error: "Tous les champs sont obligatoires" },
//         { status: 400 }
//       );
//     }

//     // 🔎 Vérifie si l’email existe déjà
//     const existingUser = await prisma.user.findUnique({ where: { email } });
//     if (existingUser) {
//       return NextResponse.json(
//         { error: "Cet email est déjà utilisé" },
//         { status: 400 }
//       );
//     }

//     // 🔎 Vérifie si le pseudo est déjà pris
//     const existingPseudo = await prisma.user.findUnique({ where: { pseudo } });
//     if (existingPseudo) {
//       return NextResponse.json(
//         { error: "Ce pseudo est déjà utilisé" },
//         { status: 400 }
//       );
//     }

//     // 🔎 Vérifie si le numéro de licence est déjà pris
//     const existingLicence = await prisma.user.findUnique({
//       where: { licenceNumber },
//     });
//     if (existingLicence) {
//       return NextResponse.json(
//         { error: "Ce numéro de licence est déjà associé à un compte" },
//         { status: 400 }
//       );
//     }

//     // 🔐 Hash du mot de passe
//     const hashedPassword = await bcrypt.hash(password, 10);

//     // ✅ Création de l'utilisateur NON VÉRIFIÉ
//     const newUser = await prisma.user.create({
//       data: {
//         name,
//         email,
//         password: hashedPassword,
//         pseudo,
//         licenceNumber,
//         role: role === "REFEREE" ? "REFEREE" : "PLAYER",
//         isVerified: false, // ✅ IMPORTANT
//       },
//     });

//     // ✅ Génération du token de vérification
//     const token = crypto.randomBytes(40).toString("hex");
//     const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24); // 24h

//     await prisma.emailVerification.create({
//       data: {
//         userId: newUser.id,
//         token,
//         expiresAt,
//       },
//     });

//     // ✅ URL du bouton
//     const verifyUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/verify?token=${token}`;

//     // ✅ Transporteur email (Gmail conseillé)
//     const transporter = nodemailer.createTransport({
//       service: "gmail",
//       auth: {
//         user: process.env.MAIL_USER,
//         pass: process.env.MAIL_PASS,
//       },
//     });

//     // ✅ Envoi email
//     await transporter.sendMail({
//       from: `"PadelMatch" <${process.env.MAIL_USER}>`,
//       to: email,
//       subject: "Vérifiez votre compte PadelMatch ✅",
//       html: `
//         <h2>Bienvenue ${name} 👋</h2>
//         <p>Merci d’avoir créé un compte sur <strong>PadelMatch</strong>.</p>
//         <p>Cliquez ci-dessous pour vérifier votre adresse email :</p>

//         <a href="${verifyUrl}"
//            style="display:inline-block;margin-top:16px;padding:12px 20px;background:#10b981;color:white;border-radius:6px;text-decoration:none;">
//            ✅ Vérifier mon compte
//         </a>

//         <p style="margin-top:20px;font-size:13px;color:#666">
//           Ce lien expirera dans 24h.
//         </p>
//       `,
//     });

//     // ✅ Réponse finale
//     return NextResponse.json(
//       {
//         message:
//           "Compte créé ✅. Un email de vérification vous a été envoyé. Veuillez vérifier votre compte avant de vous connecter.",
//         user: {
//           id: newUser.id,
//           name: newUser.name,
//           email: newUser.email,
//           pseudo: newUser.pseudo,
//           licenceNumber: newUser.licenceNumber,
//           role: newUser.role,
//         },
//       },
//       { status: 201 }
//     );
//   } catch (error) {
//     console.error("❌ Erreur lors de la création de l'utilisateur :", error);
//     return NextResponse.json(
//       { error: "Erreur interne du serveur" },
//       { status: 500 }
//     );
//   }
// }
