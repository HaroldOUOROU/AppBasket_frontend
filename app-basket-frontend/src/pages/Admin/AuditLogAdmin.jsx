import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../../services/api";

const RESULT_STYLE = {
  "Accepté": "bg-green-500/10 text-green-600",
  "Rejeté": "bg-red-500/10 text-red-500",
  "Activé": "bg-green-500/10 text-green-600",
  "Désactivé": "bg-orange-basket/15 text-orange-basket",
  "Pré-enregistré": "bg-blue-text/10 text-blue-text",
};

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("fr-FR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });
}

export default function AuditLogAdmin() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    adminApi.auditLogs()
      .then(data => setLogs(data.results ?? data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return logs;
    return logs.filter(l =>
      l.action?.toLowerCase().includes(q) ||
      l.actor_name?.toLowerCase().includes(q) ||
      l.target_name?.toLowerCase().includes(q) ||
      l.result?.toLowerCase().includes(q)
    );
  }, [logs, query]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark">
          Audit log
        </h1>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
          Historique de toutes les actions effectuées par les administrateurs.
        </p>
      </div>

      <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Rechercher une action, un acteur, une cible…"
          className="w-full p-2.5 rounded-lg border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket"
        />
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1,2,3,4].map(i => <div key={i} className="h-14 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />)}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-border-light dark:border-border-dark rounded-xl overflow-hidden">
            <thead className="bg-bg-light dark:bg-bg-dark">
              <tr className="text-left text-xs text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wide">
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Acteur</th>
                <th className="px-4 py-3 font-semibold">Cible</th>
                <th className="px-4 py-3 font-semibold">Résultat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light dark:divide-border-dark bg-card-light dark:bg-card-dark">
              {filtered.map(l => (
                <tr key={l.id} className="text-sm hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-text-secondary-light dark:text-text-secondary-dark">
                    {formatDate(l.created_at)}
                  </td>
                  <td className="px-4 py-3 font-medium text-text-primary-light dark:text-text-primary-dark">
                    {l.action}
                  </td>
                  <td className="px-4 py-3 text-text-secondary-light dark:text-text-secondary-dark">
                    {l.actor_name || "—"}
                  </td>
                  <td className="px-4 py-3 text-text-secondary-light dark:text-text-secondary-dark">
                    {l.target_name || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                      RESULT_STYLE[l.result] ?? "bg-gray-100 dark:bg-gray-800 text-text-secondary-light dark:text-text-secondary-dark"
                    }`}>
                      {l.result}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="text-center text-sm text-text-secondary-light dark:text-text-secondary-dark py-8">
              {logs.length === 0 ? "Aucune action enregistrée pour l'instant." : "Aucun résultat pour cette recherche."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
