"use client";

import { useState } from "react";
import { Users, Gavel, CheckCircle2, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";

export default function WelcomePage() {
  const [showModal, setShowModal] = useState(false);
  const [role, setRole] = useState<"player" | "referee" | null>(null);
  const [tab, setTab] = useState<"login" | "signup">("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    pseudo: "",
    licenceNumber: "",
  });
  const [message, setMessage] = useState("");
  const router = useRouter();

  const openModal = (selectedRole: "player" | "referee") => {
    setRole(selectedRole);
    setShowModal(true);
    setTab("login");
    setMessage("");
  };

  const closeModal = () => {
    setShowModal(false);
    setRole(null);
    setForm({
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      pseudo: "",
      licenceNumber: "",
    });
  };

  const validatePassword = (password: string) => {
    const minLength = password.length >= 12;
    const hasUppercase = /[A-Z]/.test(password);
    const hasDigit = /\d/.test(password);
    return minLength && hasUppercase && hasDigit;
  };

  // === Connexion ===
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("Connexion en cours...");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
        }),
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("✅ Connexion réussie !");
        setTimeout(() => router.push("/dashboard"), 1000);
      } else {
        setMessage(data.error || "Erreur de connexion ❌");
      }
    } catch {
      setMessage("Erreur réseau. Veuillez réessayer.");
    }
  };

  // === Inscription ===
  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validatePassword(form.password)) {
      return setMessage(
        "⚠️ Le mot de passe doit contenir au moins 12 caractères, une majuscule et un chiffre."
      );
    }

    if (form.password !== form.confirmPassword) {
      return setMessage("⚠️ Les mots de passe ne correspondent pas.");
    }

    setMessage("Création du compte...");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          role: role === "referee" ? "REFEREE" : "PLAYER",
          pseudo: form.pseudo,
          licenceNumber: form.licenceNumber,
        }),
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("✅ Compte créé avec succès !");
        setTab("login");
      } else {
        setMessage(data.error || "Erreur lors de l’inscription ❌");
      }
    } catch {
      setMessage("Erreur réseau. Veuillez réessayer.");
    }
  };

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-6 bg-gradient-to-b from-slate-50 to-blue-50 text-slate-800">
      {/* HEADER */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-slate-200">
          <Trophy className="w-5 h-5 text-blue-600" />
          <h1 className="font-bold text-xl">
            <span className="text-blue-600">Padel</span>
            <span className="text-emerald-600">Play</span>
          </h1>
          <span className="ml-2 text-sm text-white bg-gradient-to-r from-blue-600 to-emerald-500 px-3 py-1 rounded-full">
            Plateforme de tournois de padel
          </span>
        </div>

        <h2 className="text-4xl md:text-5xl font-bold mt-6">
          Bienvenue sur <span className="text-blue-700">PadelPlay</span>
        </h2>
        <p className="text-slate-600 mt-3 text-lg">
          Rejoignez la communauté et participez aux meilleurs tournois.
        </p>
      </div>

      {/* CARTES */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl">
        <RoleCard
          icon={<Users className="w-8 h-8 text-blue-600" />}
          color="blue"
          title="Je suis Joueur"
          description="Découvrez et inscrivez-vous aux tournois de padel près de chez vous. Filtrez par niveau, ville et catégorie."
          features={[
            "Parcourir tous les tournois",
            "S'inscrire facilement",
            "Gérer vos inscriptions",
          ]}
          onClick={() => openModal("player")}
        />
        <RoleCard
          icon={<Gavel className="w-8 h-8 text-emerald-600" />}
          color="emerald"
          title="Je suis Juge-Arbitre"
          description="Créez et gérez vos tournois de padel. Référencez vos événements et gérez les inscriptions des joueurs."
          features={[
            "Créer des tournois",
            "Gérer les inscriptions",
            "Abonnement 30€/mois",
          ]}
          onClick={() => openModal("referee")}
        />
      </div>

      {/* MODALE */}
      {showModal && (
        <Modal
          role={role}
          tab={tab}
          form={form}
          message={message}
          setTab={setTab}
          setForm={setForm}
          handleLogin={handleLogin}
          handleSignup={handleSignup}
          closeModal={closeModal}
          router={router}
        />
      )}
    </main>
  );
}

/* ======== COMPOSANTS ======== */

function RoleCard({ icon, color, title, description, features, onClick }: any) {
  return (
    <div
      className={`bg-white rounded-2xl border-t-4 border-${color}-600 p-8 shadow-md hover:shadow-lg transition`}
    >
      <div className="flex flex-col items-center text-center space-y-4">
        <div
          className={`w-16 h-16 bg-${color}-100 rounded-2xl flex items-center justify-center shadow-inner`}
        >
          {icon}
        </div>
        <h3 className="text-xl font-semibold">{title}</h3>
        <p className="text-slate-600 text-sm leading-relaxed">{description}</p>
        <ul className="text-left space-y-2 mt-3">
          {features.map((text: string, i: number) => (
            <li key={i} className="flex items-center gap-2 text-slate-700">
              <CheckCircle2 className={`w-4 h-4 text-${color}-500`} /> {text}
            </li>
          ))}
        </ul>
        <button
          onClick={onClick}
          className={`mt-6 w-full bg-${color}-600 hover:bg-${color}-700 text-white py-3 rounded-xl font-semibold shadow-md transition`}
        >
          Continuer →
        </button>
      </div>
    </div>
  );
}

function Modal({
  role,
  tab,
  form,
  message,
  setTab,
  setForm,
  handleLogin,
  handleSignup,
  closeModal,
  router,
}: any) {
  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      // onClick={closeModal}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full relative animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={closeModal}
          className="absolute top-3 right-3 text-slate-400 hover:text-slate-600"
        >
          ✕
        </button>

        <h3 className="text-2xl font-bold text-slate-800 text-center mb-4">
          {role === "player" ? "Espace Joueur" : "Espace Juge-Arbitre"}
        </h3>

        <div className="flex mb-6 border border-slate-200 rounded-xl overflow-hidden">
          <button
            className={`flex-1 py-2 font-semibold transition ${
              tab === "login"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
            onClick={() => setTab("login")}
          >
            Connexion
          </button>
          <button
            className={`flex-1 py-2 font-semibold transition ${
              tab === "signup"
                ? "bg-emerald-600 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
            onClick={() => setTab("signup")}
          >
            Créer un compte
          </button>
        </div>

        {/* FORM INSCRIPTION */}
        {tab === "signup" && (
          <form onSubmit={handleSignup} className="space-y-4">
            <Input
              label="Nom / Prénom"
              value={form.name}
              onChange={(v: string) => setForm({ ...form, name: v })}
            />
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(v: string) => setForm({ ...form, email: v })}
            />
            <Input
              label="Pseudo (unique)"
              value={form.pseudo}
              onChange={(v: string) => setForm({ ...form, pseudo: v })}
            />
            <Input
              label="Numéro de licence"
              value={form.licenceNumber}
              onChange={(v: string) => setForm({ ...form, licenceNumber: v })}
            />
            <Input
              label="Mot de passe"
              type="password"
              value={form.password}
              onChange={(v: string) => setForm({ ...form, password: v })}
            />
            <Input
              label="Confirmer le mot de passe"
              type="password"
              value={form.confirmPassword}
              onChange={(v: string) => setForm({ ...form, confirmPassword: v })}
            />
            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl shadow-md transition"
            >
              Créer mon compte
            </button>
          </form>
        )}

        {/* FORM LOGIN */}
        {tab === "login" && (
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={(v: string) => setForm({ ...form, email: v })}
            />
            <Input
              label="Mot de passe"
              type="password"
              value={form.password}
              onChange={(v: string) => setForm({ ...form, password: v })}
            />
            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-md transition"
            >
              Se connecter
            </button>

            {/* ✅ BOUTON MOT DE PASSE OUBLIÉ */}
            <div className="text-center mt-3">
              <button
                type="button"
                onClick={() => router.push("/forgot-password")}
                className="text-sm text-blue-600 hover:underline"
              >
                J’ai oublié mon mot de passe
              </button>
            </div>
          </form>
        )}

        {message && (
          <p className="text-center text-sm mt-4 text-slate-600">{message}</p>
        )}
      </div>
    </div>
  );
}

function Input({ label, type = "text", value, onChange }: any) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
        className="w-full border border-slate-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      />
    </div>
  );
}
