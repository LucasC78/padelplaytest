"use client";

import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import Sidebar from "./Sidebar";

interface AppLayoutProps {
  children: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const pathname = usePathname();

  // Pages sans sidebar (connexion, accueil, etc.)
  const hideSidebar = ["/welcome", "/login", "/signup"];
  const hasSidebar = !hideSidebar.includes(pathname);

  // ⚙️ Simule un rôle utilisateur (plus tard récupéré via l'auth)
  const userRole = "player"; // ou "player"

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* === Sidebar === */}
      {hasSidebar && (
        <div className="fixed md:static z-50">
          <Sidebar />
        </div>
      )}

      {/* === Contenu principal === */}
      <main
        className={`flex-1 flex justify-center items-start ${
          hasSidebar ? "" : ""
        } p-6 md:p-10`}
      >
        <div className="w-full max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
