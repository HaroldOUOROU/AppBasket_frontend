import { useState, useEffect } from "react";
import { clubsApi, authApi } from "../../services/api";

const CATEGORIES = ["Match", "Entraînement", "Événement", "Portrait", "Presse"];

function youtubeId(url) {
  if (!url) return null;
  const patterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
    /youtube\.com\/shorts\/([^?]+)/,
  ];
  for (const p of patterns) { const m = url.match(p); if (m) return m[1]; }
  return null;
}
function videoThumb(url) {
  const yid = youtubeId(url);
  return yid ? `https://img.youtube.com/vi/${yid}/hqdefault.jpg` : null;
}
const GENRES = ["Garçons", "Filles", "Mixte"];
const FORMATS = ["photo", "video"];

export default function Medias() {
  const [clubId, setClubId] = useState(null);
  const [medias, setMedias] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [filtreFormat, setFiltreFormat] = useState("tous");
  const [mode, setMode] = useState(null); // null | "new"

  const [form, setForm] = useState({ titre: "", categorie: "Match", genre: "Mixte", format: "photo", video_url: "" });
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);

  useEffect(() => {
    async function load() {
      let id = JSON.parse(localStorage.getItem("coach") || "{}").club;
      if (!id) { try { const me = await authApi.me(); id = me.coach?.club; } catch {} }
      if (!id) { setLoading(false); return; }
      setClubId(id);
      await charger(id);
      setLoading(false);
    }
    load();
  }, []);

  async function charger(id) {
    const data = await clubsApi.medias(id || clubId, {});
    setMedias(data.results ?? data);
  }

  function handlePhotoChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSave() {
    if (!form.titre.trim()) {
      setMessage({ type: "error", texte: "Le titre est obligatoire." });
      return;
    }
    if (form.format === "photo" && !photo) {
      setMessage({ type: "error", texte: "Veuillez sélectionner une photo." });
      return;
    }
    if (form.format === "video" && !form.video_url) {
      setMessage({ type: "error", texte: "Veuillez entrer un lien vidéo." });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append("titre", form.titre.trim());
      fd.append("categorie", form.categorie);
      fd.append("genre", form.genre);
      fd.append("format", form.format);
      if (form.format === "photo" && photo) fd.append("photo", photo);
      if (form.format === "video") fd.append("video_url", form.video_url);
      await clubsApi.addMedia(clubId, fd);
      await charger();
      setMode(null);
      setPhoto(null);
      setPhotoPreview(null);
      setForm({ titre: "", categorie: "Match", genre: "Mixte", format: "photo", video_url: "" });
      setMessage({ type: "success", texte: "Média ajouté !" });
    } catch (e) {
      const msg = e.data ? Object.values(e.data).flat()[0] : e.message;
      setMessage({ type: "error", texte: msg });
    } finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm("Supprimer ce média ?")) return;
    try {
      await clubsApi.deleteMedia(id);
      setMedias(prev => prev.filter(m => m.id !== id));
      setMessage({ type: "success", texte: "Média supprimé." });
    } catch {
      setMessage({ type: "error", texte: "Erreur lors de la suppression." });
    }
  }

  const mediasFiltres = filtreFormat === "tous" ? medias : medias.filter(m => m.format === filtreFormat);

  if (loading) return <LoadingPulse />;

  if (!clubId) return (
    <div className="p-6">
      <div className="p-4 rounded-xl border border-yellow-300 bg-yellow-50 text-yellow-700 text-sm">
        ⚠️ Aucun club associé.
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <div className="px-4 sm:px-6 py-4 border-b border-border-light dark:border-border-dark bg-white dark:bg-card-dark flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-text-primary-light dark:text-text-primary-dark">Médias</h1>
          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">{medias.length} fichier{medias.length !== 1 ? "s" : ""}</p>
        </div>
        {mode === null && (
          <button onClick={() => { setMode("new"); setMessage(null); }} className="px-4 py-2 rounded-lg bg-orange-basket text-white text-sm font-semibold hover:opacity-90 transition">
            + Ajouter un média
          </button>
        )}
      </div>

      {message && (
        <div className={`mx-6 mt-4 px-4 py-3 rounded-xl text-sm font-semibold ${message.type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
          {message.texte}
        </div>
      )}

      <main className="flex-1 p-4 sm:p-6 overflow-y-auto pb-24">
        {mode === "new" ? (
          <div className="max-w-lg flex flex-col gap-4">
            <div className="flex items-center gap-3 mb-2">
              <button onClick={() => setMode(null)} className="text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-orange-basket transition">← Retour</button>
              <h2 className="text-lg font-bold text-text-primary-light dark:text-text-primary-dark">Nouveau média</h2>
            </div>

            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 flex flex-col gap-4">
              {/* Titre */}
              <div>
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">Titre *</label>
                <input type="text" value={form.titre} onChange={e => setForm(f => ({ ...f, titre: e.target.value }))} placeholder="Ex: Finale U18, Portrait Coach..."
                  className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm outline-none focus:border-orange-basket transition" />
              </div>

              {/* Format */}
              <div>
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-2 block">Format</label>
                <div className="flex gap-2">
                  {FORMATS.map(f => (
                    <button key={f} onClick={() => setForm(prev => ({ ...prev, format: f }))}
                      className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all ${form.format === f ? "bg-orange-basket text-white border-orange-basket" : "border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket"}`}>
                      {f === "photo" ? "📷 Photo" : "🎬 Vidéo"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo ou URL vidéo */}
              {form.format === "photo" ? (
                <div>
                  <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-2 block">Photo *</label>
                  {photoPreview && <img src={photoPreview} alt="aperçu" className="w-full h-40 object-cover rounded-lg mb-2 border border-border-light dark:border-border-dark" />}
                  <label className="cursor-pointer text-xs text-orange-basket hover:underline">
                    {photoPreview ? "Changer la photo" : "Sélectionner une photo"}
                    <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                  </label>
                </div>
              ) : (
                <div>
                  <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">Lien YouTube/Vimeo *</label>
                  <input type="url" value={form.video_url} onChange={e => setForm(f => ({ ...f, video_url: e.target.value }))} placeholder="https://youtube.com/..."
                    className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm outline-none focus:border-orange-basket transition" />
                </div>
              )}

              {/* Catégorie */}
              <div>
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">Catégorie</label>
                <select value={form.categorie} onChange={e => setForm(f => ({ ...f, categorie: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-sm outline-none focus:border-orange-basket">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>

              {/* Genre */}
              <div>
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">Genre</label>
                <select value={form.genre} onChange={e => setForm(f => ({ ...f, genre: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-sm outline-none focus:border-orange-basket">
                  {GENRES.map(g => <option key={g}>{g}</option>)}
                </select>
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setMode(null)} className="px-4 py-2 rounded-lg border text-sm text-text-secondary-light hover:border-red-400 hover:text-red-400 transition">Annuler</button>
              <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-lg bg-emerald-500 text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition">
                {saving ? "Envoi..." : "💾 Enregistrer"}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Filtres */}
            <div className="flex gap-2 mb-6">
              {[{ v: "tous", l: "Tous" }, { v: "photo", l: "📷 Photos" }, { v: "video", l: "🎬 Vidéos" }].map(f => (
                <button key={f.v} onClick={() => setFiltreFormat(f.v)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${filtreFormat === f.v ? "bg-orange-basket text-white" : "border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"}`}>
                  {f.l}
                </button>
              ))}
            </div>

            {mediasFiltres.length === 0 ? (
              <div className="text-center py-20 text-text-secondary-light dark:text-text-secondary-dark">
                <p className="text-4xl mb-3">📷</p>
                <p className="font-semibold">Aucun média</p>
                <p className="text-sm mt-1">Ajoutez des photos ou vidéos de votre club</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {mediasFiltres.map(m => (
                  <div key={m.id} className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden">
                    {m.format === "photo" ? (
                      <img src={m.photo} alt={m.titre || m.categorie} className="w-full h-40 object-cover" />
                    ) : videoThumb(m.video_url) ? (
                      <a href={m.video_url} target="_blank" rel="noreferrer" className="block relative h-40">
                        <img src={videoThumb(m.video_url)} alt={m.titre} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/20 transition">
                          <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center text-orange-basket text-xl shadow">▶</div>
                        </div>
                      </a>
                    ) : (
                      <div className="h-40 bg-gray-900 flex items-center justify-center">
                        <a href={m.video_url} target="_blank" rel="noreferrer" className="text-white text-4xl hover:scale-110 transition-transform">▶️</a>
                      </div>
                    )}
                    <div className="p-3 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-text-primary-light dark:text-text-primary-dark">{m.categorie}</p>
                        <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark">{m.genre} · {m.format}</p>
                      </div>
                      <button onClick={() => handleDelete(m.id)} className="text-xs px-2 py-1 rounded border border-border-light dark:border-border-dark hover:border-red-400 hover:text-red-400 transition">🗑</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function LoadingPulse() {
  return (
    <div className="p-6 space-y-4 animate-pulse">
      <div className="h-8 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
      <div className="grid grid-cols-3 gap-4">{[0,1,2,3,4,5].map(i=><div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl"/>)}</div>
    </div>
  );
}
