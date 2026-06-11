import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import NavBarClub from "../../../components/NavBarClub";
import Footer from "../../../components/Footer";
import HeaderClub from "../../../components/HeaderClub";
import OngletsClub from "../../../components/OngletsClub";
import { clubsApi } from "../../../services/api";

const BACKEND = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:8000";

// Extrait l'ID YouTube depuis diverses formes d'URL
function youtubeId(url) {
  if (!url) return null;
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
    /youtube\.com\/shorts\/([^?]+)/,
  ];
  for (const p of patterns) {
    const m = url.match(p);
    if (m) return m[1];
  }
  return null;
}

// Miniature YouTube ou null pour Vimeo/autre
function videoThumbnail(url) {
  const yid = youtubeId(url);
  if (yid) return `https://img.youtube.com/vi/${yid}/hqdefault.jpg`;
  return null;
}

export default function VueMedia() {
  const { id } = useParams();
  const [club, setClub]           = useState(null);
  const [medias, setMedias]       = useState([]);
  const [catActive, setCatActive] = useState("Tous");
  const [sexeActif, setSexeActif] = useState("Tous");
  const [loading, setLoading]     = useState(true);

  const token   = localStorage.getItem("access_token");
  const user    = token ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const isCoach = user?.role === "COACH";

  useEffect(() => {
    Promise.all([clubsApi.detail(id), clubsApi.medias(id, {})])
      .then(([clubData, mediasData]) => {
        setClub(clubData);
        setMedias(mediasData.results ?? mediasData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const categories = ["Tous", ...new Set(medias.map(m => m.categorie))];
  const sexes      = ["Tous", ...new Set(medias.map(m => m.genre))];

  const mediasFiltres = medias.filter(m => {
    const okCat  = catActive === "Tous" || m.categorie === catActive;
    const okSexe = sexeActif === "Tous" || m.genre === sexeActif;
    return okCat && okSexe;
  });

  function photoUrl(m) {
    if (!m.photo) return null;
    if (m.photo.startsWith("http")) return m.photo;
    return `${BACKEND}${m.photo}`;
  }

  if (loading) return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <NavBarClub />
      <div className="max-w-5xl mx-auto px-4 py-8 animate-pulse space-y-4">
        <div className="h-32 rounded-xl bg-gray-200 dark:bg-gray-700" />
        <div className="grid grid-cols-3 gap-4">
          {[1,2,3,4,5,6].map(i => <div key={i} className="h-40 rounded-xl bg-gray-200 dark:bg-gray-700" />)}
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
            <h2 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark mb-1">Mediatheque</h2>
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">Photos et videos du club.</p>
          </div>

          {medias.length > 0 && (
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4 flex flex-col gap-4">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-2">Categorie</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map(c => (
                    <button key={c} onClick={() => setCatActive(c)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${catActive === c ? "bg-orange-basket text-white border-orange-basket" : "border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket"}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-2">Genre</p>
                <div className="flex flex-wrap gap-2">
                  {sexes.map(s => (
                    <button key={s} onClick={() => setSexeActif(s)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${sexeActif === s ? "bg-blue-text text-white border-blue-text" : "border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-blue-text"}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {medias.length === 0 ? (
            <div className="text-center py-16 text-text-secondary-light dark:text-text-secondary-dark">
              <p className="text-4xl mb-4">📷</p>
              <p>Aucun media publie pour le moment.</p>
            </div>
          ) : mediasFiltres.length === 0 ? (
            <div className="text-center py-12 text-text-secondary-light dark:text-text-secondary-dark">Aucun resultat pour ces filtres.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {mediasFiltres.map(media => (
                <div key={media.id} className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden hover:-translate-y-1 transition-all">
                  <div className="relative h-40 bg-gray-100 dark:bg-bg-dark flex items-center justify-center overflow-hidden">
                    {media.format === "photo" && photoUrl(media) ? (
                      <img src={photoUrl(media)} alt={media.titre} className="w-full h-full object-cover" />
                    ) : media.format === "video" && videoThumbnail(media.video_url) ? (
                      <div className="relative w-full h-full">
                        <img src={videoThumbnail(media.video_url)} alt={media.titre} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center text-orange-basket text-xl shadow-lg">
                            ▶
                          </div>
                        </div>
                      </div>
                    ) : media.format === "video" ? (
                      <div className="flex flex-col items-center gap-2 text-text-secondary-light dark:text-text-secondary-dark">
                        <span className="text-4xl">🎬</span>
                        <span className="text-xs">Video</span>
                      </div>
                    ) : (
                      <span className="text-4xl">🖼️</span>
                    )}
                    <span className="absolute top-2 left-2 text-[10px] px-2 py-0.5 rounded-full bg-black/50 text-white font-bold">{media.genre}</span>
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark truncate mb-1">{media.titre}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-basket/10 text-orange-basket font-medium">{media.categorie}</span>
                      {media.video_url && (
                        <a href={media.video_url} target="_blank" rel="noreferrer" className="text-xs text-blue-text hover:underline">Voir</a>
                      )}
                    </div>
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
