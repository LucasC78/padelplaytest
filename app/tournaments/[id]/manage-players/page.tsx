"use client";

import { useEffect, useState } from "react";
import {
  Users,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowLeft,
  Trash2,
  Eye,
} from "lucide-react";
import { useRouter, useParams } from "next/navigation";
import AppLayout from "../../../components/layout/AppLayout";

export default function ManagePlayersPage() {
  const router = useRouter();
  const { id } = useParams();
  const [tournament, setTournament] = useState<any>(null);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [selectedPlayer, setSelectedPlayer] = useState<any>(null);

  // 🧩 Charger les données du tournoi et des inscriptions
  // 🧩 Charger les données du tournoi et des inscriptions
  useEffect(() => {
    const fetchData = async () => {
      try {
        const tRes = await fetch(`/api/tournaments/${id}`, {
          credentials: "include",
        });
        const tournamentData = await tRes.json();

        if (!tRes.ok)
          throw new Error(tournamentData.error || "Tournoi introuvable");

        const rRes = await fetch(`/api/registrations/tournament/${id}`, {
          credentials: "include",
        });
        const regData = await rRes.json();

        if (!rRes.ok)
          throw new Error(regData.error || "Erreur chargement joueurs");

        setTournament(tournamentData);
        setRegistrations(regData); // ✅ ici la vraie correction
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  // ✅ Accepter / refuser un duo
  const handleStatusChange = async (
    regId: number,
    status: "accepted" | "refused"
  ) => {
    setActionLoading(regId);
    try {
      const token = document.cookie.split("token=")[1];
      const res = await fetch(`/api/registrations/${regId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Erreur lors du changement de statut");

      setRegistrations((prev) =>
        prev.map((r) =>
          r.id === regId ? { ...r, status: status.toUpperCase() } : r
        )
      );
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  // ❌ Supprimer une inscription
  const handleDelete = async (regId: number) => {
    if (!confirm("Voulez-vous vraiment supprimer cette inscription ?")) return;
    setActionLoading(regId);

    try {
      const token = document.cookie.split("token=")[1];
      const res = await fetch(`/api/registrations/${regId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Erreur lors de la suppression");

      setRegistrations((prev) => prev.filter((r) => r.id !== regId));
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading)
    return (
      <AppLayout>
        <div className="flex justify-center items-center h-96 text-slate-600">
          <Loader2 className="w-6 h-6 animate-spin mr-2" /> Chargement...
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
      <main className="min-h-screen bg-slate-50 p-6 md:p-10">
        {/* === Header === */}
        <div className="flex items-center gap-5 justify-between mb-8">
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-800 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Retour
          </button>
          <h1 className="text-2xl font-bold text-slate-800">
            Gérer les Joueurs — {tournament?.name}
          </h1>
        </div>

        {/* === Liste des inscriptions === */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
          {registrations.length === 0 ? (
            <p className="text-center text-slate-500 py-10">
              Aucun joueur inscrit pour le moment.
            </p>
          ) : (
            <div className="space-y-4">
              {registrations.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col md:flex-row md:items-center justify-between border border-slate-100 rounded-xl p-4 hover:shadow-md transition"
                >
                  {/* Duo vertical */}
                  <div className="flex flex-col gap-1">
                    {/* Joueur principal */}
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-2 font-semibold text-slate-800">
                        <Users className="w-4 h-4 text-blue-600" />
                        {r.user.pseudo}
                      </p>
                      <Eye
                        className="w-5 h-5 text-slate-500 cursor-pointer hover:text-blue-600 transition"
                        onClick={() => setSelectedPlayer(r.user)}
                      />
                    </div>

                    {/* Partenaire */}
                    <div className="flex items-center justify-between">
                      <p className="flex items-center gap-2 font-semibold text-slate-800">
                        <Users className="w-4 h-4 text-blue-600 opacity-0" />
                        {r.partner.pseudo}
                      </p>
                      <Eye
                        className="w-5 h-5 text-slate-500 cursor-pointer hover:text-blue-600 transition"
                        onClick={() => setSelectedPlayer(r.partner)}
                      />
                    </div>

                    {/* Statut */}
                    <p className="text-sm text-slate-500 mt-2">
                      Statut :{" "}
                      <span
                        className={`font-medium ${
                          r.status === "ACCEPTED"
                            ? "text-emerald-600"
                            : r.status === "REFUSED"
                            ? "text-red-600"
                            : "text-yellow-600"
                        }`}
                      >
                        {r.status.toLowerCase()}
                      </span>
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 mt-3 md:mt-0">
                    {/* Ligne 1 : Accepter / Refuser */}
                    <div className="flex w-full sm:w-auto justify-center sm:justify-start gap-2 sm:gap-3">
                      {r.status !== "ACCEPTED" && (
                        <button
                          onClick={() => handleStatusChange(r.id, "accepted")}
                          disabled={actionLoading === r.id}
                          className="flex items-center justify-center gap-1 text-emerald-600 hover:text-emerald-700 w-1/2 sm:w-auto"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                          {actionLoading === r.id ? "..." : "Accepter"}
                        </button>
                      )}

                      {r.status !== "REFUSED" && (
                        <button
                          onClick={() => handleStatusChange(r.id, "refused")}
                          disabled={actionLoading === r.id}
                          className="flex items-center justify-center gap-1 text-yellow-600 hover:text-yellow-700 w-1/2 sm:w-auto"
                        >
                          <XCircle className="w-5 h-5" />
                          {actionLoading === r.id ? "..." : "Refuser"}
                        </button>
                      )}
                    </div>

                    {/* Ligne 2 : Supprimer */}
                    <div className="flex w-full sm:w-auto justify-center sm:justify-start">
                      <button
                        onClick={() => handleDelete(r.id)}
                        disabled={actionLoading === r.id}
                        className="flex items-center justify-center gap-1 text-red-600 hover:text-red-700 w-full sm:w-auto"
                      >
                        <Trash2 className="w-5 h-5" /> Supprimer
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* === Modal joueur === */}
      {selectedPlayer && (
        <div className="fixed inset-0 bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded-2xl shadow-xl p-6 w-[90%] max-w-md relative">
            <button
              onClick={() => setSelectedPlayer(null)}
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-600"
            >
              ✕
            </button>

            <h2 className="text-xl font-bold text-slate-800 mb-4">
              Fiche joueur
            </h2>

            <p className="text-slate-700 mb-2">
              <strong>Pseudo :</strong> {selectedPlayer.pseudo}
            </p>
            <p className="text-slate-700 mb-2">
              <strong>Nom/Prénom :</strong>{" "}
              {selectedPlayer.name || "Non renseigné"}
            </p>
            <p className="text-slate-700 mb-2">
              <strong>Licence :</strong>{" "}
              {selectedPlayer.licenseNumber ||
                selectedPlayer.licenceNumber ||
                selectedPlayer.numLicence ||
                selectedPlayer.license ||
                "Non communiquée"}
            </p>

            <button
              onClick={() => setSelectedPlayer(null)}
              className="mt-4 w-full bg-blue-600 text-white py-2 rounded-xl hover:bg-blue-700 transition"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
