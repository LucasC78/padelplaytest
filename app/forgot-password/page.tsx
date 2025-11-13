"use client";

import { useState } from "react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      setMsg(
        data.message ||
          "Si un compte existe avec cet email, un lien de réinitialisation vous sera envoyé."
      );
    } catch {
      setMsg("Erreur réseau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
      <div className="bg-white p-8 rounded-2xl border shadow-md max-w-md w-full">
        <h1 className="text-2xl font-bold text-slate-800 mb-4">
          Mot de passe oublié
        </h1>

        <p className="text-slate-600 mb-6 text-sm">
          Entrez votre email pour recevoir un lien de réinitialisation.
        </p>

        <form onSubmit={onSubmit} className="space-y-4">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Votre email"
            className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition"
          >
            {loading ? "Envoi..." : "Envoyer le lien"}
          </button>
        </form>

        {msg && <p className="text-slate-700 text-sm mt-4">{msg}</p>}
      </div>
    </main>
  );
}
