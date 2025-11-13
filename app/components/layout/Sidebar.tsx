"use client";

import { useState, useEffect } from "react";
import { Trophy, Calendar, Users, Menu, X, LogOut } from "lucide-react";
import Link from "next/link";

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const [userRole, setUserRole] = useState<"player" | "referee" | null>(null);
  const [userName, setUserName] = useState<string>("");

  // ✅ Récupère le rôle et le nom depuis le cookie via l’API
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/me", {
          credentials: "include", // envoie les cookies
        });
        const data = await res.json();

        if (res.ok && data.role) {
          setUserRole(data.role.toLowerCase());
          setUserName(data.name || "Utilisateur");
        }
      } catch (err) {
        console.error("Erreur récupération user:", err);
      }
    };

    fetchUser();
  }, []);

  return (
    <>
      {/* Overlay mobile */}
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Bouton burger mobile */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed top-4 left-4 bg-white p-2 rounded-lg shadow-md border border-slate-200 z-50"
      >
        <Menu className="w-5 h-5 text-slate-700" />
      </button>

      {/* Sidebar */}
      <aside
        className={`fixed md:static top-0 left-0 h-full w-64 bg-white border-r border-slate-200 p-6 flex flex-col justify-between transform transition-transform duration-300 z-50 ${
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Header */}
        <div>
          <div className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-blue-600 to-emerald-500 text-white p-2 rounded-xl">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-slate-800">PadelPlay</h2>
                <p className="text-xs text-slate-500">Tournois de Padel</p>
              </div>
            </div>

            <button
              className="md:hidden text-slate-500 hover:text-slate-700"
              onClick={() => setOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Menu dynamique */}
          <nav className="space-y-3">
            {userRole === "player" && (
              <>
                <Link
                  href="/dashboard"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 transition text-slate-600"
                >
                  <Trophy className="w-4 h-4" /> Tableau de bord
                </Link>

                <Link
                  href="/my-tournaments"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 transition text-slate-600"
                >
                  <Users className="w-4 h-4" /> Mes Inscriptions
                </Link>
              </>
            )}

            {userRole === "referee" && (
              <>
                <Link
                  href="/create-tournament"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 transition text-slate-600"
                >
                  <Calendar className="w-4 h-4" /> Créer un tournoi
                </Link>

                <Link
                  href="/my-created-tournaments"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 transition text-slate-600"
                >
                  <Users className="w-4 h-4" /> Mes Tournois
                </Link>
              </>
            )}

            {!userRole && (
              <p className="text-slate-400 text-sm">Chargement...</p>
            )}
          </nav>
        </div>

        {/* Footer */}
        <div className="border-t pt-4 mt-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center font-semibold text-emerald-700">
              {userName ? userName.charAt(0).toUpperCase() : "?"}
            </div>
            <div className="flex-1">
              <p className="font-medium text-slate-800 text-sm">{userName}</p>
              <p className="text-xs text-slate-500">
                {userRole === "player"
                  ? "Joueur"
                  : userRole === "referee"
                  ? "Juge-Arbitre"
                  : "Chargement..."}
              </p>
            </div>

            {/* Bouton logout */}
            <button
              onClick={async () => {
                await fetch("/api/auth/logout", { method: "POST" });
                window.location.href = "/";
              }}
              title="Se déconnecter"
              className="p-2 rounded-xl hover:bg-red-50 text-slate-500 hover:text-red-600 transition flex items-center justify-center"
            >
              <LogOut className="w-5 h-5" strokeWidth={2} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
