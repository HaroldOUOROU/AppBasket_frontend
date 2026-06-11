import { useState, useEffect } from "react";
import { clubsApi, authApi } from "../../services/api";

const CATEGORIES = ["U14", "U16", "U18", "U20", "Senior"];
const VIDE = { males_total: 0, males_licensed: 0, females_total: 0, females_licensed: 0 };

export default function Effectif() {
  const [clubId, setClubId]     = useState(null);
  const [data, setData]         = useState({});
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});
  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [message, setMessage]   = useState(null);

  useEffect(() => {
    async function load() {
      let id = JSON.parse(localStorage.getItem("coach") || "{}").club;
      if (!id) {
        try { const me = await authApi.me(); id = me.coach?.club; } catch {}
      }
      if (!id) { setLoading(false); return; }
      setClubId(id);
      try {
        const rows = await clubsApi.effectif(id);
        const list = rows.results ?? rows;
        const bycat = {};
        list.forEach(r => { bycat[r.category] = r; });
        setData(bycat);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    }
    load();
  }, []);

  function startEdit() {
    const copy = {};
    CATEGORIES.forEach(cat => { copy[cat] = { ...(data[cat] || VIDE) }; });
    setEditData(copy);
    setEditMode(true);
    setMessage(null);
  }

  function updateField(cat, field, val) {
    setEditData(prev => ({ ...prev, [cat]: { ...prev[cat], [field]: parseInt(val) || 0 } }));
  }

  async function handleSave() {
    if (!clubId) return;
    setSaving(true);
    setMessage(null);
    try {
      await clubsApi.updateEffectif(clubId, {
        categories: CATEGORIES.map(cat => ({ category: cat, ...editData[cat] })),
      });
      const rows = await clubsApi.effectif(clubId);
      const list = rows.results ?? rows;
      const bycat = {};
      list.forEach(r => { bycat[r.category] = r; });
      setData(bycat);
      setEditMode(false);
      setMessage({ type: "ok", texte: "Effectif mis à jour avec succès." });
    } catch (e) {
      setMessage({ type: "err", texte: e.message || "Erreur lors de la sauvegarde." });
    } finally { setSaving(false); }
  }

  // Totaux globaux
  const total    = CATEGORIES.reduce((s, c) => s + (data[c]?.males_total || 0) + (data[c]?.females_total || 0), 0);
  const garcons  = CATEGORIES.reduce((s, c) => s + (data[c]?.males_total || 0), 0);
  const filles   = CATEGORIES.reduce((s, c) => s + (data[c]?.females_total || 0), 0);
  const licencies = CATEGORIES.reduce((s, c) => s + (data[c]?.males_licensed || 0) + (data[c]?.females_licensed || 0), 0);

  if (loading) return <Skeleton />;

  if (!clubId) return (
    <div className="p-6">
      <div className="p-4 rounded-xl border border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 text-sm">
        ⚠️ Aucun club associé. Contactez l'administrateur.
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-w-0">

      {/* En-tête */}
      <div className="px-4 sm:px-6 py-4 border-b border-border-light dark:border-border-dark bg-card-light dark:bg-card-dark flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark">Effectif</h1>
          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
            Répartition des joueurs par catégorie
          </p>
        </div>
        {!editMode && (
          <button onClick={startEdit}
            className="px-4 py-2 rounded-xl border border-border-light dark:border-border-dark text-sm font-semibold text-text-primary-light dark:text-text-primary-dark hover:border-orange-basket hover:text-orange-basket transition-all">
            ✏️ Modifier
          </button>
        )}
      </div>

      <main className="flex-1 p-4 sm:p-6 overflow-y-auto flex flex-col gap-6">

        {/* Message */}
        {message && (
          <div className={`px-4 py-3 rounded-xl text-sm font-medium ${
            message.type === "ok"
              ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800"
              : "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800"
          }`}>
            {message.texte}
          </div>
        )}

        {!editMode ? (
          <>
            {/* 4 chiffres clés */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: "Joueurs au total", val: total,    sub: "toutes catégories" },
                { label: "Garçons",          val: garcons,  sub: `${total ? Math.round(garcons/total*100) : 0}% de l'effectif` },
                { label: "Filles",           val: filles,   sub: `${total ? Math.round(filles/total*100) : 0}% de l'effectif` },
                { label: "Licenciés",        val: licencies, sub: `${total ? Math.round(licencies/total*100) : 0}% de l'effectif` },
              ].map(({ label, val, sub }) => (
                <div key={label} className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4">
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">{label}</p>
                  <p className="text-3xl font-black text-text-primary-light dark:text-text-primary-dark">{val}</p>
                  <p className="text-[11px] text-text-secondary-light dark:text-text-secondary-dark mt-1">{sub}</p>
                </div>
              ))}
            </div>

            {/* Tableau par catégorie */}
            <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden">
              <div className="px-5 py-4 border-b border-border-light dark:border-border-dark">
                <h2 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark">
                  Détail par catégorie
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border-light dark:border-border-dark">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">Catégorie</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">Garçons</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">Filles</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">Total</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">Licenciés</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CATEGORIES.map((cat, i) => {
                      const r = data[cat] || VIDE;
                      const t = r.males_total + r.females_total;
                      const l = r.males_licensed + r.females_licensed;
                      return (
                        <tr key={cat}
                          className={`border-b border-border-light dark:border-border-dark last:border-0 ${i % 2 === 0 ? "" : "bg-bg-light dark:bg-bg-dark"}`}>
                          <td className="px-5 py-3.5">
                            <span className="font-bold text-text-primary-light dark:text-text-primary-dark">{cat}</span>
                          </td>
                          <td className="text-center px-4 py-3.5 text-text-primary-light dark:text-text-primary-dark">
                            {r.males_total}
                            {r.males_licensed > 0 && (
                              <span className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark ml-1">
                                ({r.males_licensed} lic.)
                              </span>
                            )}
                          </td>
                          <td className="text-center px-4 py-3.5 text-text-primary-light dark:text-text-primary-dark">
                            {r.females_total}
                            {r.females_licensed > 0 && (
                              <span className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark ml-1">
                                ({r.females_licensed} lic.)
                              </span>
                            )}
                          </td>
                          <td className="text-center px-4 py-3.5 font-bold text-text-primary-light dark:text-text-primary-dark">
                            {t}
                          </td>
                          <td className="text-center px-4 py-3.5">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${l > 0 ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400" : "text-text-secondary-light dark:text-text-secondary-dark"}`}>
                              {l > 0 ? l : "—"}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          /* ── Mode édition ── */
          <div className="flex flex-col gap-5">
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
              Renseignez le nombre de joueurs pour chaque catégorie.
            </p>

            <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark">
                      <th className="text-left px-5 py-3 text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">Catégorie</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">Garçons</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">G. licenciés</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">Filles</th>
                      <th className="text-center px-4 py-3 text-xs font-semibold text-text-secondary-light dark:text-text-secondary-dark">F. licenciées</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CATEGORIES.map((cat, i) => (
                      <tr key={cat}
                        className={`border-b border-border-light dark:border-border-dark last:border-0 ${i % 2 === 0 ? "" : "bg-bg-light dark:bg-bg-dark"}`}>
                        <td className="px-5 py-3 font-bold text-text-primary-light dark:text-text-primary-dark">
                          {cat}
                        </td>
                        {["males_total", "males_licensed", "females_total", "females_licensed"].map(field => (
                          <td key={field} className="px-3 py-2 text-center">
                            <input
                              type="number" min={0}
                              value={editData[cat]?.[field] ?? 0}
                              onChange={e => updateField(cat, field, e.target.value)}
                              className="w-16 text-center px-2 py-1.5 rounded-lg border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket transition-colors"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button onClick={() => setEditMode(false)}
                className="px-4 py-2 rounded-xl border border-border-light dark:border-border-dark text-sm text-text-secondary-light dark:text-text-secondary-dark hover:border-red-400 hover:text-red-400 transition-all">
                Annuler
              </button>
              <button onClick={handleSave} disabled={saving}
                className="px-5 py-2 rounded-xl bg-orange-basket text-white text-sm font-bold hover:opacity-90 transition-all disabled:opacity-50">
                {saving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="p-6 space-y-5 animate-pulse">
      <div className="h-8 w-40 bg-gray-200 dark:bg-gray-700 rounded" />
      <div className="grid grid-cols-4 gap-3">
        {[0,1,2,3].map(i => <div key={i} className="h-24 bg-gray-200 dark:bg-gray-700 rounded-xl" />)}
      </div>
      <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl" />
    </div>
  );
}
