import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import NavBar from "../../components/NavBar";
import Footer from "../../components/Footer";
import { publicationsApi } from "../../services/api";

/* ─── Utilitaires ──────────────────────────────────────────────── */
function formatDate(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

function embedUrl(url) {
  if (!url) return null;
  const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;
  const vmMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vmMatch) return `https://player.vimeo.com/video/${vmMatch[1]}`;
  return null;
}

function ClubAvatar({ club }) {
  if (club?.logo) {
    return <img src={club.logo} alt={club.nom}
      className="w-10 h-10 rounded-full object-cover shrink-0" />;
  }
  return (
    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0"
      style={{ backgroundColor: club?.primary_color || "#EA580C" }}>
      {club?.nom?.charAt(0) || "?"}
    </div>
  );
}

const CAT_STYLE = {
  "Actualités": "bg-blue-500/15 text-blue-400",
  "Résultat":   "bg-green-500/15 text-green-500",
  "Planning":   "bg-purple-500/15 text-purple-400",
  "Événement":  "bg-yellow-500/15 text-yellow-500",
};

/* ─── Page ──────────────────────────────────────────────────────── */
export default function PublicationDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();

  const [pub, setPub]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [imgModal, setImgModal] = useState(null); // index image en plein écran

  useEffect(() => {
    setLoading(true);
    publicationsApi.detail(id)
      .then(setPub)
      .catch(() => navigate(-1))
      .finally(() => setLoading(false));
  }, [id]);

  /* ── Skeleton ── */
  if (loading) {
    return (
      <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
        <NavBar />
        <div className="max-w-2xl mx-auto px-4 py-8 space-y-4 animate-pulse">
          <div className="h-5 w-20 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="h-56 bg-gray-200 dark:bg-gray-700 rounded-2xl" />
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full" />
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (!pub) return null;

  // L'API retourne club_nom et club_logo au niveau racine
  const club = {
    id:            pub.club,
    nom:           pub.club_nom   ?? "",
    logo:          pub.club_logo  ?? null,
    primary_color: null,
  };
  const photo = pub.photo ?? null;

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <NavBar />

      {/* Photo plein écran */}
      {imgModal !== null && photo && (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
          onClick={() => setImgModal(null)}>
          <img src={photo} alt=""
            className="max-w-full max-h-[90vh] rounded-xl object-contain"
            onClick={e => e.stopPropagation()} />
          <button onClick={() => setImgModal(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 text-white text-xl hover:bg-white/40 transition-all flex items-center justify-center">
            ✕
          </button>
        </div>
      )}

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-5">

        {/* Retour */}
        <button onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-text-secondary-light dark:text-text-secondary-dark hover:text-orange-basket transition-colors self-start">
          ← Retour
        </button>

        {/* ── Publication ── */}
        <article className="bg-card-light dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark overflow-hidden">

          {/* En-tête club */}
          <div className="flex items-center gap-3 px-5 pt-5 pb-4 border-b border-border-light dark:border-border-dark">
            <ClubAvatar club={club} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Link to={`/clubs/${club.id}`}
                  className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark hover:text-orange-basket transition-colors">
                  {club.nom}
                </Link>
                {pub.type && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${CAT_STYLE[pub.type] ?? "bg-gray-200/20 text-gray-400"}`}>
                    {pub.type}
                  </span>
                )}
              </div>
              <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-0.5 capitalize">
                {formatDate(pub.created_at)}
              </p>
            </div>
          </div>

          {/* Contenu */}
          <div className="px-5 py-5 flex flex-col gap-4">
            {pub.titre && (
              <h1 className="text-xl font-black text-text-primary-light dark:text-text-primary-dark leading-snug">
                {pub.titre}
              </h1>
            )}
            {pub.contenu && (
              <p className="text-sm text-text-primary-light dark:text-text-primary-dark leading-relaxed whitespace-pre-line">
                {pub.contenu}
              </p>
            )}
          </div>

          {/* Photo unique */}
          {photo && (
            <div className="cursor-pointer group overflow-hidden" onClick={() => setImgModal(0)}>
              <img src={photo} alt=""
                className="w-full max-h-[500px] object-cover group-hover:scale-105 transition-transform duration-300" />
              <p className="text-[10px] text-center text-white/60 bg-black/40 py-1">
                Cliquez pour agrandir
              </p>
            </div>
          )}

          {/* Vidéo */}
          {pub.video_url && (() => {
            const embed = embedUrl(pub.video_url);
            return (
              <div className="px-5 pb-4">
                {embed ? (
                  <div className="aspect-video rounded-xl overflow-hidden">
                    <iframe src={embed} className="w-full h-full" allowFullScreen
                      title="video" loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
                  </div>
                ) : (
                  <a href={pub.video_url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 px-4 py-3 rounded-xl bg-blue-500/10 text-blue-400 text-sm font-semibold hover:bg-blue-500/20 transition-colors">
                    🎬 Voir la vidéo →
                  </a>
                )}
              </div>
            );
          })()}

          {/* Pied de page — lien vers le club */}
          <div className="px-5 py-4 border-t border-border-light dark:border-border-dark flex items-center justify-between">
            <Link to={`/clubs/${club.id}`}
              className="text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-orange-basket transition-colors font-semibold flex items-center gap-1.5">
              🏀 Voir le profil de {club.nom}
            </Link>
            <Link to="/actualites"
              className="text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-orange-basket transition-colors">
              ← Fil d'actualité
            </Link>
          </div>
        </article>

      </main>
      <Footer />
    </div>
  );
}
