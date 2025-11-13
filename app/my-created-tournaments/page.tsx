"use client";

import { useEffect, useState } from "react";
import {
  Trophy,
  Calendar,
  MapPin,
  Users,
  Euro,
  Pencil,
  Trash2,
  X,
  Save,
} from "lucide-react";
import AppLayout from "@/app/components/layout/AppLayout";
import { useRouter } from "next/navigation";

export default function MyCreatedTournamentsPage() {
  const [tournaments, setTournaments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingTournament, setEditingTournament] = useState<any | null>(null);
  const [formData, setFormData] = useState<any>({});
  const router = useRouter();

  // 🔥 Charger dynamiquement les tournois créés par l’arbitre connecté
  useEffect(() => {
    const fetchTournaments = async () => {
      try {
        const res = await fetch("/api/tournaments", {
          credentials: "include",
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Erreur de chargement");

        const userRes = await fetch("/api/auth/me", {
          credentials: "include",
        });
        const userData = await userRes.json();

        if (!userRes.ok) throw new Error("Erreur utilisateur");
        if (userData.role !== "REFEREE") {
          throw new Error("Accès réservé aux arbitres");
        }

        const myTournaments = data.filter(
          (t: any) => t.organizerId === userData.id
        );

        setTournaments(myTournaments);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchTournaments();
  }, []);

  // 🗑️ Suppression d’un tournoi
  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous vraiment supprimer ce tournoi ?")) return;

    try {
      const res = await fetch(`/api/tournaments/${id}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data.error || "Erreur lors de la suppression");

      setTournaments((prev) => prev.filter((t) => t.id !== id));
      alert("Tournoi supprimé avec succès ✅");
    } catch (err: any) {
      alert(err.message);
    }
  };

  // ✏️ Ouvrir la modale d’édition
  const handleEdit = (tournament: any) => {
    setEditingTournament(tournament);
    setFormData({
      name: tournament.name,
      city: tournament.city,
      price: tournament.price,
      address: tournament.address || "",
      category: tournament.category,
      date: tournament.date.split("T")[0],
      maxTeams: tournament.maxTeams,
      level: tournament.level,
      description: tournament.description || "",
    });
  };

  // 💾 Enregistrer les modifications
  const handleSave = async () => {
    try {
      const res = await fetch(`/api/tournaments/${editingTournament.id}`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur de mise à jour");

      setTournaments((prev) =>
        prev.map((t) =>
          t.id === editingTournament.id ? { ...t, ...formData } : t
        )
      );

      setEditingTournament(null);
      alert("Tournoi mis à jour avec succès ✅");
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading)
    return (
      <AppLayout>
        <div className="flex justify-center items-center h-96 text-slate-600">
          Chargement de vos tournois...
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
      <main className="min-h-screen bg-slate-50 flex flex-col p-6 md:p-10">
        {/* === Header === */}
        <div className="text-center md:text-left mb-10">
          <h1 className="text-3xl font-bold text-slate-800">
            Mes Tournois Créés
          </h1>
          <p className="text-slate-600">
            Consultez vos tournois créés, les inscriptions et les détails
            financiers.
          </p>
        </div>

        {/* === Liste des tournois === */}
        {tournaments.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
            {tournaments.map((t) => (
              <div
                key={t.id}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md transition overflow-hidden"
              >
                <div className="h-1 bg-gradient-to-r from-blue-600 to-emerald-500" />
                <div className="p-6 flex flex-col gap-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="font-bold text-lg text-slate-900">
                        {t.name}
                      </h2>
                      <p className="flex items-center gap-2 text-slate-600 text-sm mt-1">
                        <MapPin className="w-4 h-4 text-blue-500" /> {t.city}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full ${
                        (t.registrations?.length ?? 0) >= t.maxTeams
                          ? "bg-red-100 text-red-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {(t.registrations?.length ?? 0) >= t.maxTeams
                        ? "Complet"
                        : "Ouvert"}
                    </span>
                  </div>

                  <div className="space-y-2 text-sm text-slate-700">
                    <p className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-emerald-600" />
                      {new Date(t.date).toLocaleDateString("fr-FR", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>

                    <p className="flex items-center gap-3">
                      <Trophy className="w-4 h-4 text-blue-600" /> Catégorie :{" "}
                      <span className="font-medium text-slate-900">
                        {t.level}
                      </span>
                    </p>

                    <p className="flex items-center gap-3">
                      <Users className="w-4 h-4 text-indigo-600" /> Équipes :{" "}
                      <span className="font-medium text-slate-900">
                        {t.registrations?.length ?? 0} / {t.maxTeams}
                      </span>
                    </p>

                    <p className="flex items-center gap-3">
                      <Euro className="w-4 h-4 text-emerald-600" /> Prix :{" "}
                      <span className="font-semibold text-slate-900">
                        {t.price} €
                      </span>
                    </p>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-slate-100 mt-2">
                    <button
                      onClick={() =>
                        router.push(`/tournaments/${t.id}/manage-players`)
                      }
                      className="flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition"
                    >
                      <Users className="w-4 h-4" /> Gérer les joueurs
                    </button>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleEdit(t)}
                        className="p-2 hover:bg-blue-50 rounded-lg text-blue-600"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="p-2 hover:bg-red-50 rounded-lg text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // ✅ Bloc affiché quand aucun tournoi n’existe
          <div className="text-center py-20">
            <div className="bg-slate-100 w-20 h-20 mx-auto rounded-2xl flex items-center justify-center mb-4">
              <Trophy className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">
              Aucun tournoi créé
            </h3>
            <p className="text-slate-500 mb-6">
              Vous n’avez pas encore organisé de tournoi.
            </p>
            <button
              onClick={() => router.push("/create-tournament")}
              className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white px-5 py-2 rounded-xl font-medium shadow-md hover:opacity-90 transition"
            >
              Créer un tournoi
            </button>
          </div>
        )}

        {/* 🧱 Modale d’édition */}
        {/* 🧱 Modale d’édition (style CreateTournamentPage) */}
        {/* 🧱 Modale d’édition (style CreateTournamentPage, avec address + category) */}
        {editingTournament && (
          <div className="fixed inset-0 z-50 bg-black/50 flex justify-center overflow-y-auto p-4">
            <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-2xl relative my-auto">
              {/* Bouton fermer */}
              <button
                onClick={() => setEditingTournament(null)}
                className="absolute top-4 right-4 text-slate-500 hover:text-red-500 transition"
              >
                <X className="w-6 h-6" />
              </button>

              {/* Titre */}
              <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">
                Modifier le Tournoi
              </h2>

              {/* === Formulaire === */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSave();
                }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {/* Nom */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Nom du tournoi
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                {/* Ville */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Ville
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                {/* Adresse */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Adresse
                  </label>
                  <input
                    type="text"
                    value={formData.address || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder="Ex : 25 Rue des Sports, 69007 Lyon"
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  />
                </div>
                {/* Description */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description du tournoi
                  </label>
                  <textarea
                    value={formData.description || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Ex : Tournoi convivial avec lots pour les finalistes, ouvert à tous les niveaux."
                    rows={4}
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none resize-none"
                  />
                </div>

                {/* Catégorie */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Catégorie
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  >
                    <option>Homme</option>
                    <option>Femme</option>
                    <option>Mixte</option>
                  </select>
                </div>

                {/* Niveau */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Niveau
                  </label>
                  <input
                    type="text"
                    value={formData.level}
                    onChange={(e) =>
                      setFormData({ ...formData, level: e.target.value })
                    }
                    placeholder="Ex : P1000"
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                {/* Date */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                {/* Prix */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Prix (€)
                  </label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price: Number(e.target.value),
                      })
                    }
                    min="0"
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                {/* Nombre d'équipes */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Nombre maximum d’équipes
                  </label>
                  <input
                    type="number"
                    value={formData.maxTeams}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        maxTeams: Number(e.target.value),
                      })
                    }
                    min="4"
                    className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                {/* Bouton Enregistrer */}
                <div className="md:col-span-2 mt-4">
                  <button
                    type="submit"
                    className="w-full bg-gradient-to-r from-emerald-600 to-blue-600 text-white font-semibold py-3 rounded-xl shadow-md hover:opacity-90 transition flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" /> Enregistrer les modifications
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </AppLayout>
  );
}
