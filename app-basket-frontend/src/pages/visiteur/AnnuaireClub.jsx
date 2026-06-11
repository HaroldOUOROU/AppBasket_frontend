import NavBar from "../../components/NavBar";
import Footer from "../../components/Footer";
import {
  LocateIcon,
  SportBasketIcon,
  InfoIcon,
} from "../../icons";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import { clubsApi } from "../../services/api";

const VILLES = ["Cotonou", "Porto-Novo", "Parakou", "Abomey-Calavi"];
const TYPES = ["Compétitif", "Académie"];
const CATEGORIES = ["U14", "U16", "U18", "U20", "Senior"];

// Détermine la catégorie selon l'âge
function ageToCat(age) {
  const n = parseInt(age);
  if (isNaN(n) || n <= 0) return null;
  if (n <= 14) return "U14";
  if (n <= 16) return "U16";
  if (n <= 18) return "U18";
  if (n <= 20) return "U20";
  return "Senior";
}

export default function AnnuaireClub() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = localStorage.getItem("access_token");
  const user  = token ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const isVisitor = !!token && user?.role !== "COACH" && user?.role !== "ADMIN";

  const [clubs, setClubs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  // IDs des clubs suivis par l'utilisateur
  const [abonnesIds, setAbonnesIds] = useState(new Set());
  const [abonneLoading, setAbonneLoading] = useState(null); // id en cours

  // Filtres sélectionnés par l'utilisateur
  const [villesSel, setVillesSel] = useState([]);
  const [typesSel, setTypesSel] = useState([]);
  const [catsSel, setCatsSel] = useState([]);
  const [genreSel, setGenreSel] = useState(null); // null | "M" | "F"
  // Initialise la recherche depuis le paramètre URL ?search=...
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");

  // Nombre de pages total
  const PAGE_SIZE = 6;
  const totalPages = Math.ceil(total / PAGE_SIZE);

  // Chargement des clubs selon les filtres actifs
  const chargerClubs = useCallback(() => {
    setLoading(true);
    const params = { page, page_size: PAGE_SIZE };
    if (search) params.search = search;
    if (villesSel.length > 0) params.villes = villesSel.join(',');
    if (typesSel.length > 0) params.statuts = typesSel.join(',');
    if (catsSel.length > 0) params.categories = catsSel.join(',');
    if (genreSel) params.genre = genreSel;

    clubsApi
      .list(params)
      .then((data) => {
        setClubs(data.results ?? data);
        setTotal(data.count ?? (data.results ?? data).length);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [page, search, villesSel, typesSel, catsSel, genreSel]);

  useEffect(() => {
    chargerClubs();
  }, [chargerClubs]);

  // Charger les abonnements si connecté
  useEffect(() => {
    if (!isVisitor) return;
    clubsApi.mySubscriptions()
      .then(data => {
        const liste = data.results ?? data;
        // liste = Subscription[] {id, club: {id, nom,...}}
        setAbonnesIds(new Set(liste.map(s => s.club?.id ?? s.club)));
      })
      .catch(() => {});
  }, [isVisitor]);

  async function toggleAbonnement(e, clubId) {
    e.preventDefault(); // empêche le lien de naviguer
    e.stopPropagation();
    if (!token) { navigate("/loginVisiteur"); return; }
    if (!isVisitor) return;

    setAbonneLoading(clubId);
    const wasAbonne = abonnesIds.has(clubId);
    // Optimistic
    setAbonnesIds(prev => {
      const next = new Set(prev);
      wasAbonne ? next.delete(clubId) : next.add(clubId);
      return next;
    });
    try {
      wasAbonne ? await clubsApi.unsubscribe(clubId) : await clubsApi.subscribe(clubId);
    } catch {
      // Rollback
      setAbonnesIds(prev => {
        const next = new Set(prev);
        wasAbonne ? next.add(clubId) : next.delete(clubId);
        return next;
      });
    } finally {
      setAbonneLoading(null);
    }
  }

  // Cocher/décocher une ville
  function toggleVille(ville) {
    setPage(1);
    setVillesSel((prev) =>
      prev.includes(ville) ? prev.filter((v) => v !== ville) : [...prev, ville]
    );
  }

  // Cocher/décocher un type
  function toggleType(type) {
    setPage(1);
    setTypesSel((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  }

  // Cocher/décocher une catégorie
  function toggleCat(cat) {
    setPage(1);
    setCatsSel((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  function toggleGenre(g) {
    setPage(1);
    setGenreSel(prev => prev === g ? null : g);
  }

  // Lancer la recherche
  function lancerRecherche() {
    setPage(1);
    setSearch(searchInput);
  }

  // Réinitialiser tous les filtres
  function reinitialiser() {
    setVillesSel([]);
    setTypesSel([]);
    setCatsSel([]);
    setGenreSel(null);
    setSearch("");
    setSearchInput("");
    setPage(1);
  }

  return (
    <div>
      <NavBar />

      <div className="flex flex-col lg:flex-row max-w-7xl mx-auto px-4 sm:px-6 py-8 gap-6">
        {/* ── Panneau filtres ── */}
        <aside className="w-full lg:w-64 lg:shrink-0">
          <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 lg:sticky lg:top-4">
            <h2 className="font-bold text-text-primary-light dark:text-text-primary-dark mb-1">
              Filtres
            </h2>
            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-5">
              Affinez votre recherche
            </p>

            {/* Ville */}
            <div className="mb-5">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-blue-text dark:text-blue-400 mb-3 flex items-center gap-1">
                <LocateIcon className="text-red-500" /> Ville
              </h3>
              <ul className="flex flex-col gap-2">
                {VILLES.map((ville) => (
                  <li key={ville} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={ville}
                      checked={villesSel.includes(ville)}
                      onChange={() => toggleVille(ville)}
                      className="accent-orange-basket w-4 h-4 cursor-pointer"
                    />
                    <label
                      htmlFor={ville}
                      className="text-sm text-text-primary-light dark:text-text-primary-dark cursor-pointer"
                    >
                      {ville}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            {/* Type de club */}
            <div className="mb-5">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-blue-text dark:text-blue-400 mb-3 flex items-center gap-1">
                <SportBasketIcon className="text-blue-text" /> Type de club
              </h3>
              <ul className="flex flex-col gap-2">
                {TYPES.map((type) => (
                  <li key={type} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={type}
                      checked={typesSel.includes(type)}
                      onChange={() => toggleType(type)}
                      className="accent-orange-basket w-4 h-4 cursor-pointer"
                    />
                    <label
                      htmlFor={type}
                      className="text-sm text-text-primary-light dark:text-text-primary-dark cursor-pointer"
                    >
                      {type}
                    </label>
                    <div className="relative group inline-flex items-center">
                      <InfoIcon className="w-3 h-3 text-gray-400 cursor-pointer" />
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 rounded-lg bg-gray-900 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                        {type === "Académie"
                          ? "Club axé sur la formation et l'accompagnement des jeunes joueurs."
                          : "Club participant au championnat national de la FBBB."}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Genre */}
            <div className="mb-5">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-blue-text dark:text-blue-400 mb-3">
                ⚥ Genre
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {[{ val: "M", label: "Masculin", emoji: "👦" }, { val: "F", label: "Féminin", emoji: "👧" }].map(({ val, label, emoji }) => (
                  <button
                    key={val}
                    onClick={() => toggleGenre(val)}
                    className={`flex flex-col items-center gap-1 py-2.5 rounded-xl border text-sm font-semibold transition-all ${
                      genreSel === val
                        ? "bg-orange-basket text-white border-orange-basket shadow-md"
                        : "border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"
                    }`}
                  >
                    <span className="text-lg">{emoji}</span>
                    <span className="text-xs">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Catégories */}
            <div className="mb-5">
              <h3 className="text-[11px] font-bold uppercase tracking-widest text-blue-text dark:text-blue-400 mb-3">
                🏀 Catégorie acceptée
              </h3>
              <ul className="flex flex-col gap-2">
                {CATEGORIES.map((cat) => (
                  <li key={cat} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id={`cat-${cat}`}
                      checked={catsSel.includes(cat)}
                      onChange={() => toggleCat(cat)}
                      className="accent-orange-basket w-4 h-4 cursor-pointer"
                    />
                    <label
                      htmlFor={`cat-${cat}`}
                      className="text-sm text-text-primary-light dark:text-text-primary-dark cursor-pointer flex items-center gap-2"
                    >
                      {cat}
                      {cat === "U14" && <span className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark">≤ 14 ans</span>}
                      {cat === "U16" && <span className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark">15-16 ans</span>}
                      {cat === "U18" && <span className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark">17-18 ans</span>}
                      {cat === "U20" && <span className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark">19-20 ans</span>}
                      {cat === "Senior" && <span className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark">≥ 21 ans</span>}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <button
              onClick={reinitialiser}
              className="w-full py-2 rounded-lg border border-blue-text text-blue-text text-sm font-medium hover:bg-blue-text hover:text-white transition-all"
            >
              Réinitialiser
            </button>
          </div>
        </aside>

        {/* ── Liste des clubs ── */}
        <main className="flex-1">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-text-primary-light dark:text-text-primary-dark">
              Annuaire des Clubs
            </h2>
            {!loading && (
              <span className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                {total} club{total > 1 ? "s" : ""}
              </span>
            )}
          </div>

          {/* Barre de recherche */}
          <div className="flex items-center gap-3 bg-white dark:bg-card-dark rounded-xl px-4 py-3 shadow-sm border border-border-light dark:border-border-dark w-full mb-6">
            <svg className="w-5 h-5 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
            </svg>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && lancerRecherche()}
              placeholder="Rechercher un club (ex: Élan Cotonou, ASPAC...)"
              className="flex-1 outline-none text-sm text-gray-700 dark:text-text-primary-dark placeholder-gray-400 bg-transparent"
            />
            <button
              onClick={lancerRecherche}
              className="bg-blue-text text-white px-4 py-1.5 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity shrink-0"
            >
              Rechercher
            </button>
          </div>

          {/* Grille des clubs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bg-white dark:bg-card-dark rounded-xl overflow-hidden border border-border-light dark:border-border-dark animate-pulse">
                    <div className="h-48 bg-gray-200 dark:bg-gray-700" />
                    <div className="p-3 space-y-2">
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                    </div>
                  </div>
                ))
              : clubs.length === 0
              ? (
                  <div className="col-span-1 sm:col-span-2 xl:col-span-3 text-center py-16 text-text-secondary-light dark:text-text-secondary-dark">
                    Aucun club trouvé pour ces critères.
                  </div>
                )
              : clubs.map((club) => (
                  <div key={club.id} className="relative bg-white dark:bg-card-dark rounded-xl overflow-hidden border border-border-light dark:border-border-dark hover:-translate-y-1 transition-all group">
                    <Link to={`/clubs/${club.id}`} className="block">
                      {/* Bannière */}
                      <div className="relative h-48 bg-gray-100 dark:bg-bg-dark">
                        {club.banner ? (
                          <img src={club.banner} alt={club.nom} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full" style={{ backgroundColor: club.primary_color || "#1A1A2E" }} />
                        )}
                        {club.logo && (
                          <img src={club.logo} alt={`Logo ${club.nom}`}
                            className="absolute bottom-2 left-2 w-12 h-12 rounded-full border-2 border-white object-cover" />
                        )}
                        <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-white text-[10px] font-bold ${club.statut === "Compétitif" ? "bg-blue-700" : "bg-violet-700"}`}>
                          {club.statut}
                        </span>
                      </div>

                      {/* Infos */}
                      <div className="p-3 pb-2">
                        <h3 className="font-bold text-text-primary-light dark:text-text-primary-dark mb-1">{club.nom}</h3>
                        {club.founded_year && (
                          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1">
                            📅 Fondé en {club.founded_year}
                          </p>
                        )}
                        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">📍 {club.ville}</p>
                      </div>
                    </Link>

                    {/* Bouton abonnement */}
                    <div className="px-3 pb-3">
                      <button
                        onClick={(e) => toggleAbonnement(e, club.id)}
                        disabled={abonneLoading === club.id}
                        className={`w-full py-1.5 rounded-lg text-xs font-bold transition-all disabled:opacity-60 ${
                          abonnesIds.has(club.id)
                            ? "bg-orange-basket/10 text-orange-basket border border-orange-basket hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 hover:border-red-400"
                            : "bg-orange-basket text-white hover:opacity-90"
                        }`}
                      >
                        {abonneLoading === club.id ? (
                          <span className="inline-block w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin" />
                        ) : abonnesIds.has(club.id) ? (
                          "✓ Abonné"
                        ) : (
                          "+ S'abonner"
                        )}
                      </button>
                    </div>
                  </div>
                ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border-light dark:border-border-dark text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket transition-all disabled:opacity-40"
              >
                ← Précédent
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-xl text-sm font-bold transition-all ${
                    p === page
                      ? "bg-orange-basket text-white shadow-md"
                      : "border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"
                  }`}
                >
                  {p}
                </button>
              ))}

              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-border-light dark:border-border-dark text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket transition-all disabled:opacity-40"
              >
                Suivant →
              </button>
            </div>
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}
