import { useEffect, useState } from "react";
import { adminApi } from "../../services/api";

function StatCard({ label, value, sub, icon }) {
  return (
    <div className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl p-5 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark font-medium uppercase tracking-wide">
          {label}
        </span>
        <span className="text-xl">{icon}</span>
      </div>
      <p className="text-3xl font-black text-text-primary-light dark:text-text-primary-dark">
        {value ?? "—"}
      </p>
      {sub && (
        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">{sub}</p>
      )}
    </div>
  );
}

function Row({ label, value, total }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-sm">
        <span className="text-text-primary-light dark:text-text-primary-dark">{label}</span>
        <span className="font-semibold text-text-primary-light dark:text-text-primary-dark">{value}</span>
      </div>
      <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-orange-basket transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark text-right">{pct}%</p>
    </div>
  );
}

export default function StatistiquesAdmin() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.stats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark">
          Statistiques
        </h1>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
          Données réelles de la plateforme BasketScoop.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => (
            <div key={i} className="h-28 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
          ))}
        </div>
      ) : (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <StatCard label="Utilisateurs inscrits"    value={stats?.total_users}         icon="👥" sub={`${stats?.users_disabled ?? 0} désactivé(s)`} />
            <StatCard label="Coachs"                   value={stats?.total_coaches}        icon="🧑‍🏫" sub={`${stats?.coaches_pending ?? 0} en attente`} />
            <StatCard label="Clubs"                    value={stats?.total_clubs}          icon="🏟️" sub="enregistrés" />
            <StatCard label="Publications publiées"    value={stats?.total_publications}   icon="📰" sub={`${stats?.publications_pending ?? 0} en attente`} />
            <StatCard label="Comptes désactivés"       value={stats?.users_disabled}       icon="🚫" sub="à revoir" />
            <StatCard label="Publications en attente"  value={stats?.publications_pending} icon="⏳" sub="à valider" />
          </div>

          {/* Répartition utilisateurs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl p-5">
              <h2 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-4">
                Répartition des comptes
              </h2>
              <div className="space-y-4">
                <Row label="Utilisateurs actifs"    value={(stats?.total_users ?? 0) - (stats?.users_disabled ?? 0)} total={stats?.total_users ?? 1} />
                <Row label="Comptes désactivés"     value={stats?.users_disabled ?? 0}   total={stats?.total_users ?? 1} />
                <Row label="Coachs validés"         value={(stats?.total_coaches ?? 0) - (stats?.coaches_pending ?? 0)} total={stats?.total_coaches ?? 1} />
                <Row label="Coachs en attente"      value={stats?.coaches_pending ?? 0}  total={stats?.total_coaches ?? 1} />
              </div>
            </div>

            <div className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl p-5">
              <h2 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-4">
                Contenu
              </h2>
              <div className="space-y-4">
                <Row label="Publications publiées"  value={stats?.total_publications ?? 0} total={(stats?.total_publications ?? 0) + (stats?.publications_pending ?? 0) || 1} />
                <Row label="En attente de validation" value={stats?.publications_pending ?? 0} total={(stats?.total_publications ?? 0) + (stats?.publications_pending ?? 0) || 1} />
              </div>

              {/* Rappel actions */}
              <div className="mt-6 pt-4 border-t border-border-light dark:border-border-dark space-y-2">
                {(stats?.coaches_pending ?? 0) > 0 && (
                  <p className="text-xs text-orange-basket font-medium">
                    ⚠️ {stats.coaches_pending} coach(s) en attente de validation
                  </p>
                )}
                {(stats?.publications_pending ?? 0) > 0 && (
                  <p className="text-xs text-blue-text font-medium">
                    ⏳ {stats.publications_pending} publication(s) à modérer
                  </p>
                )}
                {(stats?.coaches_pending ?? 0) === 0 && (stats?.publications_pending ?? 0) === 0 && (
                  <p className="text-xs text-green-600 font-medium">
                    ✅ Tout est à jour, rien à traiter.
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
