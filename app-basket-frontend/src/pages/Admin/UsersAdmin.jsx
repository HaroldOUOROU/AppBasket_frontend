import { useEffect, useMemo, useState } from "react";
import { adminApi } from "../../services/api";

const ROLE_LABELS = {
  ADMIN: "Admin",
  COACH: "Coach",
  VISITOR: "Visiteur",
};

const STATUS_LABELS = {
  ACTIVE: "Actif",
  PENDING: "En attente",
  DISABLED: "Désactivé",
};

function StatusPill({ status }) {
  const cls =
    status === "ACTIVE"
      ? "bg-green-500/10 text-green-600"
      : status === "PENDING"
      ? "bg-orange-basket/20 text-orange-basket"
      : "bg-red-500/10 text-red-500";
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${cls}`}>
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}

export default function UsersAdmin() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [actionLoading, setActionLoading] = useState(null); // id en cours

  function load() {
    setLoading(true);
    adminApi.users({ search: query || undefined, role: filterRole || undefined, status: filterStatus || undefined })
      .then(data => setUsers(data.results ?? data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  // Filtre côté client (la recherche est aussi envoyée au backend mais on filtre en local pour la réactivité)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter(u => {
      const name = `${u.first_name} ${u.last_name}`.toLowerCase();
      const matchQ = !q || name.includes(q) || u.email.toLowerCase().includes(q);
      const matchRole = !filterRole || u.role === filterRole;
      const matchStatus = !filterStatus || u.status === filterStatus;
      return matchQ && matchRole && matchStatus;
    });
  }, [users, query, filterRole, filterStatus]);

  async function toggleStatus(id) {
    setActionLoading(id + "-status");
    try {
      const res = await adminApi.toggleUserStatus(id);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: res.status } : u));
    } catch (e) {
      alert(e.message || "Erreur");
    } finally {
      setActionLoading(null);
    }
  }

  async function changeRole(id, role) {
    setActionLoading(id + "-role");
    try {
      const res = await adminApi.changeUserRole(id, role);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, role: res.role } : u));
    } catch (e) {
      alert(e.message || "Erreur");
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark">
          Gestion des comptes
        </h1>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
          Activer / désactiver des comptes et changer les rôles.
        </p>
      </div>

      {/* Filtres */}
      <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4">
        <div className="flex flex-wrap gap-3">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && load()}
            placeholder="Nom ou email…"
            className="flex-1 min-w-48 p-2.5 rounded-lg border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket"
          />
          <select
            value={filterRole}
            onChange={e => setFilterRole(e.target.value)}
            className="p-2.5 rounded-lg border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-sm text-text-primary-light dark:text-text-primary-dark"
          >
            <option value="">Tous les rôles</option>
            <option value="ADMIN">Admin</option>
            <option value="COACH">Coach</option>
            <option value="VISITOR">Visiteur</option>
          </select>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="p-2.5 rounded-lg border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-sm text-text-primary-light dark:text-text-primary-dark"
          >
            <option value="">Tous les statuts</option>
            <option value="ACTIVE">Actif</option>
            <option value="PENDING">En attente</option>
            <option value="DISABLED">Désactivé</option>
          </select>
          <button
            onClick={load}
            className="px-4 py-2.5 rounded-lg bg-orange-basket text-white text-sm font-semibold hover:opacity-90 transition"
          >
            Rechercher
          </button>
          <button
            onClick={() => { setQuery(""); setFilterRole(""); setFilterStatus(""); }}
            className="px-4 py-2.5 rounded-lg border border-border-light dark:border-border-dark text-sm text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket transition"
          >
            Réinitialiser
          </button>
        </div>
      </div>

      {/* Tableau */}
      {loading ? (
        <div className="space-y-2">
          {[1,2,3,4,5].map(i => <div key={i} className="h-14 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />)}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-border-light dark:border-border-dark rounded-xl overflow-hidden">
            <thead className="bg-bg-light dark:bg-bg-dark">
              <tr className="text-left text-xs text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wide">
                <th className="px-4 py-3 font-semibold">Nom</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Rôle</th>
                <th className="px-4 py-3 font-semibold">Statut</th>
                <th className="px-4 py-3 font-semibold">Inscription</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light dark:divide-border-dark bg-card-light dark:bg-card-dark">
              {filtered.map(u => {
                const fullName = [u.first_name, u.last_name].filter(Boolean).join(" ") || "—";
                const isActionLoading = actionLoading?.startsWith(String(u.id));
                return (
                  <tr key={u.id} className="text-sm hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3 font-medium text-text-primary-light dark:text-text-primary-dark whitespace-nowrap">
                      {fullName}
                    </td>
                    <td className="px-4 py-3 text-text-secondary-light dark:text-text-secondary-dark">
                      {u.email}
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={u.role}
                        onChange={e => changeRole(u.id, e.target.value)}
                        disabled={isActionLoading}
                        className="p-1.5 rounded-lg border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-xs text-text-primary-light dark:text-text-primary-dark disabled:opacity-50"
                      >
                        <option value="ADMIN">Admin</option>
                        <option value="COACH">Coach</option>
                        <option value="VISITOR">Visiteur</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <StatusPill status={u.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-text-secondary-light dark:text-text-secondary-dark whitespace-nowrap">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString("fr-FR") : "—"}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleStatus(u.id)}
                        disabled={isActionLoading}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition disabled:opacity-50 ${
                          u.status === "ACTIVE"
                            ? "border border-red-200 dark:border-red-500/30 text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                            : "border border-green-200 dark:border-green-500/30 text-green-600 hover:bg-green-50 dark:hover:bg-green-500/10"
                        }`}
                      >
                        {isActionLoading && actionLoading === u.id + "-status"
                          ? "…"
                          : u.status === "ACTIVE" ? "Désactiver" : "Activer"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="text-center text-sm text-text-secondary-light dark:text-text-secondary-dark py-8">
              Aucun utilisateur trouvé.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
