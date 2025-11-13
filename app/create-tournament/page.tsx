"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import AppLayout from "@/app/components/layout/AppLayout";

export default function CreateTournamentPage() {
  const router = useRouter();

  // --- Auth ---
  const [authLoading, setAuthLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  // --- Form state ---
  const [formData, setFormData] = useState({
    name: "",
    city: "",
    address: "",
    category: "Homme",
    date: "",
    price: "",
    level: "",
    teams: "",
    description: "", // 🆕 nouveau champ
  });
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // 🧩 Vérifie l’authentification et le rôle
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/me", { credentials: "include" });
        if (!res.ok) throw new Error("Utilisateur non connecté");

        const user = await res.json();
        if (user.role !== "REFEREE") {
          router.push("/dashboard");
          return;
        }
        setAuthorized(true);
      } catch {
        router.push("/");
      } finally {
        setAuthLoading(false);
      }
    };
    checkAuth();
  }, [router]);

  if (authLoading) {
    return (
      <AppLayout>
        <div className="flex justify-center items-center h-screen text-slate-600">
          <Loader2 className="w-6 h-6 animate-spin mr-2" />
          Vérification de l’accès...
        </div>
      </AppLayout>
    );
  }

  if (!authorized) return null;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/tournaments", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          city: formData.city,
          address: formData.address,
          category: formData.category,
          date: formData.date,
          price: Number(formData.price),
          level: formData.level,
          maxTeams: Number(formData.teams),
          description: formData.description, // 🆕 envoyé au backend
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erreur lors de la création");

      setSuccess(true);
      setFormData({
        name: "",
        city: "",
        address: "",
        category: "Homme",
        date: "",
        price: "",
        level: "",
        teams: "",
        description: "", // 🆕 reset
      });
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <main className="flex flex-col items-center justify-start min-h-screen p-6 md:p-10 bg-slate-50">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-slate-800">
              Créer un Tournoi
            </h1>
            <p className="text-slate-600">
              Remplissez les informations pour publier votre tournoi.
            </p>
          </div>

          {success && (
            <div className="mb-6 bg-emerald-50 border border-emerald-300 text-emerald-700 px-4 py-3 rounded-xl flex items-center gap-2 justify-center">
              <CheckCircle2 className="w-5 h-5" />
              Tournoi créé avec succès !
            </div>
          )}

          {error && (
            <div className="mb-6 bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-xl text-center">
              ❌ {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Nom du tournoi */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nom du tournoi
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  placeholder="Ex : Open de Lyon P1000"
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Ville */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Ville
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  placeholder="Ex : Lyon"
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Adresse */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Adresse
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  placeholder="Ex : 25 Rue des Sports, 69007 Lyon"
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Description 🆕 */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description du tournoi
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Ex : Tournoi convivial ouvert à tous les niveaux, avec récompenses pour les finalistes."
                  rows={4}
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none resize-none"
                />
              </div>

              {/* Niveau */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Niveau
                </label>
                <input
                  type="text"
                  name="level"
                  value={formData.level}
                  onChange={handleChange}
                  required
                  placeholder="Ex : P1000"
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date
                </label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Prix */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Prix (€)
                </label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  min="0"
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              {/* Catégorie */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Catégorie
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  <option>Homme</option>
                  <option>Femme</option>
                  <option>Mixte</option>
                </select>
              </div>

              {/* Nombre d'équipes */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Nombre maximum d’équipes
                </label>
                <input
                  type="number"
                  name="teams"
                  value={formData.teams}
                  onChange={handleChange}
                  required
                  min="4"
                  placeholder="Ex : 32"
                  className="w-full border border-slate-300 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full ${
                loading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-gradient-to-r from-emerald-600 to-blue-600 hover:opacity-90"
              } text-white font-semibold py-3 rounded-xl shadow-md transition`}
            >
              {loading ? "Création en cours..." : "Créer le tournoi"}
            </button>
          </form>
        </div>
      </main>
    </AppLayout>
  );
}
