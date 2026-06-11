import { useEffect, useState } from "react";
import { adminApi } from "../../services/api";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

const TYPE_STYLE = {
  "Actualités": "bg-blue-text/10 text-blue-text",
  "Résultat": "bg-green-500/10 text-green-600",
  "Planning": "bg-purple-500/10 text-purple-600",
  "Événement": "bg-orange-basket/15 text-orange-basket",
};

/* ── Modale de refus ── */
function MotifModal({ pub, onConfirm, onClose }) {
  const [motif, setMotif] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!motif.trim()) return;
    setLoading(true);
    await onConfirm(pub.id, motif.trim());
    setLoading(false);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-white dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark p-6 w-full max-w-md shadow-xl">
        <h2 className="text-lg font-bold text-text-primary-light dark:text-text-primary-dark mb-1">
          Refuser la publication
        </h2>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mb-4">
          « {pub.titre} » — {pub.club_nom}
        </p>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
              Motif de refus <span className="text-red-500">*</span>
            </label>
            <textarea
              value={motif}
              onChange={e => setMotif(e.target.value)}
              rows={4}
              placeholder="Ex : contenu non conforme à la charte, informations incorrectes…"
              required
              className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-red-400 resize-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose}
              className="px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-sm text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket transition">
              Annuler
            </button>
            <button type="submit" disabled={loading || !motif.trim()}
              className="px-4 py-2 rounded-lg bg-red-500 text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition">
              {loading ? "Refus…" : "Confirmer le refus"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Carte publication ── */
function PublicationCard({ pub, onApprove, onRefuse }) {
  const [expanded, setExpanded] = useState(false);
  const [approving, setApproving] = useState(false);

  async function handleApprove() {
    setApproving(true);
    await onApprove(pub.id);
    setApproving(false);
  }

  return (
    <div className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl overflow-hidden">
      {/* En-tête */}
      <div className="p-5">
        <div className="flex items-start gap-4">
          <div className="flex-1 min-w-0">
            {/* Badges */}
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${TYPE_STYLE[pub.type] ?? "bg-gray-100 dark:bg-gray-800 text-text-secondary-light dark:text-text-secondary-dark"}`}>
                {pub.type}
              </span>
              <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                {formatDate(pub.created_at)}
              </span>
            </div>

            {/* Titre */}
            <h3 className="text-base font-bold text-text-primary-light dark:text-text-primary-dark truncate">
              {pub.titre}
            </h3>

            {/* Infos club + coach */}
            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
              Club : <span className="font-semibold text-text-primary-light dark:text-text-primary-dark">{pub.club_nom}</span>
              {" · "}Coach : <span className="font-semibold text-text-primary-light dark:text-text-primary-dark">{pub.coach_nom}</span>
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button onClick={handleApprove} disabled={approving}
              className="px-3 py-1.5 rounded-lg bg-green-500 text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition">
              {approving ? "…" : "✓ Approuver"}
            </button>
            <button onClick={() => onRefuse(pub)}
              className="px-3 py-1.5 rounded-lg border border-red-200 dark:border-red-500/30 text-red-500 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-500/10 transition">
              ✕ Refuser
            </button>
          </div>
        </div>

        {/* Voir le contenu */}
        <button onClick={() => setExpanded(v => !v)}
          className="mt-3 text-xs text-orange-basket hover:underline">
          {expanded ? "Masquer le contenu ▲" : "Voir le contenu ▼"}
        </button>
      </div>

      {/* Contenu déroulé */}
      {expanded && (
        <div className="border-t border-border-light dark:border-border-dark px-5 py-4 space-y-3">
          {pub.photo && (
            <img src={pub.photo} alt="illustration" className="w-full max-h-64 object-cover rounded-lg" />
          )}
          {pub.video_url && (
            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark break-all">
              🎬 Vidéo : <a href={pub.video_url} target="_blank" rel="noopener noreferrer" className="text-orange-basket hover:underline">{pub.video_url}</a>
            </p>
          )}
          <p className="text-sm text-text-primary-light dark:text-text-primary-dark whitespace-pre-wrap leading-relaxed">
            {pub.contenu}
          </p>
        </div>
      )}
    </div>
  );
}

/* ── Page principale ── */
export default function ModerationAdmin() {
  const [pubs, setPubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [motifFor, setMotifFor] = useState(null); // publication sélectionnée pour refus
  const [msg, setMsg] = useState(null);

  function load() {
    setLoading(true);
    adminApi.pendingPublications()
      .then(data => setPubs(data.results ?? data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  function flash(text, type = "ok") {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 4000);
  }

  async function handleApprove(id) {
    try {
      await adminApi.approvePublication(id);
      setPubs(prev => prev.filter(p => p.id !== id));
      flash("Publication approuvée et visible par les abonnés.");
    } catch (e) {
      flash(e.message || "Erreur lors de l'approbation.", "err");
    }
  }

  async function handleRefuse(id, motif) {
    try {
      await adminApi.refusePublication(id, motif);
      setPubs(prev => prev.filter(p => p.id !== id));
      setMotifFor(null);
      flash("Publication refusée. Le coach a été notifié.");
    } catch (e) {
      flash(e.message || "Erreur lors du refus.", "err");
    }
  }

  return (
    <div className="space-y-6">
      {/* Modale de refus */}
      {motifFor && (
        <MotifModal
          pub={motifFor}
          onConfirm={handleRefuse}
          onClose={() => setMotifFor(null)}
        />
      )}

      {/* En-tête */}
      <div>
        <h1 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark">
          Modération des publications
        </h1>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
          Chaque publication soumise par un coach doit être validée avant d'être visible par les abonnés.
        </p>
      </div>

      {/* Message flash */}
      {msg && (
        <div className={`px-4 py-3 rounded-xl text-sm font-medium border ${
          msg.type === "ok"
            ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400"
            : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"
        }`}>
          {msg.text}
        </div>
      )}

      {/* Contenu */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-28 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
          ))}
        </div>
      ) : pubs.length === 0 ? (
        <div className="text-center py-16 bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark">
          <p className="text-3xl mb-3">✅</p>
          <p className="font-semibold text-text-primary-light dark:text-text-primary-dark">
            Aucune publication en attente
          </p>
          <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
            Tout est à jour. Revenez plus tard.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
            {pubs.length} publication{pubs.length > 1 ? "s" : ""} en attente de validation
          </p>
          {pubs.map(pub => (
            <PublicationCard
              key={pub.id}
              pub={pub}
              onApprove={handleApprove}
              onRefuse={setMotifFor}
            />
          ))}
        </div>
      )}
    </div>
  );
}
