"use client";

import { useEffect, useState } from "react";
import {
  Trophy,
  MapPin,
  Calendar,
  Euro,
  Clock,
  Info,
  XCircle,
} from "lucide-react";
import AppLayout from "@/app/components/layout/AppLayout";
import { useRouter } from "next/navigation";

export default function MyRegistrationsPage() {
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [canceling, setCanceling] = useState<number | null>(null);
  const router = useRouter();

  // ✅ Récupérer les inscriptions du joueur connecté
  useEffect(() => {
    const fetchRegistrations = async () => {
      try {
        const userRes = await fetch("/api/auth/me", { credentials: "include" });
        if (!userRes.ok)
          throw new Error("Impossible de récupérer l'utilisateur connecté");

        const userData = await userRes.json();
        const userId = userData?.id;
        if (!userId) throw new Error("Utilisateur non identifié");

        const res = await fetch(`/api/registrations/user/${userId}`, {
          credentials: "include",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erreur de chargement");

        setRegistrations(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRegistrations();
  }, []);

  // ❌ Annuler une inscription
  const handleCancel = async (registrationId: number) => {
    if (!confirm("Souhaitez-vous vraiment annuler cette inscription ?")) return;

    try {
      setCanceling(registrationId);
      const res = await fetch(`/api/registrations/${registrationId}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur lors de l’annulation");

      // Retire la carte du tournoi annulé
      setRegistrations((prev) => prev.filter((r) => r.id !== registrationId));
    } catch (err: any) {
      alert(err.message);
    } finally {
      setCanceling(null);
    }
  };

  if (loading)
    return (
      <AppLayout>
        <div className="flex justify-center items-center h-96 text-slate-600">
          Chargement de vos inscriptions...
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

  return (
    <AppLayout>
      <main className="flex-1 p-6 md:p-10 bg-slate-50">
        {/* === Header === */}
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-3xl font-bold text-slate-800">
            Mes Inscriptions
          </h1>
          <p className="text-slate-600">
            Gérez vos inscriptions et confirmations de tournois
          </p>
        </div>

        {/* === Liste des Inscriptions === */}
        <div className="space-y-6">
          {registrations.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-200 hover:shadow-md transition"
            >
              {/* Ligne de couleur */}
              <div className="h-1 bg-gradient-to-r from-blue-600 to-emerald-500" />

              <div className="p-6 flex flex-col gap-4">
                {/* Haut de la carte */}
                <div className="flex flex-wrap justify-between items-start">
                  <div>
                    <h2 className="font-bold text-lg text-slate-900">
                      {r.tournament.name}
                    </h2>
                    <p className="flex items-center gap-2 text-slate-600 text-sm mt-1">
                      <MapPin className="w-4 h-4 text-blue-500" />{" "}
                      {r.tournament.city}
                      <span className="text-xs bg-emerald-100 text-emerald-700 font-semibold px-2 py-1 rounded-full">
                        {r.tournament.category}
                      </span>
                    </p>
                  </div>
                  <div className="flex items-center gap-2 bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium">
                    <Clock className="w-4 h-4" /> {r.status}
                  </div>
                </div>

                {/* Bloc infos */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Date</p>
                      <p className="font-semibold text-slate-800">
                        {new Date(r.tournament.date).toLocaleDateString(
                          "fr-FR",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                    <Euro className="w-5 h-5 text-emerald-600" />
                    <div>
                      <p className="text-xs text-slate-500 font-medium">Prix</p>
                      <p className="font-semibold text-slate-800">
                        {r.tournament.price} €
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-3">
                    <Trophy className="w-5 h-5 text-orange-500" />
                    <div>
                      <p className="text-xs text-slate-500 font-medium">
                        Paiement
                      </p>
                      <p className="font-semibold text-slate-800">
                        {r.status === "CONFIRMED" ? "Payé" : "Réservé"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Boutons actions */}
                <div className="flex justify-end gap-3 mt-4">
                  {/* Détails ℹ️ */}
                  <button
                    onClick={() =>
                      router.push(`/tournaments/${r.tournament.id}`)
                    }
                    className="flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium text-sm"
                  >
                    <Info className="w-4 h-4" /> Détails
                  </button>

                  {/* Annuler ❌ */}
                  <button
                    onClick={() => handleCancel(r.id)}
                    disabled={canceling === r.id}
                    className={`flex items-center gap-1 text-red-600 hover:text-red-800 font-medium text-sm ${
                      canceling === r.id ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    {canceling === r.id ? "Annulation..." : "Annuler"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Si aucune inscription */}
        {registrations.length === 0 && (
          <div className="text-center py-20">
            <div className="bg-slate-100 w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-4">
              <Trophy className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">
              Aucune inscription pour le moment
            </h3>
            <p className="text-slate-500">
              Découvrez les tournois disponibles sur la page d’accueil.
            </p>
          </div>
        )}
      </main>
    </AppLayout>
  );
}
