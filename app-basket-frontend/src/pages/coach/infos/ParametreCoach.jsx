import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function ParametreCoach() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [notifs, setNotifs] = useState({
    nouveauAbonne: true,
    commentairePublication: true,
    emailNotifications: true,
  });

  const [message, setMessage] = useState(null);

  function handleToggle(key) {
    setNotifs((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function handleSave() {
    // TODO: connecter à un endpoint de préférences si disponible
    setMessage("Préférences enregistrées.");
    setTimeout(() => setMessage(null), 3000);
  }

  function handleDeconnexion() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    localStorage.removeItem("coach");
    navigate("/loginCoach");
  }

  return (
    <div className="space-y-6 pb-16 max-w-2xl">
      <div>
        <h1 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
          Paramètres
        </h1>
        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1">
          Gérez vos préférences de notifications et votre session.
        </p>
      </div>

      {message && (
        <div className="px-4 py-3 rounded-xl bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400 text-sm font-semibold">
          {message}
        </div>
      )}

      {/* Compte */}
      <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark shadow-sm p-6">
        <h3 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-4">
          Mon compte
        </h3>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-orange-basket/20 flex items-center justify-center text-2xl">
            🧑‍🏫
          </div>
          <div>
            <p className="font-semibold text-text-primary-light dark:text-text-primary-dark">
              {user.first_name} {user.last_name}
            </p>
            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
              {user.email}
            </p>
          </div>
        </div>
        <div className="mt-4">
          <a
            href="/dashboardCoach/profil"
            className="text-sm text-orange-basket hover:underline font-semibold"
          >
            Modifier mon profil →
          </a>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark shadow-sm p-6">
        <h3 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-4">
          Notifications
        </h3>
        <div className="space-y-4">
          <Toggle
            label="Nouvel abonné à mon club"
            description="Recevoir une notification quand quelqu'un s'abonne"
            checked={notifs.nouveauAbonne}
            onChange={() => handleToggle("nouveauAbonne")}
          />
          <Toggle
            label="Commentaires sur mes publications"
            description="Être notifié des nouveaux commentaires"
            checked={notifs.commentairePublication}
            onChange={() => handleToggle("commentairePublication")}
          />
          <Toggle
            label="Notifications par email"
            description="Recevoir les notifications sur ma boîte mail"
            checked={notifs.emailNotifications}
            onChange={() => handleToggle("emailNotifications")}
          />
        </div>
        <button
          onClick={handleSave}
          className="mt-6 px-5 py-2 rounded-lg bg-orange-basket text-white text-sm font-semibold hover:opacity-90 transition"
        >
          Enregistrer les préférences
        </button>
      </div>

      {/* Zone danger */}
      <div className="bg-white dark:bg-card-dark rounded-xl border border-red-200 dark:border-red-800 shadow-sm p-6">
        {/* <h3 className="text-sm font-bold text-red-600 dark:text-red-400 mb-4">
          Zone de danger
        </h3> */}
        <button
          onClick={handleDeconnexion}
          className="px-5 py-2 rounded-lg border border-red-400 text-red-500 text-sm font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition"
        >
          Se déconnecter
        </button>
      </div>
    </div>
  );
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
          {label}
        </p>
        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
          {description}
        </p>
      </div>
      <button
        type="button"
        onClick={onChange}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
          checked ? "bg-orange-basket" : "bg-gray-300 dark:bg-gray-600"
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
            checked ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
    </div>
  );
}
