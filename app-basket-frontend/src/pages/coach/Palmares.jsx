import { useState, useEffect } from "react";
import { clubsApi, authApi } from "../../services/api";

const TYPES = [
  "Championnat National", "Coupe Nationale", "Compétition Continentale",
  "Distinction Individuelle", "Tournoi International",
];

const ICONES = {
  "Championnat National": "🏆",
  "Coupe Nationale": "🥇",
  "Compétition Continentale": "🌍",
  "Distinction Individuelle": "⭐",
  "Tournoi International": "🏅",
};

const FORM_VIDE = { titre: "", type: TYPES[0], annee: new Date().getFullYear(), description: "", is_individual: false };

export default function Palmares() {
  const [clubId, setClubId] = useState(null);
  const [liste, setListe] = useState([]);
  const [filtre, setFiltre] = useState("Tous");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [mode, setMode] = useState(null); // null | "new" | "edit"
  const [form, setForm] = useState(FORM_VIDE);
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
    const data = await clubsApi.palmares(id || clubId);
    setListe(data.results ?? data);
  }

  function ouvrirNouveauForm() {
    setForm(FORM_VIDE);
    setEditId(null);
    setMode("new");
    setMessage(null);
  }

  function ouvrirEdition(item) {
    setForm({ titre: item.titre, type: item.type, annee: item.annee, description: item.description || "", is_individual: item.is_individual });
    setEditId(item.id);
    setMode("edit");
    setMessage(null);
  }

  async function handleSave() {
    if (!form.titre || !form.annee) {
      setMessage({ type: "error", texte: "Titre et année sont obligatoires." });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      if (mode === "new") {
        await clubsApi.addPalmares(clubId, form);
      } else {
        await clubsApi.updatePalmares(editId, form);
      }
      await charger();
      setMode(null);
      setMessage({ type: "success", texte: mode === "new" ? "Titre ajouté !" : "Titre mis à jour !" });
    } catch (e) {
      const msg = e.data ? Object.values(e.data).flat()[0] : e.message;
      setMessage({ type: "error", texte: msg });
    } finally { setSaving(false); }
  }

  async function handleDelete(id) {
    if (!confirm("Supprimer ce titre ?")) return;
    try {
      await clubsApi.deletePalmares(id);
      setListe(prev => prev.filter(p => p.id !== id));
      setMessage({ type: "success", texte: "Titre supprimé." });
      if (mode === "edit" && editId === id) setMode(null);
    } catch {
      setMessage({ type: "error", texte: "Erreur lors de la suppression." });
    }
  }

  const listeFiltrée = filtre === "Tous" ? liste : liste.filter(p => p.type === filtre);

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
          <h1 className="text-xl font-black text-text-primary-light dark:text-text-primary-dark">Palmarès</h1>
          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">{liste.length} titre{liste.length !== 1 ? "s" : ""}</p>
        </div>
        {mode === null && (
          <button onClick={ouvrirNouveauForm} className="px-4 py-2 rounded-lg bg-orange-basket text-white text-sm font-semibold hover:opacity-90 transition">
            + Ajouter un titre
          </button>
        )}
      </div>

      {message && (
        <div className={`mx-6 mt-4 px-4 py-3 rounded-xl text-sm font-semibold ${message.type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
          {message.texte}
        </div>
      )}

      <main className="flex-1 p-4 sm:p-6 overflow-y-auto pb-24">
        {mode !== null ? (
          <div className="max-w-lg flex flex-col gap-4">
            <div className="flex items-center gap-3 mb-2">
              <button onClick={() => setMode(null)} className="text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-orange-basket transition">← Retour</button>
              <h2 className="text-lg font-bold text-text-primary-light dark:text-text-primary-dark">
                {mode === "new" ? "Nouveau titre" : "Modifier le titre"}
              </h2>
            </div>
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 flex flex-col gap-4">
              <FField label="Titre *" value={form.titre} onChange={v => setForm(f => ({ ...f, titre: v }))} placeholder="Ex: Champion Élite 1" />
              <div>
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">Type de compétition *</label>
                <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-sm outline-none focus:border-orange-basket">
                  {TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <FField label="Année *" type="number" value={form.annee} onChange={v => setForm(f => ({ ...f, annee: v }))} />
              <div>
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">Description (optionnel)</label>
                <textarea rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Détails sur ce titre..."
                  className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm outline-none focus:border-orange-basket resize-none" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer text-sm text-text-primary-light dark:text-text-primary-dark">
                <input type="checkbox" checked={form.is_individual} onChange={e => setForm(f => ({ ...f, is_individual: e.target.checked }))} className="accent-orange-basket" />
                Distinction individuelle
              </label>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setMode(null)} className="px-4 py-2 rounded-lg border text-sm text-text-secondary-light hover:border-red-400 hover:text-red-400 transition">Annuler</button>
              <button onClick={handleSave} disabled={saving} className="px-4 py-2 rounded-lg bg-emerald-500 text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition">
                {saving ? "Enregistrement..." : "💾 Enregistrer"}
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Filtres */}
            <div className="flex flex-wrap gap-2 mb-6">
              {["Tous", ...TYPES].map(t => (
                <button key={t} onClick={() => setFiltre(t)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${filtre === t ? "bg-orange-basket text-white" : "border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"}`}>
                  {ICONES[t] || "🏆"} {t}
                </button>
              ))}
            </div>

            {listeFiltrée.length === 0 ? (
              <div className="text-center py-20 text-text-secondary-light dark:text-text-secondary-dark">
                <p className="text-4xl mb-3">🏆</p>
                <p className="font-semibold">Aucun titre{filtre !== "Tous" ? ` dans "${filtre}"` : ""}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {listeFiltrée.map(item => (
                  <div key={item.id} className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4 flex items-center gap-4">
                    <div className="text-3xl shrink-0">{ICONES[item.type] || "🏆"}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-text-primary-light dark:text-text-primary-dark">{item.titre}</p>
                      <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">{item.type} · {item.annee}</p>
                      {item.description && <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1 line-clamp-1">{item.description}</p>}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button onClick={() => ouvrirEdition(item)} className="text-xs px-2 py-1.5 rounded-lg border border-border-light dark:border-border-dark hover:border-orange-basket hover:text-orange-basket transition">✏️</button>
                      <button onClick={() => handleDelete(item.id)} className="text-xs px-2 py-1.5 rounded-lg border border-border-light dark:border-border-dark hover:border-red-400 hover:text-red-400 transition">🗑</button>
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

function FField({ label, value, onChange, type = "text", placeholder = "" }) {
  return (
    <div>
      <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">{label}</label>
      <input type={type} value={value} placeholder={placeholder} onChange={e => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm outline-none focus:border-orange-basket transition" />
    </div>
  );
}

function LoadingPulse() {
  return (
    <div className="p-6 space-y-3 animate-pulse">
      <div className="h-8 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
      {[0,1,2].map(i=><div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded-xl"/>)}
    </div>
  );
}
