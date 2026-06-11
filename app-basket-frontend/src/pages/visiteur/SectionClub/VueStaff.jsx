import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import NavBarClub from "../../../components/NavBarClub";
import Footer from "../../../components/Footer";
import HeaderClub from "../../../components/HeaderClub";
import OngletsClub from "../../../components/OngletsClub";
import { clubsApi } from "../../../services/api";

const BACKEND = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:8000";

export default function VueStaff() {
  const { id } = useParams();
  const [club, setClub]   = useState(null);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  const token   = localStorage.getItem("access_token");
  const user    = token ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const isCoach = user?.role === "COACH";

  useEffect(() => {
    Promise.all([clubsApi.detail(id), clubsApi.staff(id)])
      .then(([clubData, staffData]) => {
        setClub(clubData);
        setStaff(staffData.results ?? staffData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  function photoUrl(membre) {
    if (!membre.photo) return null;
    if (membre.photo.startsWith("http")) return membre.photo;
    return `${BACKEND}${membre.photo}`;
  }

  const sections = [
    { titre: "Direction Technique", roles: ["Entraineur Principal", "Entraineur Adjoint", "Entraîneur Principal", "Entraîneur Adjoint"] },
    { titre: "Preparation Physique", roles: ["Preparateur Physique", "Préparateur Physique", "Kinesitherapeute", "Kinésithérapeute"] },
    { titre: "Administration", roles: ["Manager Sportif", "Secretaire General", "Secrétaire Général"] },
  ];

  if (loading) return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <NavBarClub />
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse space-y-4">
        <div className="h-32 rounded-xl bg-gray-200 dark:bg-gray-700" />
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-20 rounded-xl bg-gray-200 dark:bg-gray-700" />)}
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

        <div className="mt-6 flex flex-col gap-8">
          <div>
            <h2 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark mb-1">Organisation Interne</h2>
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">{staff.length} membre{staff.length !== 1 ? "s" : ""} dans le staff.</p>
          </div>

          {staff.length === 0 ? (
            <div className="text-center py-16 text-text-secondary-light dark:text-text-secondary-dark">
              <p className="text-4xl mb-4">👤</p>
              <p>Aucun membre du staff renseigne pour le moment.</p>
            </div>
          ) : (
            sections.map(section => {
              const membres = staff.filter(m => section.roles.includes(m.role));
              if (membres.length === 0) return null;
              return (
                <div key={section.titre}>
                  <div className="flex items-center gap-3 mb-4">
                    <h3 className="text-lg font-black text-text-primary-light dark:text-text-primary-dark">{section.titre}</h3>
                    <div className="flex-1 h-px bg-border-light dark:bg-border-dark" />
                  </div>
                  <div className="flex flex-col gap-3">
                    {membres.map(membre => (
                      <div key={membre.id} className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 flex gap-4 hover:-translate-y-0.5 transition-all">
                        <div className="w-16 h-16 rounded-full overflow-hidden shrink-0">
                          {photoUrl(membre) ? (
                            <img src={photoUrl(membre)} alt={membre.nom} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full bg-blue-text flex items-center justify-center text-white font-bold text-lg">
                              {membre.nom.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-text-primary-light dark:text-text-primary-dark">{membre.nom}</h4>
                          <p className="text-xs text-orange-basket font-semibold mb-2">{membre.role}</p>
                          {membre.bio && <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark leading-relaxed">{membre.bio}</p>}
                          <div className="flex flex-wrap gap-4 mt-2 text-[10px] text-text-secondary-light dark:text-text-secondary-dark">
                            {membre.experience_years > 0 && <span>⏱ {membre.experience_years} ans d'expérience</span>}
                            {membre.licence && <span>🪪 Licence : {membre.licence}</span>}
                          </div>
                          {membre.contact && (
                            <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-basket/10 border border-orange-basket/20 text-xs text-orange-basket font-medium">
                              📞 {membre.contact}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
