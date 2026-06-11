import { useState, useEffect } from "react";
import { clubsApi, authApi } from "../../services/api";

const BACKEND = import.meta.env.VITE_API_URL?.replace("/api", "") || "http://localhost:8000";

const POSITIONS = ["Meneur", "Arrière", "Ailier", "Ailier Fort", "Pivot"];
const FORM_VIDE = { nom: "", age: "", position: "", current_club: "", bio: "", height_cm: "", weight_kg: "", wingspan_cm: "", video_highlights_url: "" };

export default function JoueurPhare() {
  const [clubId, setClubId] = useState(null);
  const [joueurs, setJoueurs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [mode, setMode] = useState(null);
  const [form, setForm] = useState(FORM_VIDE);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [editId, setEditId] = useState(null);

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
    const data = await clubsApi.joueursPhares(id || clubId);
    setJoueurs(data.results ?? data);
  }

  function ouvrirNouveauForm() {
    setForm(FORM_VIDE); setPhoto(null); setPhotoPreview(null); setEditId(null); setMode("new"); setMessage(null);
  }

  function ouvrirEdition(j) {
    setForm({ nom: j.nom||"", age: j.age||"", position: j.position||"", current_club: j.current_club||"", bio: j.bio||"", height_cm: j.height_cm||"", weight_kg: j.weight_kg||"", wingspan_cm: j.wingspan_cm||"", video_highlights_url: j.video_highlights_url||"" });
    setPhoto(null); setPhotoPreview(j.photo||null); setEditId(j.id); setMode("edit"); setMessage(null);
  }

  function handlePhotoChange(e) {
    const file = e.target.files[0]; if (!file) return;
    setPhoto(file); setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSave() {
    if (!form.nom || !form.age) { setMessage({ type:"error", texte:"Nom et âge sont obligatoires." }); return; }
    setSaving(true); setMessage(null);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k,v]) => { if (v !== "") fd.append(k, v); });
      if (photo) fd.append("photo", photo);
      if (mode === "new") { await clubsApi.addJoueurPhare(clubId, fd); }
      else { await clubsApi.updateJoueurPhare(editId, fd); }
      await charger();
      setMode(null);
      setMessage({ type:"success", texte: mode==="new" ? "Joueur ajouté !" : "Joueur mis à jour !" });
    } catch (e) {
      setMessage({ type:"error", texte: e.data ? Object.values(e.data).flat()[0] : e.message });
    } finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm("Supprimer ce joueur phare ?")) return;
    try {
      await clubsApi.deleteJoueurPhare(id);
      setJoueurs(prev => prev.filter(j => j.id !== id));
      setMessage({ type:"success", texte:"Joueur supprimé." });
      if (mode==="edit" && editId===id) setMode(null);
    } catch { setMessage({ type:"error", texte:"Erreur lors de la suppression." }); }
  }

  if (loading) return <Pulse />;
  if (!clubId) return <div className="p-6"><div className="p-4 rounded-xl border border-yellow-300 bg-yellow-50 text-yellow-700 text-sm">⚠️ Aucun club associé.</div></div>;

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <div className="px-4 sm:px-6 py-4 border-b border-border-light dark:border-border-dark bg-white dark:bg-card-dark flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-text-primary-light dark:text-text-primary-dark">Joueurs Phares</h1>
          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">{joueurs.length} joueur{joueurs.length!==1?"s":""} mis en avant</p>
        </div>
        {mode===null && <button onClick={ouvrirNouveauForm} className="px-4 py-2 rounded-lg bg-orange-basket text-white text-sm font-semibold hover:opacity-90 transition">+ Ajouter un joueur</button>}
      </div>

      {message && <div className={`mx-6 mt-4 px-4 py-3 rounded-xl text-sm font-semibold ${message.type==="error"?"bg-red-100 text-red-700":"bg-green-100 text-green-700"}`}>{message.texte}</div>}

      <main className="flex-1 p-4 sm:p-6 overflow-y-auto pb-24">
        {mode!==null ? (
          <div className="max-w-2xl flex flex-col gap-4">
            <div className="flex items-center gap-3 mb-2">
              <button onClick={()=>setMode(null)} className="text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-orange-basket">← Retour</button>
              <h2 className="text-lg font-bold text-text-primary-light dark:text-text-primary-dark">{mode==="new"?"Nouveau joueur phare":"Modifier le joueur"}</h2>
            </div>
            {/* Photo */}
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 flex items-center gap-5">
              <div className="w-20 h-20 rounded-full bg-gray-100 dark:bg-bg-dark border overflow-hidden shrink-0 flex items-center justify-center">
                {photoPreview?<img src={photoPreview} alt="photo" className="w-full h-full object-cover"/>:<span className="text-3xl">🏀</span>}
              </div>
              <label className="cursor-pointer text-xs text-orange-basket hover:underline">
                {photoPreview?"Changer la photo":"Ajouter une photo"}
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange}/>
              </label>
            </div>
            {/* Champs */}
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <JF label="Nom complet *" value={form.nom} onChange={v=>setForm(f=>({...f,nom:v}))} placeholder="Ex: Koffi Jean"/>
              <JF label="Âge *" type="number" value={form.age} onChange={v=>setForm(f=>({...f,age:v}))}/>
              <div>
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">Position</label>
                <select value={form.position} onChange={e=>setForm(f=>({...f,position:e.target.value}))} className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-sm outline-none focus:border-orange-basket">
                  <option value="">Sélectionner</option>
                  {POSITIONS.map(p=><option key={p}>{p}</option>)}
                </select>
              </div>
              <JF label="Club actuel" value={form.current_club} onChange={v=>setForm(f=>({...f,current_club:v}))}/>
            </div>
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <JF label="Taille (cm)" type="number" value={form.height_cm} onChange={v=>setForm(f=>({...f,height_cm:v}))}/>
              <JF label="Poids (kg)" type="number" value={form.weight_kg} onChange={v=>setForm(f=>({...f,weight_kg:v}))}/>
              <JF label="Envergure (cm)" type="number" value={form.wingspan_cm} onChange={v=>setForm(f=>({...f,wingspan_cm:v}))}/>
            </div>
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 flex flex-col gap-4">
              <div>
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">Biographie</label>
                <textarea rows={3} value={form.bio} onChange={e=>setForm(f=>({...f,bio:e.target.value}))} placeholder="Parcours, points forts..." className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm outline-none focus:border-orange-basket resize-none"/>
              </div>
              <JF label="Lien highlights (YouTube/Vimeo)" type="url" value={form.video_highlights_url} onChange={v=>setForm(f=>({...f,video_highlights_url:v}))} placeholder="https://..."/>
            </div>
            <div className="flex gap-3">
              <button onClick={()=>setMode(null)} className="px-4 py-2 rounded-lg border text-sm text-text-secondary-light hover:border-red-400 hover:text-red-400 transition">Annuler</button>
              <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-lg bg-emerald-500 text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition">{saving?"Enregistrement...":"💾 Enregistrer"}</button>
            </div>
          </div>
        ) : mode === "distinctions" ? (
          <SectionDistinctions joueur={joueurs.find(j=>j.id===editId)} onRetour={()=>setMode(null)} onRefresh={charger} />
        ) : joueurs.length===0 ? (
          <div className="text-center py-20 text-text-secondary-light dark:text-text-secondary-dark">
            <p className="text-4xl mb-3">⭐</p>
            <p className="font-semibold">Aucun joueur phare</p>
            <p className="text-sm mt-1">Mettez en avant vos meilleurs joueurs</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {joueurs.map(j=>(
              <div key={j.id} className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden">
                <div className="h-48 bg-gray-100 dark:bg-bg-dark relative">
                  {j.photo?<img src={j.photo} alt={j.nom} className="w-full h-full object-cover"/>:<div className="w-full h-full flex items-center justify-center text-5xl">🏀</div>}
                  {j.position&&<span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-orange-basket text-white text-[10px] font-bold">{j.position}</span>}
                </div>
                <div className="p-4">
                  <p className="font-bold text-text-primary-light dark:text-text-primary-dark">{j.nom}</p>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">{j.age} ans{j.current_club?` · ${j.current_club}`:""}</p>
                  {(j.height_cm||j.weight_kg)&&<p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-2">{j.height_cm?`📏 ${j.height_cm}cm`:""} {j.weight_kg?`⚖️ ${j.weight_kg}kg`:""}</p>}
                  {j.bio&&<p className="text-xs text-text-secondary-light dark:text-text-secondary-dark line-clamp-2 mb-3">{j.bio}</p>}
                  <div className="flex gap-2 flex-wrap">
                    <button onClick={()=>ouvrirEdition(j)} className="flex-1 text-xs py-1.5 rounded-lg border border-border-light dark:border-border-dark hover:border-orange-basket hover:text-orange-basket transition">✏️ Modifier</button>
                    <button onClick={()=>{setEditId(j.id);setMode("distinctions");}} className="flex-1 text-xs py-1.5 rounded-lg border border-border-light dark:border-border-dark hover:border-blue-text hover:text-blue-text transition">⭐ Distinctions</button>
                    <button onClick={()=>handleDelete(j.id)} className="flex-1 text-xs py-1.5 rounded-lg border border-border-light dark:border-border-dark hover:border-red-400 hover:text-red-400 transition">🗑</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function SectionDistinctions({ joueur, onRetour, onRefresh }) {
  const [titre, setTitre]   = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg]       = useState(null);
  const [liste, setListe]   = useState(joueur?.accomplissements || []);

  async function ajouter() {
    if (!titre.trim()) return;
    setSaving(true); setMsg(null);
    try {
      const res = await clubsApi.addAccomplissement(joueur.id, { titre: titre.trim() });
      setListe(prev => [...prev, res]);
      setTitre("");
      setMsg({ type: "success", texte: "Distinction ajoutée !" });
      onRefresh();
    } catch (e) {
      setMsg({ type: "error", texte: e.message || "Erreur" });
    } finally { setSaving(false); }
  }

  async function supprimer(pk) {
    if (!confirm("Supprimer cette distinction ?")) return;
    try {
      await clubsApi.deleteAccomplissement(pk);
      setListe(prev => prev.filter(a => a.id !== pk));
      onRefresh();
    } catch { setMsg({ type: "error", texte: "Erreur lors de la suppression." }); }
  }

  if (!joueur) return null;

  return (
    <div className="max-w-lg flex flex-col gap-4">
      <div className="flex items-center gap-3 mb-2">
        <button onClick={onRetour} className="text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-orange-basket">← Retour</button>
        <h2 className="text-lg font-bold text-text-primary-light dark:text-text-primary-dark">Distinctions — {joueur.nom}</h2>
      </div>

      {msg && <div className={`px-4 py-3 rounded-xl text-sm font-semibold ${msg.type==="error"?"bg-red-100 text-red-700":"bg-green-100 text-green-700"}`}>{msg.texte}</div>}

      <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 flex flex-col gap-3">
        <h3 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark">Ajouter une distinction</h3>
        <div className="flex gap-2">
          <input type="text" value={titre} onChange={e=>setTitre(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&ajouter()}
            placeholder="Ex: MVP U19 2024, Champion Régional..."
            className="flex-1 px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm outline-none focus:border-orange-basket transition"/>
          <button onClick={ajouter} disabled={saving||!titre.trim()}
            className="px-4 py-2 rounded-lg bg-orange-basket text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition">
            {saving ? "..." : "+ Ajouter"}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5">
        <h3 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-3">Distinctions actuelles ({liste.length})</h3>
        {liste.length === 0 ? (
          <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">Aucune distinction pour le moment.</p>
        ) : (
          <ul className="space-y-2">
            {liste.map(a => (
              <li key={a.id} className="flex items-center justify-between gap-3 p-3 rounded-lg bg-bg-light dark:bg-bg-dark border border-border-light dark:border-border-dark">
                <span className="flex items-center gap-2 text-sm text-text-primary-light dark:text-text-primary-dark">
                  <span className="text-orange-basket">⭐</span> {a.titre}
                </span>
                <button onClick={()=>supprimer(a.id)} className="text-xs text-red-400 hover:text-red-600 transition shrink-0">✕</button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function JF({ label, value, onChange, type="text", placeholder="" }) {
  return (
    <div>
      <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">{label}</label>
      <input type={type} value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm outline-none focus:border-orange-basket transition"/>
    </div>
  );
}

function Pulse() {
  return (
    <div className="p-6 space-y-4 animate-pulse">
      <div className="h-8 w-40 bg-gray-200 dark:bg-gray-700 rounded"/>
      <div className="grid grid-cols-3 gap-4">{[0,1,2].map(i=><div key={i} className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl"/>)}</div>
    </div>
  );
}
