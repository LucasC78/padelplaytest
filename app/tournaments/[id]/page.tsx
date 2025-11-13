"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { MapPin, Calendar, Users, Euro, Info, ArrowLeft } from "lucide-react";

export default function TournamentDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [tournament, setTournament] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [registering, setRegistering] = useState(false);
  const [partnerPseudo, setPartnerPseudo] = useState("");
  const [registerMessage, setRegisterMessage] = useState<string | null>(null);

  // ✅ Charger les infos du tournoi
  useEffect(() => {
    const fetchTournament = async () => {
      try {
        const res = await fetch(`/api/tournaments/${id}`, {
          credentials: "include",
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erreur de chargement");
        setTournament(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTournament();
  }, [id]);

  // ✅ Inscription en duo (corrigé)
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegisterMessage(null);

    if (!partnerPseudo.trim()) {
      setRegisterMessage("⚠️ Merci d’indiquer le pseudo de votre partenaire.");
      return;
    }

    try {
      setRegistering(true);

      // 🔑 Récupération du token depuis les cookies (si non HttpOnly)
      const allCookies = document.cookie
        .split("; ")
        .reduce((acc: any, cookie) => {
          const [key, value] = cookie.split("=");
          acc[key] = value;
          return acc;
        }, {});
      const token = allCookies["token"];

      const res = await fetch(`/api/registrations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include", // envoie le cookie HttpOnly automatiquement
        body: JSON.stringify({
          tournamentId: Number(id),
          partnerPseudo,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setRegisterMessage("✅ Inscription du duo réussie !");
        setTimeout(() => router.push("/dashboard"), 2000);
      } else {
        setRegisterMessage(`❌ ${data.error || "Erreur d’inscription."}`);
      }
    } catch (err) {
      console.error(err);
      setRegisterMessage("Erreur de communication avec le serveur.");
    } finally {
      setRegistering(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-96 text-slate-600">
        Chargement du tournoi...
      </div>
    );

  if (error)
    return (
      <div className="flex justify-center items-center h-96 text-red-600 font-semibold">
        {error}
      </div>
    );

  if (!tournament) return null;

  // 🧮 Chaque duo prend 2 places
  const availableSpots =
    tournament.maxTeams - (tournament.registrations?.length || 0);
  const now = new Date();
  const isPast = new Date(tournament.date) < now;

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-8 mt-10 border border-slate-200">
      {/* Retour */}
      <button
        onClick={() => router.push("/dashboard")}
        className="flex items-center gap-2 text-slate-600 hover:text-blue-600 mb-6 font-medium"
      >
        <ArrowLeft className="w-4 h-4" /> Retour aux tournois
      </button>

      {/* Header */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            {tournament.name}
          </h1>
          <p className="flex items-center gap-2 text-slate-600 mt-1">
            <MapPin className="w-4 h-4" /> {tournament.city}
          </p>
          <p className="flex items-center gap-2 text-slate-600 mt-1">
            <Calendar className="w-4 h-4" />
            {new Date(tournament.date).toLocaleDateString("fr-FR", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}{" "}
            • {tournament.category}
          </p>
        </div>

        <span className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white px-4 py-1 rounded-full font-semibold">
          {tournament.level}
        </span>
      </div>

      {/* Description */}
      <h2 className="font-semibold text-lg text-slate-800 mb-2">Description</h2>
      <p className="text-slate-600 mb-6">
        {tournament.description || "Aucune description fournie."}
      </p>

      {/* Infos principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="flex items-center gap-4 bg-gradient-to-r from-blue-50 to-emerald-50 p-4 rounded-xl">
          <Users className="w-6 h-6 text-blue-600" />
          <div>
            <p className="text-slate-500 text-sm">Places disponibles</p>
            <p className="text-emerald-600 font-semibold text-lg">
              {availableSpots} / {tournament.maxTeams}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-gradient-to-r from-blue-50 to-emerald-50 p-4 rounded-xl">
          <Euro className="w-6 h-6 text-emerald-600" />
          <div>
            <p className="text-slate-500 text-sm">Prix d'inscription</p>
            <p className="text-slate-800 font-semibold text-lg">
              {tournament.price} €
            </p>
          </div>
        </div>
      </div>

      {/* Lieu */}
      <h2 className="font-semibold text-lg text-slate-800 mb-2">Lieu</h2>
      <p className="text-slate-600 mb-6">{tournament.address}</p>

      {/* Info importante */}
      <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3 mb-6">
        <Info className="w-5 h-5 text-blue-600 mt-1" />
        <p className="text-slate-700 text-sm">
          <strong>Important :</strong> Un message de confirmation vous sera
          envoyé 1 jour avant le tournoi. Le paiement sera débité uniquement
          après votre confirmation.
        </p>
      </div>

      {/* === FORMULAIRE D’INSCRIPTION DU DUO === */}
      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Pseudo de votre partenaire
          </label>
          <input
            type="text"
            placeholder="Entrez le pseudo de votre partenaire"
            value={partnerPseudo}
            onChange={(e) => setPartnerPseudo(e.target.value)}
            className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            required
          />
        </div>

        {registerMessage && (
          <p
            className={`text-center text-sm ${
              registerMessage.startsWith("✅")
                ? "text-emerald-600"
                : "text-red-600"
            }`}
          >
            {registerMessage}
          </p>
        )}

        <button
          type="submit"
          disabled={registering || isPast}
          className={`w-full ${
            isPast
              ? "bg-gray-400 cursor-not-allowed"
              : registering
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-blue-600 to-emerald-500 hover:opacity-90"
          } text-white font-semibold py-3 rounded-xl shadow-md transition`}
        >
          {isPast
            ? "Tournoi terminé"
            : registering
            ? "Inscription en cours..."
            : "S'inscrire avec mon duo"}
        </button>
      </form>
    </div>
  );
}
