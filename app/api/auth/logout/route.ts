import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = await cookies();

    // 🧹 Supprime le cookie
    cookieStore.delete("token");

    return NextResponse.json({ message: "Déconnexion réussie" });
  } catch (error) {
    console.error("Erreur logout:", error);
    return NextResponse.json(
      { error: "Erreur lors de la déconnexion" },
      { status: 500 }
    );
  }
}
