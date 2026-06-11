import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import NavBarClub from "../../../components/NavBarClub";
import Footer from "../../../components/Footer";
import HeaderClub from "../../../components/HeaderClub";
import OngletsClub from "../../../components/OngletsClub";
import { clubsApi } from "../../../services/api";

export default function VueJoueurPhare() {
  const { id } = useParams();
  const [club, setClub]       = useState(null);
  const [joueurs, setJoueurs] = useState([]);
  const [actif, setActif]     = useState(null);
  const [loading, setLoading] = useState(true);

  const token  = localStorage.getItem("access_token");
  const user   = token ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const isCoach = user?.role === "COACH";

  useEffect(() => {
    Promise.all([clubsApi.detail(id), clubsApi.joueursPhares(id)])
      .then(([clubData, joueursData]) => {
        setClub(clubData);
        const liste = joueursData.results ?? joueursData;
        setJoueurs(liste);
        if (liste.length > 0) setActif(liste[0]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <NavBarClub />
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse space-y-4">
        <div className="h-32 rounded-xl bg-gray-200 dark:bg-gray-700" />
        <div className="h-64 rounded-xl bg-gray-200 dark:bg-gray-700" />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <NavBarClub />
      <main className="max-w-5xl mx-auto px-4 py-8">
        {!isCoach && (
          <div className="mb-6">
            <Link to="/clubs" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border-light dark:border-border-dark hover:border-orange-basket hover:text-orange-basket transition-all text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark">
              🏟️ Annuaire des clubs
            </Link>
          </div>
        )}

        {club && <HeaderClub clubId={id} club={{ nom: club.nom, ville: club.ville, statutLabel: club.statut, areneNom: club.arena_name, areneLocalisation: club.arena_location, logo: club.logo, primaryColor: club.primary_color, followersCount: club.followers_count }} />}
        <OngletsClub baseUrl={`/clubs/${id}`} />

        <div className="mt-6">
          <h2 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark mb-2">Joueurs Phares</h2>
          <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mb-6">Les talents incontournables du club.</p>

          {joueurs.length === 0 ? (
            <div className="text-center py-16 text-text-secondary-light dark:text-text-secondary-dark">
              <p className="text-4xl mb-4">🏀</p>
              <p>Aucun joueur phare renseigné pour le moment.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Liste */}
              <div className="lg:col-span-4 space-y-3">
                {joueurs.map(j => (
                  <div key={j.id} onClick={() => setActif(j)}
                    className={`cursor-pointer rounded-2xl p-4 border-2 transition-all hover:scale-105 ${actif?.id === j.id ? "border-orange-basket bg-orange-basket/5 ring-2 ring-orange-basket/30" : "border-border-light dark:border-border-dark hover:border-orange-basket/50"}`}>
                    <div className="w-full h-32 rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-700 mb-3 flex items-center justify-center">
                      {j.photo
                        ? <img src={j.photo} alt={j.nom} className="w-full h-full object-cover" />
                        : <span className="text-4xl font-black text-orange-basket">{j.nom.charAt(0)}</span>
                      }
                    </div>
                    <h3 className="font-black text-sm text-text-primary-light dark:text-text-primary-dark truncate">{j.nom}</h3>
                    <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">{j.position} · {j.age} ans</p>
                  </div>
                ))}
              </div>

              {/* Détail */}
              {actif && (
                <div className="lg:col-span-8 bg-white dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark overflow-hidden">
                  <div className="h-48 bg-orange-basket/10 flex items-center justify-center">
                    {actif.photo
                      ? <img src={actif.photo} alt={actif.nom} className="w-full h-full object-cover" />
                      : <span className="text-8xl font-black text-orange-basket/40">{actif.nom.charAt(0)}</span>
                    }
                  </div>
                  <div className="p-6 flex flex-col gap-4">
                    <div>
                      <h2 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark">{actif.nom}</h2>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange-basket text-white font-bold">{actif.position}</span>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: "Âge", val: actif.age ? `${actif.age} ans` : "—" },
                        { label: "Taille", val: actif.height_cm ? `${actif.height_cm} cm` : "—" },
                        { label: "Poids", val: actif.weight_kg ? `${actif.weight_kg} kg` : "—" },
                      ].map(({ label, val }) => (
                        <div key={label} className="rounded-xl bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark p-3 text-center">
                          <p className="text-[10px] uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-1">{label}</p>
                          <p className="text-sm font-black text-text-primary-light dark:text-text-primary-dark">{val}</p>
                        </div>
                      ))}
                    </div>

                    {actif.wingspan_cm && (
                      <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                        📐 Envergure : <span className="font-bold text-text-primary-light dark:text-text-primary-dark">{actif.wingspan_cm} cm</span>
                      </p>
                    )}

                    {actif.bio && (
                      <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark leading-relaxed">{actif.bio}</p>
                    )}

                    {actif.video_highlights_url && (
                      <a href={actif.video_highlights_url} target="_blank" rel="noreferrer"
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-orange-basket/10 text-orange-basket text-xs font-semibold hover:bg-orange-basket hover:text-white transition-all">
                        🎬 Voir les highlights
                      </a>
                    )}

                    {actif.accomplissements?.length > 0 && (
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-widest text-orange-basket mb-2">Accomplissements</h4>
                        <ul className="space-y-1">
                          {actif.accomplissements.map(a => (
                            <li key={a.id} className="flex items-center gap-2 text-sm text-text-primary-light dark:text-text-primary-dark">
                              <span className="text-orange-basket">⭐</span> {a.titre}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
