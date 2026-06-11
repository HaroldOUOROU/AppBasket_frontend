import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { clubsApi, publicationsApi } from "../../services/api";

const TYPE_ICON = {
  Actualités: "📰",
  Résultat: "🏆",
  Planning: "📅",
  Événement: "⭐",
};

const STATUT_BADGE = {
  en_attente: {
    label: "En attente",
    cls: "bg-orange-basket/15 text-orange-basket",
  },
  publie: { label: "Publié", cls: "bg-green-500/10 text-green-600" },
  refuse: { label: "Refusé", cls: "bg-red-500/10 text-red-500" },
};

export default function DashboardHome() {
  const [club, setClub] = useState(null);
  const [stats, setStats] = useState(null);
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    const coachData = JSON.parse(localStorage.getItem("coach") || "{}");
    const clubId = coachData.club;

    if (!clubId) {
      setLoading(false);
      return;
    }

    Promise.all([
      clubsApi.detail(clubId),
      clubsApi.effectif(clubId),
      clubsApi.staff(clubId),
      clubsApi.palmares(clubId),
      // On récupère les publications du coach via son club
      fetch(`/api/publications/club/${clubId}/`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      }).then((r) => r.json()),
    ])
      .then(([clubDetail, effectifRaw, staffRaw, palmaresRaw, pubsRaw]) => {
        setClub(clubDetail);

        const effectif = effectifRaw.results ?? effectifRaw;
        const staff = staffRaw.results ?? staffRaw;
        const palmares = palmaresRaw.results ?? palmaresRaw;

        const totalJoueurs = effectif.reduce(
          (s, c) => s + (c.males_total || 0) + (c.females_total || 0),
          0,
        );
        const licencies = effectif.reduce(
          (s, c) => s + (c.males_licensed || 0) + (c.females_licensed || 0),
          0,
        );

        const listePubs = pubsRaw.results ?? pubsRaw;
        setStats({
          totalJoueurs,
          licencies,
          staff: staff.length,
          palmares: palmares.length,
        });
        setPublications(listePubs.slice(0, 5));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-6 space-y-4 animate-pulse">
        <div className="h-20 rounded-xl bg-gray-200 dark:bg-gray-700" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-24 rounded-xl bg-gray-200 dark:bg-gray-700"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      {/* Bannière club */}
      <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 flex items-center gap-4">
        {club?.logo ? (
          <img
            src={club.logo}
            alt={club.nom}
            className="w-14 h-14 rounded-xl object-cover shrink-0"
          />
        ) : (
          <div className="w-14 h-14 rounded-xl bg-orange-basket/15 flex items-center justify-center text-2xl shrink-0">
            🏀
          </div>
        )}
        <div>
          <h1 className="text-xl font-black text-text-primary-light dark:text-text-primary-dark">
            {club ? club.nom : "Mon Club"}
          </h1>
          <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
            Bonjour Coach {user.first_name}. Bienvenue sur votre tableau de bord !
          </p>
          {club && (
            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
              📍 {club.ville}
              {club.statut ? ` · ${club.statut}` : ""}
            </p>
          )}
        </div>
      </div>

      {/* Avertissement pas de club */}
      {!club && (
        <div className="p-4 rounded-xl border border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 text-sm">
          ⚠️ Aucun club ne vous est encore associé. Contactez l'administrateur.
        </div>
      )}

      {/* Statistiques */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon="👥"
            label="Joueurs"
            value={stats.totalJoueurs}
            sub={`${stats.licencies} licenciés`}
          />
          <StatCard icon="🧑‍🏫" label="Staff" value={stats.staff} sub="membres" />
          <StatCard
            icon="🏆"
            label="Palmarès"
            value={stats.palmares}
            sub="titres"
          />
          <StatCard
            icon="📰"
            label="Publications"
            value={publications.length}
            sub="récentes"
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Publications récentes */}
        <div className="lg:col-span-2 bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border-light dark:border-border-dark">
            <h2 className="font-bold text-text-primary-light dark:text-text-primary-dark">
              Publications récentes
            </h2>
            <Link
              to="/dashboardCoach/publication"
              className="text-xs text-orange-basket font-semibold hover:underline"
            >
              Voir tout →
            </Link>
          </div>

          {publications.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mb-3">
                Aucune publication pour l'instant.
              </p>
              <Link
                to="/dashboardCoach/publication"
                className="inline-block px-4 py-2 rounded-lg bg-orange-basket text-white text-xs font-bold hover:opacity-90 transition"
              >
                Créer la première →
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border-light dark:divide-border-dark">
              {publications.map((pub) => {
                const badge = STATUT_BADGE[pub.statut] ?? STATUT_BADGE.publie;
                return (
                  <li
                    key={pub.id}
                    className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                  >
                    <span className="text-xl shrink-0">
                      {TYPE_ICON[pub.type] ?? "📰"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark truncate">
                        {pub.titre}
                      </p>
                      <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                        {new Date(pub.created_at).toLocaleDateString("fr-FR")}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full font-semibold shrink-0 ${badge.cls}`}
                    >
                      {badge.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Accès rapides */}
        <div className="flex flex-col gap-3">
          <h2 className="font-bold text-text-primary-light dark:text-text-primary-dark px-1">
            Accès rapides
          </h2>
          {[
            {
              to: "/dashboardCoach/publication",
              icon: "🚀",
              label: "Nouvelle publication",
            },
            {
              to: "/dashboardCoach/effectif",
              icon: "👥",
              label: "Gérer l'effectif",
            },
            {
              to: "/dashboardCoach/staff",
              icon: "🧑‍🏫",
              label: "Gérer le staff",
            },
            {
              to: "/dashboardCoach/medias",
              icon: "📷",
              label: "Ajouter des médias",
            },
            {
              to: "/dashboardCoach/profilClub",
              icon: "🏠",
              label: "Profil du club",
            },
          ].map(({ to, icon, label }) => (
            <Link
              key={to}
              to={to}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket transition-all"
            >
              <span className="text-lg">{icon}</span>
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub }) {
  return (
    <div className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl p-4 flex flex-col gap-1">
      <div className="flex items-center gap-2 text-text-secondary-light dark:text-text-secondary-dark text-xs font-medium uppercase tracking-wide">
        <span>{icon}</span>
        <span>{label}</span>
      </div>
      <p className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark">
        {value}
      </p>
      <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
        {sub}
      </p>
    </div>
  );
}
