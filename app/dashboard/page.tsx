"use client";

import { useEffect, useState, useMemo } from "react";
import { Trophy, Calendar, MapPin, Users, Filter } from "lucide-react";
import AppLayout from "@/app/components/layout/AppLayout";
import { useRouter } from "next/navigation";

interface Tournament {
  id: number;
  name: string;
  city: string;
  date: string;
  category: string;
  level: string;
  price: number;
  maxTeams: number;
  registrations?: any[];
}

export default function DashboardPage() {
  const [city, setCity] = useState("");
  const [level, setLevel] = useState("Tous les niveaux");
  const [type, setType] = useState("Tous");
  const [date, setDate] = useState("Toutes les dates");
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // 🔥 Charger les tournois depuis l’API
  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const res = await fetch("/api/tournaments", { credentials: "include" });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erreur serveur");
        setTournaments(data);
      } catch (err: any) {
        console.error("Erreur:", err);
        setError(err.message || "Erreur de chargement des tournois.");
      } finally {
        setLoading(false);
      }
    };

    fetchTournaments();
  }, []);

  // 🧠 Logique de filtrage (memoisée pour perf)
  // ✅ Parse la date correctement en local (évite les bugs UTC)
  const parseLocalDate = (str: string) => {
    const [y, m, d] = str.split("-");
    return new Date(Number(y), Number(m) - 1, Number(d));
  };

  const filteredTournaments = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const parseLocalDate = (str: string) => {
      return new Date(str);
    };

    return tournaments.filter((t) => {
      const tourDate = parseLocalDate(t.date);
      tourDate.setHours(0, 0, 0, 0);

      // ❌ Ne pas afficher les tournois déjà terminés
      if (tourDate < today) return false;

      const cityMatch = city
        ? t.city.toLowerCase().includes(city.toLowerCase())
        : true;

      const levelMatch =
        level === "Tous les niveaux" ? true : t.level === level;

      const typeMatch = type === "Tous" ? true : t.category === type;

      let dateMatch = true;

      // Cette semaine
      if (date === "Cette semaine") {
        const weekFromNow = new Date(today);
        weekFromNow.setDate(today.getDate() + 7);
        dateMatch = tourDate >= today && tourDate <= weekFromNow;
      }

      // Ce mois-ci
      if (date === "Ce mois-ci") {
        const endOfMonth = new Date(
          today.getFullYear(),
          today.getMonth() + 1,
          0
        );
        dateMatch = tourDate >= today && tourDate <= endOfMonth;
      }

      // Prochainement
      if (date === "Prochainement") {
        dateMatch = tourDate > today;
      }

      return cityMatch && levelMatch && typeMatch && dateMatch;
    });
  }, [tournaments, city, level, type, date]);

  // 🌀 Loading / Erreur
  if (loading)
    return (
      <AppLayout>
        <div className="flex justify-center items-center h-96 text-slate-600">
          Chargement des tournois...
        </div>
      </AppLayout>
    );

  if (error)
    return (
      <AppLayout>
        <div className="flex justify-center items-center h-96 text-red-600 font-semibold">
          {error}
        </div>
      </AppLayout>
    );

  // 🧩 Rendu principal
  return (
    <AppLayout>
      {/* === Header === */}
      <div className="text-center mb-10">
        <button className="px-5 py-2 bg-gradient-to-r from-blue-600 to-emerald-500 text-white rounded-full font-medium shadow-md">
          Trouvez votre prochain tournoi
        </button>
        <h1 className="text-4xl font-bold mt-4 text-slate-800">
          Tournois de Padel
        </h1>
        <p className="text-slate-600 mt-2 text-lg">
          Découvrez et inscrivez-vous aux meilleurs tournois près de chez vous
        </p>
      </div>

      {/* === Filtres === */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 mb-10 w-full max-w-6xl">
        <h3 className="font-semibold text-slate-800 flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-blue-600" /> Filtrer les tournois
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Rechercher une ville..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="border border-slate-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <select
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="border border-slate-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option>Tous les niveaux</option>
            <option>P100</option>
            <option>P500</option>
            <option>P1000</option>
            <option>P2000</option>
          </select>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="border border-slate-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option>Tous</option>
            <option>Homme</option>
            <option>Femme</option>
            <option>Mixte</option>
          </select>
          <select
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="border border-slate-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option>Toutes les dates</option>
            <option>Cette semaine</option>
            <option>Ce mois-ci</option>
            <option>Prochainement</option>
          </select>
        </div>
      </div>

      {/* === Liste des tournois filtrés === */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 w-full max-w-6xl">
        {filteredTournaments.length > 0 ? (
          filteredTournaments.map((t) => (
            <div
              key={t.id}
              className="bg-white border-t-4 border-blue-600 rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition"
            >
              <div className="p-5">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="font-bold text-slate-800">{t.name}</h2>
                  <span className="text-xs font-semibold px-2 py-1 rounded-full bg-blue-100 text-blue-600">
                    {t.level}
                  </span>
                </div>

                <p className="flex items-center gap-2 text-slate-600 text-sm mb-1">
                  <MapPin className="w-4 h-4 text-blue-500" /> {t.city}
                </p>
                <p className="flex items-center gap-2 text-slate-600 text-sm mb-1">
                  <Calendar className="w-4 h-4 text-emerald-500" />{" "}
                  {new Date(t.date).toLocaleDateString("fr-FR")}
                </p>
                <p className="text-sm text-slate-600 mb-3">
                  Type :{" "}
                  <span
                    className={`${
                      t.category === "Mixte"
                        ? "text-emerald-600"
                        : t.category === "Homme"
                        ? "text-blue-600"
                        : "text-pink-600"
                    } font-medium`}
                  >
                    {t.category}
                  </span>
                </p>

                <div className="flex justify-between text-sm border-t pt-3 mt-3">
                  <div className="flex items-center gap-1 text-slate-700">
                    <Users className="w-4 h-4 text-blue-600" />
                    {t.maxTeams - (t.registrations?.length ?? 0)} / {t.maxTeams}
                  </div>
                  <div className="font-semibold text-slate-800">
                    {t.price} €
                  </div>
                </div>

                <button
                  onClick={() => router.push(`/tournaments/${t.id}`)}
                  className="mt-4 w-full bg-gradient-to-r from-blue-600 to-emerald-500 hover:opacity-90 text-white font-semibold py-2 rounded-xl transition"
                >
                  S’inscrire
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center col-span-full py-10 text-slate-500">
            Aucun tournoi ne correspond à vos filtres.
          </div>
        )}
      </div>
    </AppLayout>
  );
}
