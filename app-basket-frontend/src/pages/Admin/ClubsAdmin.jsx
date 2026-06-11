import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../services/api";

export default function ClubsAdmin() {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    adminApi.clubs()
      .then(data => setClubs(data.results ?? data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clubs;
    return clubs.filter(c =>
      c.nom?.toLowerCase().includes(q) || c.ville?.toLowerCase().includes(q)
    );
  }, [clubs, query]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-text-primary-light dark:text-text-primary-dark">
          Clubs
        </h1>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
          Liste de tous les clubs enregistrés sur la plateforme.
        </p>
      </div>

      <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4">
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Rechercher par nom ou ville…"
          className="w-full p-2.5 rounded-lg border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket"
        />
      </div>

      {loading ? (
        <div className="space-y-2">
          {[1,2,3].map(i => <div key={i} className="h-14 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />)}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-border-light dark:border-border-dark rounded-xl overflow-hidden">
            <thead className="bg-bg-light dark:bg-bg-dark">
              <tr className="text-left text-xs text-text-secondary-light dark:text-text-secondary-dark uppercase tracking-wide">
                <th className="px-4 py-3 font-semibold">Club</th>
                <th className="px-4 py-3 font-semibold">Ville</th>
                <th className="px-4 py-3 font-semibold">Catégorie</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-light dark:divide-border-dark bg-card-light dark:bg-card-dark">
              {filtered.map(c => (
                <tr key={c.id} className="text-sm hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {c.logo
                        ? <img src={c.logo} alt={c.nom} className="w-8 h-8 rounded-full object-cover shrink-0" />
                        : <div className="w-8 h-8 rounded-full bg-orange-basket/20 flex items-center justify-center text-orange-basket text-xs font-bold shrink-0">
                            {c.nom?.charAt(0)}
                          </div>
                      }
                      <span className="font-medium text-text-primary-light dark:text-text-primary-dark">
                        {c.nom}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-text-secondary-light dark:text-text-secondary-dark">
                    {c.ville || "—"}
                  </td>
                  <td className="px-4 py-3 text-text-secondary-light dark:text-text-secondary-dark">
                    {c.categorie || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/clubs/${c.id}`}
                      className="text-xs px-3 py-1.5 rounded-lg border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket transition-colors"
                    >
                      Voir
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filtered.length === 0 && (
            <p className="text-center text-sm text-text-secondary-light dark:text-text-secondary-dark py-8">
              Aucun club trouvé.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
