import { useState, useEffect, useRef } from "react";
import { publicationsApi } from "../../services/api";

/* ─── Constantes alignées sur le backend ───────────────────────── */
// model Publication.Type choices: 'Actualités', 'Résultat', 'Planning', 'Événement'
const TYPES = ["Actualités", "Résultat", "Planning", "Événement"];

const TYPE_STYLE = {
  "Actualités": "bg-blue-500/20 text-blue-400",
  "Résultat":   "bg-green-500/20 text-green-400",
  "Planning":   "bg-purple-500/20 text-purple-400",
  "Événement":  "bg-yellow-500/20 text-yellow-500",
};

const TYPE_ICON = {
  "Actualités": "📰",
  "Résultat":   "🏆",
  "Planning":   "📅",
  "Événement":  "⭐",
};

function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "À l'instant";
  if (m < 60) return `Il y a ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Il y a ${h}h`;
  const d = Math.floor(h / 24);
  if (d < 7) return `Il y a ${d} jour${d > 1 ? "s" : ""}`;
  return new Date(dateStr).toLocaleDateString("fr-FR");
}

function formatDateFull(dateStr) {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

/* ─── Modale de confirmation ────────────────────────────────────── */
function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card-light dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark p-6 max-w-sm w-full shadow-2xl">
        <p className="text-sm text-text-primary-light dark:text-text-primary-dark mb-6 leading-relaxed">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-border-light dark:border-border-dark text-sm text-text-secondary-light dark:text-text-secondary-dark hover:border-gray-400 transition-all">
            Annuler
          </button>
          <button onClick={onConfirm}
            className="px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-bold hover:opacity-90 transition-all">
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Formulaire création / édition ─────────────────────────────── */
function FormulairePublication({ pubAEditer, onSaved, onCancel }) {
  const user    = JSON.parse(localStorage.getItem("user") || "null");
  const isEdit  = !!pubAEditer;

  // Champs alignés sur le modèle backend : titre, contenu, type, photo, video_url
  const [titre,    setTitre]    = useState(pubAEditer?.titre     ?? "");
  const [contenu,  setContenu]  = useState(pubAEditer?.contenu   ?? "");
  const [type,     setType]     = useState(pubAEditer?.type      ?? "Actualités");
  const [photo,    setPhoto]    = useState(null);   // fichier image (une seule)
  const [preview,  setPreview]  = useState(null);   // URL de prévisualisation
  const [videoUrl, setVideoUrl] = useState(pubAEditer?.video_url ?? "");
  const [loading,  setLoading]  = useState(false);
  const [erreur,   setErreur]   = useState(null);
  const fileRef = useRef();

  function choisirPhoto(fichier) {
    if (!fichier) return;
    if (!fichier.type.startsWith("image/")) {
      setErreur("Seules les images sont acceptées.");
      return;
    }
    setPhoto(fichier);
    setPreview(URL.createObjectURL(fichier));
    setErreur(null);
  }

  function retirerPhoto() {
    setPhoto(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErreur(null);

    if (!titre.trim()) {
      setErreur("Le titre est obligatoire.");
      return;
    }
    if (!contenu.trim()) {
      setErreur("Le contenu est obligatoire.");
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem("access_token");
      if (isEdit) {
        const fd = new FormData();
        fd.append("titre", titre);
        fd.append("contenu", contenu);
        fd.append("type", type);
        if (videoUrl) fd.append("video_url", videoUrl);
        if (photo) fd.append("photo", photo);
        const res = await fetch(`/api/publications/${pubAEditer.id}/edit/`, {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(Object.values(data).flat().join(" ") || `Erreur ${res.status}`);
        }
      } else {
        // Création
        const fd = new FormData();
        fd.append("titre", titre);
        fd.append("contenu", contenu);
        fd.append("type", type);
        if (photo) fd.append("photo", photo);
        if (videoUrl) fd.append("video_url", videoUrl);

        const res = await fetch("/api/publications/create/", {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
          body: fd,
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          const msg = Object.values(data).flat().join(" ") || `Erreur ${res.status}`;
          throw new Error(msg);
        }
      }
      onSaved();
    } catch (err) {
      setErreur(err.message || "Erreur lors de la publication.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-card-light dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark p-5 sm:p-6 shadow-sm">

      {/* En-tête */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-orange-basket flex items-center justify-center text-white text-sm font-black shrink-0">
            {user?.first_name?.charAt(0) || "C"}
          </div>
          <div>
            <p className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark">
              {isEdit ? "Modifier la publication" : "Nouveau post"}
            </p>
            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
              {user?.first_name} {user?.last_name}
            </p>
          </div>
        </div>
        {onCancel && (
          <button onClick={onCancel}
            className="text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-red-400 transition-colors">
            ✕ Annuler
          </button>
        )}
      </div>

      {erreur && (
        <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
          {erreur}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">

        {/* Type */}
        <div className="flex flex-wrap gap-2">
          {TYPES.map(t => (
            <button key={t} type="button" onClick={() => setType(t)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                type === t
                  ? "bg-orange-basket border-orange-basket text-white"
                  : "border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"
              }`}>
              {TYPE_ICON[t]} {t}
            </button>
          ))}
        </div>

        {/* Titre — obligatoire */}
        <input type="text" value={titre} onChange={e => setTitre(e.target.value)}
          placeholder="Titre *"
          required
          className="w-full px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-sm text-text-primary-light dark:text-text-primary-dark placeholder-gray-400 outline-none focus:border-orange-basket transition-colors" />

        {/* Contenu — obligatoire */}
        <textarea rows={4} value={contenu} onChange={e => setContenu(e.target.value)}
          placeholder="Quoi de neuf pour l'équipe ? *"
          required
          className="w-full px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-sm text-text-primary-light dark:text-text-primary-dark placeholder-gray-400 outline-none focus:border-orange-basket transition-colors resize-none" />

        {/* Lien vidéo (YouTube, Vimeo…) */}
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark">
          <span className="text-xl shrink-0">🎬</span>
          <input
            type="url"
            value={videoUrl}
            onChange={e => setVideoUrl(e.target.value)}
            placeholder="Lien vidéo YouTube / Vimeo (optionnel)"
            className="flex-1 outline-none text-sm text-text-primary-light dark:text-text-primary-dark placeholder-gray-400 bg-transparent"
          />
          {videoUrl && (
            <button type="button" onClick={() => setVideoUrl("")}
              className="text-xs text-red-400 hover:text-red-500 shrink-0">✕</button>
          )}
        </div>

        {/* Photo (une seule) */}
        {preview ? (
          <div className="relative group rounded-xl overflow-hidden">
            <img src={preview} alt="" className="w-full h-48 object-cover" />
            <button type="button" onClick={retirerPhoto}
              className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500/90 text-white text-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              ✕
            </button>
          </div>
        ) : (
          <label
            className="flex items-center gap-3 px-4 py-3 rounded-xl border-2 border-dashed border-border-light dark:border-border-dark cursor-pointer hover:border-orange-basket transition-colors text-sm text-text-secondary-light dark:text-text-secondary-dark"
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); choisirPhoto(e.dataTransfer.files[0]); }}>
            <span className="text-xl">🖼️</span>
            <span>Ajouter une photo <span className="text-xs opacity-60">(optionnel)</span></span>
            <input ref={fileRef} type="file" accept="image/*" className="hidden"
              onChange={e => choisirPhoto(e.target.files[0])} />
          </label>
        )}

        {/* Bouton publier */}
        <div className="flex justify-end">
          <button type="submit" disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-orange-basket text-white text-sm font-bold hover:opacity-90 disabled:opacity-60 transition-all">
            {loading
              ? (isEdit ? "Enregistrement..." : "Publication...")
              : (isEdit ? "💾 Enregistrer" : "🚀 Publier")}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ─── Carte d'une publication ────────────────────────────────────── */
function CartePublication({ pub, onEdit, onDeleted }) {
  const [confirmer,   setConfirmer]   = useState(false);
  const [suppression, setSuppression] = useState(false);

  async function supprimer() {
    setSuppression(true);
    try {
      await publicationsApi.delete(pub.id);
      onDeleted(pub.id);
    } catch (e) {
      alert("Erreur lors de la suppression : " + (e.message || "Réessayez."));
    } finally {
      setSuppression(false);
      setConfirmer(false);
    }
  }

  const typeStyle = TYPE_STYLE[pub.type] ?? "bg-gray-200/20 text-gray-400";
  const typeIcon  = TYPE_ICON[pub.type]  ?? "📰";

  return (
    <>
      {confirmer && (
        <ConfirmModal
          message="Supprimer cette publication définitivement ?"
          onConfirm={supprimer}
          onCancel={() => setConfirmer(false)}
        />
      )}

      <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4 flex items-start gap-4">
        {/* Icône type */}
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 ${typeStyle}`}>
          {typeIcon}
        </div>

        {/* Contenu */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${typeStyle}`}>
              {pub.type || "—"}
            </span>
            {/* Badge statut */}
            {pub.statut === "en_attente" && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-orange-500/20 text-orange-400 border border-orange-400/30">
                ⏳ En attente
              </span>
            )}
            {pub.statut === "publie" && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-green-500/20 text-green-400 border border-green-400/30">
                ✅ Publié
              </span>
            )}
            {pub.statut === "refuse" && (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-red-500/20 text-red-400 border border-red-400/30">
                ❌ Refusé
              </span>
            )}
            <span className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark"
              title={formatDateFull(pub.created_at)}>
              {timeAgo(pub.created_at)}
            </span>
          </div>
          {/* Motif de refus */}
          {pub.statut === "refuse" && pub.motif_refus && (
            <div className="mt-1 mb-1 px-3 py-2 rounded-lg bg-red-500/10 border border-red-400/20 text-xs text-red-400">
              <span className="font-bold">Motif :</span> {pub.motif_refus}
            </div>
          )}

          <h3 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-1 truncate">
            {pub.titre}
          </h3>
          {pub.contenu && (
            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark line-clamp-2 leading-relaxed">
              {pub.contenu}
            </p>
          )}

          {pub.photo && (
            <img src={pub.photo} alt=""
              className="mt-2 w-16 h-16 rounded-lg object-cover" />
          )}
          {pub.video_url && (
            <a href={pub.video_url} target="_blank" rel="noreferrer"
              className="mt-1 flex items-center gap-1 text-[10px] text-blue-400 hover:underline">
              🎬 Voir la vidéo
            </a>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button onClick={() => onEdit(pub)}
            className="w-8 h-8 rounded-lg border border-border-light dark:border-border-dark flex items-center justify-center text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket transition-all text-sm">
            ✏️
          </button>
          <button onClick={() => setConfirmer(true)} disabled={suppression}
            className="w-8 h-8 rounded-lg border border-border-light dark:border-border-dark flex items-center justify-center text-text-secondary-light dark:text-text-secondary-dark hover:border-red-400 hover:text-red-400 transition-all text-sm disabled:opacity-50">
            🗑️
          </button>
        </div>
      </div>
    </>
  );
}

/* ─── Page principale ───────────────────────────────────────────── */
export default function Publication() {
  const [publications, setPublications] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [modeEdit,     setModeEdit]     = useState(null);
  const [showForm,     setShowForm]     = useState(false);
  const [filtreType,   setFiltreType]   = useState("");
  const [filtreStatut, setFiltreStatut] = useState("");

  async function charger() {
    setLoading(true);
    try {
      const data = await publicationsApi.mesByPublications();
      const pubs = data.results ?? data;
      pubs.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
      setPublications(pubs);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { charger(); }, []);

  function apresPublication() {
    setShowForm(false);
    setModeEdit(null);
    charger();
  }

  function pubSupprimee(id) {
    setPublications(prev => prev.filter(p => p.id !== id));
  }

  const feed = publications
    .filter(p => !filtreType   || p.type   === filtreType)
    .filter(p => !filtreStatut || p.statut === filtreStatut);

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* En-tête */}
      <div className="px-4 sm:px-6 py-4 border-b border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark">
        <h1 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark">
          Publications
        </h1>
        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
          Publiez des actualités, résultats et plannings visibles par vos abonnés.
        </p>
      </div>

      <main className="flex-1 p-4 sm:p-6 flex flex-col gap-6">

        {/* Formulaire nouveau post */}
        {!modeEdit && (
          showForm ? (
            <FormulairePublication onSaved={apresPublication} onCancel={() => setShowForm(false)} />
          ) : (
            <button onClick={() => setShowForm(true)}
              className="flex items-center gap-4 p-4 bg-card-light dark:bg-card-dark rounded-2xl border-2 border-dashed border-border-light dark:border-border-dark hover:border-orange-basket transition-all group">
              <div className="w-10 h-10 rounded-full bg-orange-basket flex items-center justify-center text-white font-black text-lg group-hover:scale-110 transition-transform shrink-0">
                +
              </div>
              <div className="text-left">
                <p className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark group-hover:text-orange-basket transition-colors">
                  Créer une nouvelle publication
                </p>
                <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                  Actualité, résultat, planning…
                </p>
              </div>
            </button>
          )
        )}

        {/* Formulaire édition */}
        {modeEdit && (
          <FormulairePublication
            pubAEditer={modeEdit}
            onSaved={apresPublication}
            onCancel={() => setModeEdit(null)}
          />
        )}

        {/* Liste */}
        <div>
          <div className="flex flex-col gap-3 mb-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-base font-bold text-text-primary-light dark:text-text-primary-dark">
                Mes publications
                {publications.length > 0 && (
                  <span className="ml-2 text-xs font-normal text-text-secondary-light dark:text-text-secondary-dark">
                    ({publications.length})
                  </span>
                )}
              </h2>
            </div>
            {/* Filtres statut */}
            <div className="flex items-center gap-2 flex-wrap">
              {[
                { val: "",           label: "Tous" },
                { val: "en_attente", label: "⏳ En attente" },
                { val: "publie",     label: "✅ Publié" },
                { val: "refuse",     label: "❌ Refusé" },
              ].map(({ val, label }) => (
                <button key={val} onClick={() => setFiltreStatut(val)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                    filtreStatut === val
                      ? "bg-orange-basket text-white"
                      : "border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"
                  }`}>
                  {label}
                </button>
              ))}
            </div>
            {/* Filtres type */}
            <div className="flex items-center gap-2 flex-wrap">
              <button onClick={() => setFiltreType("")}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${filtreType === "" ? "bg-orange-basket text-white" : "border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"}`}>
                Tout type
              </button>
              {TYPES.map(t => (
                <button key={t} onClick={() => setFiltreType(t)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${filtreType === t ? "bg-orange-basket text-white" : "border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"}`}>
                  {TYPE_ICON[t]} {t}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse">
              {[1, 2, 3].map(i => <div key={i} className="h-24 rounded-xl bg-gray-200 dark:bg-gray-700" />)}
            </div>
          ) : feed.length === 0 ? (
            <div className="text-center py-16 text-text-secondary-light dark:text-text-secondary-dark">
              <p className="text-4xl mb-3">📭</p>
              <p className="font-bold text-text-primary-light dark:text-text-primary-dark mb-1">Aucune publication</p>
              <p className="text-sm">
                {filtreStatut === "en_attente"
                  ? "Aucune publication en attente."
                  : filtreStatut === "publie"
                  ? "Aucune publication publiée."
                  : filtreStatut === "refuse"
                  ? "Aucune publication refusée."
                  : filtreType
                  ? `Aucune publication de type "${filtreType}".`
                  : "Créez votre première publication."}
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {feed.map(pub => (
                <CartePublication key={pub.id} pub={pub}
                  onEdit={p => { setModeEdit(p); setShowForm(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  onDeleted={pubSupprimee}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
