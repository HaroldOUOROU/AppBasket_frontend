import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import NavBarClub from "../../../components/NavBarClub";
import Footer from "../../../components/Footer";
import HeaderClub from "../../../components/HeaderClub";
import OngletsClub from "../../../components/OngletsClub";
import { clubsApi } from "../../../services/api";

export default function VueApropos() {
  const { id } = useParams();

  const token = localStorage.getItem("access_token");
  const user = token ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const isCoach = user?.role === "COACH";

  const [club, setClub] = useState(null);
  const [staff, setStaff] = useState([]);
  const [palmares, setPalmares] = useState([]);
  const [effectif, setEffectif] = useState([]);
  const [medias, setMedias] = useState([]);
  const [joueurs, setJoueurs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      clubsApi.detail(id),
      clubsApi.staff(id),
      clubsApi.palmares(id),
      clubsApi.effectif(id),
      clubsApi.medias(id, {}),
      clubsApi.joueursPhares(id),
    ])
      .then(([clubData, staffData, palmaresData, effectifData, mediasData, joueursData]) => {
        setClub(clubData);
        setStaff((staffData.results ?? staffData).slice(0, 3));
        setPalmares(palmaresData.results ?? palmaresData);
        setEffectif(effectifData.results ?? effectifData);
        setMedias((mediasData.results ?? mediasData).slice(0, 4));
        setJoueurs((joueursData.results ?? joueursData).slice(0, 4));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  // Calculs à partir des données d'effectif
  const totalJoueurs = effectif.reduce((s, c) => s + c.males_total + c.females_total, 0);
  const totalLicencies = effectif.reduce((s, c) => s + c.males_licensed + c.females_licensed, 0);

  // Résumé palmarès par type
  const resumePalmares = palmares.reduce((acc, p) => {
    acc[p.type] = (acc[p.type] || 0) + 1;
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
        <NavBarClub />
        <div className="max-w-5xl mx-auto px-4 py-8 space-y-4 animate-pulse">
          <div className="h-48 rounded-2xl bg-gray-200 dark:bg-gray-700" />
          <div className="h-8 rounded bg-gray-200 dark:bg-gray-700 w-1/3" />
          <div className="grid grid-cols-2 gap-4">
            <div className="h-32 rounded-xl bg-gray-200 dark:bg-gray-700" />
            <div className="h-32 rounded-xl bg-gray-200 dark:bg-gray-700" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!club) {
    return (
      <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
        <NavBarClub />
        <div className="max-w-5xl mx-auto px-4 py-16 text-center text-text-secondary-light dark:text-text-secondary-dark">
          Club introuvable.
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <NavBarClub />

      <div className="max-w-5xl mx-auto px-4 py-8 text-text-primary-light dark:text-text-primary-dark">

        {/* Bouton retour annuaire — visiteurs uniquement */}
        {!isCoach && (
          <div className="mb-6">
            <Link
              to="/clubs"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border-light dark:border-border-dark hover:border-orange-basket hover:text-orange-basket transition-all text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark"
            >
              🏟️ Annuaire des clubs
            </Link>
          </div>
        )}

        {/* Header du club */}
        <HeaderClub
          clubId={id}
          club={{
            nom: club.nom,
            ville: club.ville,
            statutLabel: club.statut,
            areneNom: club.arena_name,
            areneLocalisation: club.arena_location,
            logo: club.logo,
            banner: club.banner,
            primaryColor: club.primary_color,
            followersCount: club.followers_count,
            palmaresCount: palmares.length,
            coachWhatsapp: club.coach_whatsapp,
            coachEmail: club.coach_email,
            coachInstagram: club.coach_instagram,
            coachFacebook: club.coach_facebook,
          }}
        />

        {/* Onglets de navigation */}
        <OngletsClub baseUrl={`/clubs/${id}`} />

        {/* Contenu */}
        <div className="flex flex-col gap-6 mt-6">
          <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
            Découvrez l'essentiel du club : mission, histoire et repères clés.
          </p>

          {/* Mission + Histoire */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5">
              <h3 className="text-xs font-bold text-orange-basket uppercase tracking-widest mb-3">
                🏀 Mission
              </h3>
              <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark leading-relaxed">
                {club.mission || "Aucune mission renseignée pour le moment."}
              </p>
            </div>

            <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5">
              <h3 className="text-xs font-bold text-orange-basket uppercase tracking-widest mb-3">
                📖 Histoire
              </h3>
              <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark leading-relaxed">
                {club.vision || "Aucune histoire renseignée pour le moment."}
              </p>
            </div>
          </div>

          {/* Stats rapides */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Fondation", valeur: club.founded_year ?? "—" },
              { label: "Ville", valeur: club.ville },
              { label: "Arène", valeur: club.arena_name || "—" },
            ].map(({ label, valeur }) => (
              <div key={label} className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4 text-center">
                <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-widest mb-1">
                  {label}
                </p>
                <p className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark">
                  {valeur}
                </p>
              </div>
            ))}
            {/* Horaires d'entraînement */}
            {club.training_schedule && (
              <div className="bg-card-light dark:bg-card-dark rounded-xl border border-orange-basket/30 p-4 text-center col-span-2 sm:col-span-1">
                <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-widest mb-1">
                  🕐 Entraînements
                </p>
                <p className="text-xs font-bold text-text-primary-light dark:text-text-primary-dark leading-snug">
                  {club.training_schedule}
                </p>
              </div>
            )}
          </div>

          {/* Staff */}
          {staff.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Organisation Interne</h2>
                <Link to={`/clubs/${id}/vueStaff`} className="text-xs text-orange-basket hover:underline">
                  → Voir tout le staff
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {staff.map((membre) => (
                  <div key={membre.id} className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4 flex items-center gap-3">
                    {membre.photo ? (
                      <img src={membre.photo} alt={membre.nom} className="w-10 h-10 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-blue-text flex items-center justify-center text-white text-sm font-bold shrink-0">
                        {membre.nom.charAt(0)}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-bold">{membre.nom}</p>
                      <p className="text-xs text-orange-basket">{membre.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Effectif */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold">Effectif</h2>
              <Link to={`/clubs/${id}/vueEffectif`} className="text-xs text-orange-basket hover:underline">
                Voir l'effectif →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: "Joueurs", valeur: totalJoueurs },
                { label: "Licenciés", valeur: totalLicencies },
                { label: "Catégories", valeur: effectif.length },
                { label: "Équipes engagées", valeur: effectif.length },
              ].map((item) => (
                <div key={item.label} className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4">
                  <p className="text-[10px] uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-2">
                    {item.label}
                  </p>
                  <p className="text-2xl font-black">{item.valeur}</p>
                </div>
              ))}
            </div>

            {effectif.length > 0 && (
              <div className="mt-4 bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5">
                <h2 className="text-lg font-bold mb-1">Catégories acceptées</h2>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mb-4">
                  Le club accueille des joueurs dans{" "}
                  <span className="font-semibold text-text-primary-light dark:text-text-primary-dark">
                    {effectif.length} catégorie{effectif.length > 1 ? "s" : ""}
                  </span>{" "}
                  : {effectif.map(c => c.category).join(", ")}.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {effectif.map((cat) => (
                    <div key={cat.id} className="rounded-lg bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark p-3 text-center">
                      <p className="text-xs font-bold text-orange-basket mb-1">{cat.category}</p>
                      <p className="text-lg font-black">{cat.males_total + cat.females_total}</p>
                      <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark">joueurs</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Palmarès */}
          {Object.keys(resumePalmares).length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Palmarès du Club</h2>
                <Link to={`/clubs/${id}/vuePalmares`} className="text-xs text-orange-basket hover:underline">
                  → Historique complet
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {Object.entries(resumePalmares).map(([type, count]) => (
                  <div key={type} className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4 text-center">
                    <span className="text-2xl">🏆</span>
                    <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-widest mt-2 mb-1">
                      {type}
                    </p>
                    <p className="text-lg font-black">{count} titre{count > 1 ? "s" : ""}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Médias */}
          {medias.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Médias & Galerie</h2>
                <Link to={`/clubs/${id}/vueMedia`} className="text-xs text-orange-basket hover:underline">
                  Explorer l'album →
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {medias.map((media) => (
                  <div key={media.id} className="h-32 rounded-xl overflow-hidden border border-border-light dark:border-border-dark">
                    {media.photo ? (
                      <img src={media.photo} alt={media.titre} className="w-full h-full object-cover hover:scale-105 transition-transform cursor-pointer" />
                    ) : (
                      <div className="w-full h-full bg-bg-light dark:bg-bg-dark flex items-center justify-center text-text-secondary-light dark:text-text-secondary-dark text-xs">
                        {media.titre}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Joueurs phares */}
          {joueurs.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold">Joueurs phares</h2>
                <Link to={`/clubs/${id}/vueJoueurPhare`} className="text-xs text-orange-basket hover:underline">
                  Découvrir les talents →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {joueurs.map((joueur) => (
                  <div key={joueur.id} className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden hover:-translate-y-1 transition-all">
                    <div className="h-40 bg-orange-basket/20 flex items-center justify-center">
                      {joueur.photo ? (
                        <img src={joueur.photo} alt={joueur.nom} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-orange-basket/40 flex items-center justify-center text-white text-xl font-black">
                          {joueur.nom.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-bold">{joueur.nom}</p>
                      <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                        {joueur.position} · {joueur.age} ans
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
