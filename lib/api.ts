const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

export async function fetchTournaments() {
  const res = await fetch(`${API_URL}/tournaments`, { cache: "no-store" });
  if (!res.ok) throw new Error("Erreur de chargement des tournois");
  return res.json();
}

export async function fetchTournament(id: string) {
  const res = await fetch(`${API_URL}/tournaments/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Erreur de chargement du tournoi");
  return res.json();
}

export async function registerToTournament(
  token: string,
  tournamentId: number
) {
  const res = await fetch(`${API_URL}/registrations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ tournamentId }),
  });
  return res.json();
}
