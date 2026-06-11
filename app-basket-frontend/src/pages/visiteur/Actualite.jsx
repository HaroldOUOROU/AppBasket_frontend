import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import NavBar from "../../components/NavBar";
import Footer from "../../components/Footer";
import { publicationsApi, clubsApi } from "../../services/api";

/* ─── Utilitaires ──────────────────────────────────────────────── */
function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "À l'instant";
  if (m < 60) return `Il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Il y a ${h}h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `Il y a ${d}j`;
  return new Date(dateStr).toLocaleDateString("fr-FR");
}

function formatDateFull(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function embedUrl(url) {
  if (!url) return null;
  // YouTube
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  // Vimeo
  const vmMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vmMatch) return `https://player.vimeo.com/video/${vmMatch[1]}`;
  return null;
}

function Avatar({ club, size = "md" }) {
  const cls = size === "sm" ? "w-8 h-8 text-xs" : size === "lg" ? "w-11 h-11 text-sm" : "w-9 h-9 text-xs";
  if (club?.logo) {
    return <img src={club.logo} alt={club.nom} className={`${cls} rounded-full object-cover shrink-0`} />;
  }
  return (
    <div className={`${cls} rounded-full flex items-center justify-center text-white font-black shrink-0`}
      style={{ backgroundColor: club?.primary_color || "#EA580C" }}>
      {club?.nom?.charAt(0) || "?"}
    </div>
  );
}

/* ─── Page non connectée ────────────────────────────────────────── */
function EtatNonConnecte() {
  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark flex flex-col">
      <NavBar />
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center py-20">
        <div className="text-6xl mb-5">🔒</div>
        <h1 className="text-2xl sm:text-3xl font-black text-text-primary-light dark:text-text-primary-dark mb-3">
          Connectez-vous pour voir votre fil
        </h1>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark max-w-sm mb-8 leading-relaxed">
          Suivez vos clubs favoris et recevez leurs résultats, plannings et annonces ici.
        </p>
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
          <Link to="/loginVisiteur"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-orange-basket text-white font-bold text-sm hover:opacity-90 transition-all text-center">
            Se connecter
          </Link>
          <Link to="/registerUser"
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-border-light dark:border-border-dark text-text-primary-light dark:text-text-primary-dark font-bold text-sm hover:border-orange-basket hover:text-orange-basket transition-all text-center">
            Créer un compte
          </Link>
        </div>
      </div>
      <Footer />
    </div>
  );
}

/* ─── Page connectée ────────────────────────────────────────────── */
export default function Actualite() {
  const token = localStorage.getItem("access_token");
  if (!token) return <EtatNonConnecte />;
  return <ActualiteConnectee />;
}

function ActualiteConnectee() {
  const [mesClubs, setMesClubs]           = useState([]);
  const [publications, setPublications]   = useState([]);
  const [clubsSuggeres, setClubsSuggeres] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [clubFilter, setClubFilter]       = useState("");
  const [catFilter, setCatFilter]         = useState("");
  const [sidebarOpen, setSidebarOpen]     = useState(false); // mobile

  async function charger() {
    setLoading(true);
    try {
      const subData = await clubsApi.mySubscriptions().catch(() => []);
      const subs = subData.results ?? subData;
      // L'API retourne Subscription[] {id, club: {id, nom, logo, ...}}
      // On extrait les objets club directement
      const abonnes = subs.map(s => s.club).filter(Boolean);
      setMesClubs(abonnes);

      // Publications de tous les clubs suivis
      const toutes = [];
      await Promise.all(abonnes.map(async (club) => {
        try {
          const data = await publicationsApi.byClub(club.id);
          const pubs = data.results ?? data;
          // Injecter l'objet club complet (p.club est un ID dans la réponse API)
          pubs.forEach(p => { p.clubObj = club; });
          toutes.push(...pubs);
        } catch (_) {}
      }));
      toutes.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setPublications(toutes);

      // Suggestions
      const allData = await clubsApi.list({});
      const tous = allData.results ?? allData;
      const subIds = new Set(abonnes.map(c => Number(c.id)));
      setClubsSuggeres(tous.filter(c => !subIds.has(Number(c.id))).slice(0, 8));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { charger(); }, []);

  const feed = publications.filter(p => {
    const clubId = p.clubObj?.id ?? p.club;
    if (clubFilter && String(clubId) !== clubFilter) return false;
    if (catFilter && p.type !== catFilter) return false;
    return true;
  });

  const categories = [...new Set(publications.map(p => p.type).filter(Boolean))];

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <NavBar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">

        {/* Bouton menu mobile */}
        <button onClick={() => setSidebarOpen(o => !o)}
          className="sm:hidden mb-4 flex items-center gap-2 text-sm font-semibold text-text-primary-light dark:text-text-primary-dark px-4 py-2 rounded-xl border border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark">
          🏀 Mes clubs ({mesClubs.length})
          <span className="ml-auto">{sidebarOpen ? "▲" : "▼"}</span>
        </button>

        {/* Clubs suivis — mobile collapse */}
        {sidebarOpen && (
          <div className="sm:hidden mb-4 bg-card-light dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark p-4">
            <ClubsSidebar mesClubs={mesClubs} clubFilter={clubFilter} setClubFilter={id => { setClubFilter(id); setSidebarOpen(false); }} loading={loading} />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">

          {/* ── Sidebar gauche (desktop) ── */}
          <aside className="hidden sm:block sm:col-span-3">
            <div className="bg-card-light dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark p-4 sticky top-20">
              <p className="text-xs font-black uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-4">
                Mes clubs
              </p>
              <ClubsSidebar mesClubs={mesClubs} clubFilter={clubFilter} setClubFilter={setClubFilter} loading={loading} />
            </div>
          </aside>

          {/* ── Feed central ── */}
          <main className="sm:col-span-6 flex flex-col gap-4">

            {/* Filtres catégorie */}
            {categories.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <button onClick={() => setCatFilter("")}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${catFilter === "" ? "bg-orange-basket text-white" : "bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"}`}>
                  Tout
                </button>
                {categories.map(cat => (
                  <button key={cat} onClick={() => setCatFilter(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${catFilter === cat ? "bg-orange-basket text-white" : "bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"}`}>
                    {cat}
                  </button>
                ))}
              </div>
            )}

            {/* Publications */}
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-40 rounded-2xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
                ))}
              </div>
            ) : feed.length === 0 ? (
              <div className="text-center py-16 bg-card-light dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark">
                <p className="text-4xl mb-3">📭</p>
                <p className="font-bold text-text-primary-light dark:text-text-primary-dark mb-1">
                  {mesClubs.length === 0 ? "Aucun club suivi" : "Aucune publication"}
                </p>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark px-6">
                  {mesClubs.length === 0
                    ? "Suivez des clubs depuis l'annuaire pour voir leurs actualités."
                    : "Aucune publication ne correspond à votre sélection."}
                </p>
                {mesClubs.length === 0 && (
                  <Link to="/clubs" className="inline-block mt-4 px-5 py-2 rounded-xl bg-orange-basket text-white text-sm font-bold hover:opacity-90 transition-all">
                    Explorer les clubs
                  </Link>
                )}
              </div>
            ) : (
              feed.map(pub => <CartePub key={pub.id} pub={pub} />)
            )}
          </main>

          {/* ── Sidebar droite ── */}
          <aside className="hidden sm:block sm:col-span-3">
            <div className="bg-card-light dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark p-4 sticky top-20">
              <p className="text-xs font-black uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-4">
                Découvrir des clubs
              </p>

              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => <div key={i} className="h-12 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />)}
                </div>
              ) : clubsSuggeres.length === 0 ? (
                <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                  Vous suivez tous les clubs 🎉
                </p>
              ) : (
                <>
                  <ul className="flex flex-col gap-2">
                    {clubsSuggeres.map(club => (
                      <li key={club.id}>
                        <Link to={`/clubs/${club.id}`}
                          className="flex items-center gap-3 p-2 rounded-xl hover:bg-bg-light dark:hover:bg-gray-800 transition-colors group">
                          <Avatar club={club} size="sm" />
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark group-hover:text-orange-basket transition-colors leading-tight">
                              {club.nom}
                            </p>
                            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                              {club.ville}
                            </p>
                          </div>
                          <span className="text-[10px] font-bold text-orange-basket opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            Voir →
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link to="/clubs"
                    className="block mt-4 text-center text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-orange-basket transition-colors">
                    Voir tous les clubs →
                  </Link>
                </>
              )}
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </div>
  );
}

/* ─── Sidebar "Mes clubs" (réutilisable desktop + mobile) ──────── */
function ClubsSidebar({ mesClubs, clubFilter, setClubFilter, loading }) {
  if (loading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map(i => <div key={i} className="h-10 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />)}
      </div>
    );
  }

  if (mesClubs.length === 0) {
    return (
      <div className="text-center py-4">
        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-4 leading-relaxed">
          Vous ne suivez encore aucun club.
        </p>
        <Link to="/clubs"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-basket/10 text-orange-basket text-xs font-semibold hover:bg-orange-basket hover:text-white transition-all">
          🏟️ Explorer les clubs
        </Link>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-1">
      {/* Tous */}
      <li>
        <button onClick={() => setClubFilter("")}
          className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all text-left ${clubFilter === "" ? "bg-orange-basket/10 text-orange-basket" : "text-text-secondary-light dark:text-text-secondary-dark hover:bg-bg-light dark:hover:bg-gray-800"}`}>
          <span className="w-7 h-7 rounded-full bg-orange-basket/20 flex items-center justify-center text-xs shrink-0">📰</span>
          Tous
        </button>
      </li>
      {mesClubs.map(club => (
        <li key={club.id}>
          <button onClick={() => setClubFilter(String(club.id))}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all text-left ${clubFilter === String(club.id) ? "bg-orange-basket/10 ring-1 ring-orange-basket/20" : "hover:bg-bg-light dark:hover:bg-gray-800"}`}>
            <Avatar club={club} size="sm" />
            <div className="min-w-0">
              <p className={`text-sm font-semibold truncate leading-tight ${clubFilter === String(club.id) ? "text-orange-basket" : "text-text-primary-light dark:text-text-primary-dark"}`}>
                {club.nom}
              </p>
              <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark">{club.ville}</p>
            </div>
          </button>
        </li>
      ))}
      <li className="mt-3 pt-3 border-t border-border-light dark:border-border-dark">
        <Link to="/clubs" className="flex items-center gap-2 px-3 py-2 text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-orange-basket transition-colors rounded-xl hover:bg-bg-light dark:hover:bg-gray-800">
          + Suivre d'autres clubs
        </Link>
      </li>
    </ul>
  );
}

/* ─── Carte publication ─────────────────────────────────────────── */
function CartePub({ pub }) {
  // clubObj = objet club injecté côté frontend (pub.club = ID côté API)
  const club = pub.clubObj ?? {};

  return (
    <Link to={`/publications/${pub.id}`}
      className="block bg-card-light dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark overflow-hidden hover:border-orange-basket/40 transition-all">

      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <Avatar club={club} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark truncate">
              {club.nom}
            </span>
            {pub.type && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-basket/15 text-orange-basket font-bold">
                {pub.type}
              </span>
            )}
          </div>
          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark"
            title={formatDateFull(pub.created_at)}>
            {timeAgo(pub.created_at)}
          </p>
        </div>
        <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark shrink-0">→</span>
      </div>

      {/* Corps */}
      <div className="px-4 pb-4 flex flex-col gap-2">
        {pub.titre && (
          <h3 className="font-bold text-text-primary-light dark:text-text-primary-dark text-sm leading-snug">
            {pub.titre}
          </h3>
        )}
        {pub.contenu && (
          <p className="text-sm text-text-primary-light dark:text-text-primary-dark leading-relaxed line-clamp-3">
            {pub.contenu}
          </p>
        )}
      </div>

      {/* Photo */}
      {pub.photo && (
        <img src={pub.photo} alt="" className="w-full h-52 object-cover" />
      )}

      {/* Vidéo embarquée */}
      {pub.video_url && (() => {
        const embed = embedUrl(pub.video_url);
        return embed ? (
          <div className="aspect-video" onClick={e => e.preventDefault()}>
            <iframe src={embed} className="w-full h-full" allowFullScreen
              title="video" loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
          </div>
        ) : (
          <div className="px-4 pb-3">
            <a href={pub.video_url} target="_blank" rel="noreferrer"
              onClick={e => e.stopPropagation()}
              className="text-xs text-blue-400 hover:underline flex items-center gap-1">
              🎬 Voir la vidéo →
            </a>
          </div>
        );
      })()}
    </Link>
  );
}
