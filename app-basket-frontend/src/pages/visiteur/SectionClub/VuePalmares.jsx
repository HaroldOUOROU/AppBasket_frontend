import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import NavBarClub from "../../../components/NavBarClub";
import Footer from "../../../components/Footer";
import HeaderClub from "../../../components/HeaderClub";
import OngletsClub from "../../../components/OngletsClub";
import { clubsApi } from "../../../services/api";

export default function VuePalmares() {
  const { id } = useParams();
  const [club, setClub]         = useState(null);
  const [palmares, setPalmares] = useState([]);
  const [filtre, setFiltre]     = useState("Tous");
  const [loading, setLoading]   = useState(true);

  const token   = localStorage.getItem("access_token");
  const user    = token ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const isCoach = user?.role === "COACH";

  useEffect(() => {
    Promise.all([clubsApi.detail(id), clubsApi.palmares(id)])
      .then(([clubData, palmaresData]) => {
        setClub(clubData);
        setPalmares(palmaresData.results ?? palmaresData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const types = ["Tous", ...new Set(palmares.map(p => p.type))];
  const filtres = filtre === "Tous" ? palmares : palmares.filter(p => p.type === filtre);
  const annees  = [...new Set(filtres.map(p => p.annee))].sort((a, b) => b - a);

  const iconeType = t => {
    if (t?.includes("National")) return "🏆";
    if (t?.includes("Continentale")) return "🌍";
    if (t?.includes("Individuelle")) return "⭐";
    if (t?.includes("Tournoi")) return "🥇";
    return "🏅";
  };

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

        <div className="mt-6 flex flex-col gap-6">
          <div>
            <h2 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark mb-1">Palmarès du Club</h2>
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">Historique des titres et distinctions.</p>
          </div>

          {/* Stats rapides */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Total titres", val: palmares.length, icone: "🏆" },
              { label: "Nationaux", val: palmares.filter(p => p.type?.includes("National")).length, icone: "🥇" },
              { label: "Continentaux", val: palmares.filter(p => p.type?.includes("Continentale")).length, icone: "🌍" },
              { label: "Distinctions", val: palmares.filter(p => p.type?.includes("Individuelle")).length, icone: "⭐" },
            ].map(({ label, val, icone }) => (
              <div key={label} className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4 text-center">
                <span className="text-2xl">{icone}</span>
                <p className="text-2xl font-black mt-1 text-text-primary-light dark:text-text-primary-dark">{val}</p>
                <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">{label}</p>
              </div>
            ))}
          </div>

          {/* Filtres */}
          {types.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {types.map(t => (
                <button key={t} onClick={() => setFiltre(t)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${filtre === t ? "bg-orange-basket text-white border-orange-basket" : "border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"}`}>
                  {t}
                </button>
              ))}
            </div>
          )}

          {/* Timeline */}
          {palmares.length === 0 ? (
            <div className="text-center py-16 text-text-secondary-light dark:text-text-secondary-dark">
              <p className="text-4xl mb-4">🏆</p>
              <p>Aucun titre renseigné pour le moment.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {annees.map(annee => (
                <div key={annee}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-full bg-orange-basket flex items-center justify-center text-white font-black text-sm shrink-0">{annee}</div>
                    <div className="flex-1 h-px bg-border-light dark:bg-border-dark" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 ml-4">
                    {filtres.filter(p => p.annee === annee).map((titre, i) => (
                      <div key={i} className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4 flex gap-4">
                        <div className="w-10 h-10 rounded-full bg-orange-basket flex items-center justify-center text-white shrink-0">
                          {iconeType(titre.type)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-1">{titre.titre}</p>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-basket/10 text-orange-basket font-bold">{titre.type}</span>
                          {titre.description && <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-2">{titre.description}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
