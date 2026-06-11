import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import NavBarClub from "../../../components/NavBarClub";
import Footer from "../../../components/Footer";
import HeaderClub from "../../../components/HeaderClub";
import OngletsClub from "../../../components/OngletsClub";
import { clubsApi } from "../../../services/api";

export default function VueEffectif() {
  const { id } = useParams();
  const [club, setClub]         = useState(null);
  const [effectif, setEffectif] = useState([]);
  const [loading, setLoading]   = useState(true);

  const token   = localStorage.getItem("access_token");
  const user    = token ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const isCoach = user?.role === "COACH";

  useEffect(() => {
    Promise.all([clubsApi.detail(id), clubsApi.effectif(id)])
      .then(([clubData, effectifData]) => {
        setClub(clubData);
        setEffectif(effectifData.results ?? effectifData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const totalJoueurs   = effectif.reduce((s, c) => s + c.males_total + c.females_total, 0);
  const totalLicencies = effectif.reduce((s, c) => s + c.males_licensed + c.females_licensed, 0);
  const totalGarcons   = effectif.reduce((s, c) => s + c.males_total, 0);
  const totalFilles    = effectif.reduce((s, c) => s + c.females_total, 0);
  const pctLicencies   = totalJoueurs > 0 ? Math.round((totalLicencies / totalJoueurs) * 100) : 0;

  if (loading) return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <NavBarClub />
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse space-y-4">
        <div className="h-32 rounded-xl bg-gray-200 dark:bg-gray-700" />
        <div className="grid grid-cols-4 gap-4">
          {[1,2,3,4].map(i => <div key={i} className="h-24 rounded-xl bg-gray-200 dark:bg-gray-700" />)}
        </div>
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
            <h2 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark mb-1">Effectif</h2>
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">Repartition des joueurs par categorie.</p>
          </div>

          {effectif.length === 0 ? (
            <div className="text-center py-16 text-text-secondary-light dark:text-text-secondary-dark">
              <p className="text-4xl mb-4">👥</p>
              <p>Aucun effectif renseigne pour le moment.</p>
            </div>
          ) : (
            <>
              {/* Stats globales */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Joueurs", val: totalJoueurs },
                  { label: "Licencies", val: totalLicencies },
                  { label: "Garcons", val: totalGarcons },
                  { label: "Filles", val: totalFilles },
                ].map(({ label, val }) => (
                  <div key={label} className="bg-white dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark p-5 text-center">
                    <p className="text-xs uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-2">{label}</p>
                    <p className="text-3xl font-black text-text-primary-light dark:text-text-primary-dark">{val}</p>
                  </div>
                ))}
              </div>

              {/* Barre licences */}
              <div className="bg-white dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark p-6">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-lg font-black text-text-primary-light dark:text-text-primary-dark">Situation des licences</h3>
                    <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">{totalLicencies} licencies sur {totalJoueurs} joueurs</p>
                  </div>
                  <span className="text-3xl font-black text-green-500">{pctLicencies}%</span>
                </div>
                <div className="w-full h-3 rounded-full overflow-hidden bg-bg-light dark:bg-bg-dark">
                  <div className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-400 transition-all" style={{ width: `${pctLicencies}%` }} />
                </div>
              </div>

              {/* Cartes categories */}
              <div>
                <h3 className="text-xl font-black text-text-primary-light dark:text-text-primary-dark mb-4">Categories du club</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {effectif.map(cat => (
                    <div key={cat.id} className="bg-white dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark p-5 flex flex-col gap-4 hover:-translate-y-1 transition-all">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-orange-basket">{cat.category}</span>
                        <span className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark">{cat.males_total + cat.females_total}</span>
                      </div>
                      <div className="flex flex-col gap-2 text-xs">
                        {[
                          { label: "Garcons", val: cat.males_total },
                          { label: "Filles", val: cat.females_total },
                          { label: "Licencies", val: cat.males_licensed + cat.females_licensed, color: "text-green-500" },
                        ].map(({ label, val, color }) => (
                          <div key={label} className="flex items-center justify-between">
                            <span className="text-text-secondary-light dark:text-text-secondary-dark">{label}</span>
                            <span className={`font-bold ${color || "text-text-primary-light dark:text-text-primary-dark"}`}>{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
