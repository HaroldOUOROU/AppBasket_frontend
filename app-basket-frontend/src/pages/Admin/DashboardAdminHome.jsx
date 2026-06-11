import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../services/api";

const quickLinks = [
  { to: "/dashboardAdmin/coachs", title: "Valider / rejeter des coachs", emoji: "✅" },
  { to: "/dashboardAdmin/utilisateurs", title: "Gérer les comptes", emoji: "👤" },
  { to: "/dashboardAdmin/clubs", title: "Voir les clubs", emoji: "🏀" },
  { to: "/dashboardAdmin/audit-log", title: "Audit log", emoji: "🧾" },
];

export default function DashboardAdminHome() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.stats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const kpis = stats
    ? [
        { label: "Utilisateurs", value: stats.total_users, sub: `${stats.users_disabled} désactivé(s)` },
        { label: "Coachs", value: stats.total_coaches, sub: `${stats.coaches_pending} en attente` },
        { label: "Clubs", value: stats.total_clubs, sub: "enregistrés" },
        { label: "Publications", value: stats.total_publications, sub: `${stats.publications_pending ?? 0} en attente` },
      ]
    : [];

  return (
    <div className="space-y-8">
      {/* En-tête */}
      <div>
        <h1 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark">
          Dashboard Admin
        </h1>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
          Vue d'ensemble de la plateforme BasketScoop.
        </p>
      </div>

      {/* KPIs */}
      <section>
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-24 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map(k => (
              <div
                key={k.label}
                className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl p-5"
              >
                <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark font-medium uppercase tracking-wide">
                  {k.label}
                </p>
                <p className="text-3xl font-black text-text-primary-light dark:text-text-primary-dark mt-1">
                  {k.value}
                </p>
                <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
                  {k.sub}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Alertes */}
      {stats && (stats.coaches_pending > 0 || stats.users_disabled > 0 || stats.publications_pending > 0) && (
        <section className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5">
          <h2 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-3">
            À traiter
          </h2>
          <ul className="space-y-2 text-sm">
            {stats.coaches_pending > 0 && (
              <li className="flex items-center gap-3 text-text-secondary-light dark:text-text-secondary-dark">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-orange-basket/15 text-orange-basket text-xs font-bold shrink-0">
                  {stats.coaches_pending}
                </span>
                coach(s) en attente de validation
                <Link to="/dashboardAdmin/coachs" className="ml-auto text-xs text-orange-basket hover:underline shrink-0">
                  Traiter →
                </Link>
              </li>
            )}
            {stats.publications_pending > 0 && (
              <li className="flex items-center gap-3 text-text-secondary-light dark:text-text-secondary-dark">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-blue-text/15 text-blue-text text-xs font-bold shrink-0">
                  {stats.publications_pending}
                </span>
                publication(s) en attente de validation
                <Link to="/dashboardAdmin/moderation" className="ml-auto text-xs text-orange-basket hover:underline shrink-0">
                  Modérer →
                </Link>
              </li>
            )}
            {stats.users_disabled > 0 && (
              <li className="flex items-center gap-3 text-text-secondary-light dark:text-text-secondary-dark">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-red-500/15 text-red-500 text-xs font-bold shrink-0">
                  {stats.users_disabled}
                </span>
                compte(s) désactivé(s)
                <Link to="/dashboardAdmin/utilisateurs" className="ml-auto text-xs text-orange-basket hover:underline shrink-0">
                  Voir →
                </Link>
              </li>
            )}
          </ul>
        </section>
      )}

      {/* Accès rapides */}
      <section>
        <h2 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-3">
          Accès rapides
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickLinks.map(q => (
            <Link
              key={q.to}
              to={q.to}
              className="flex flex-col items-center gap-2 p-5 rounded-xl border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark hover:border-orange-basket hover:text-orange-basket transition-colors text-text-secondary-light dark:text-text-secondary-dark text-center"
            >
              <span className="text-2xl">{q.emoji}</span>
              <span className="text-xs font-semibold">{q.title}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
