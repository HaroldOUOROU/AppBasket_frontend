import { CampIcon } from "../../icons";
import NavBar from "../../components/NavBar";
import Footer from "../../components/Footer";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef, useCallback } from "react";
import { clubsApi, publicationsApi } from "../../services/api";

/* Publications fictives affichées quand l'utilisateur n'est pas connecté */
const MOCK_PUBS = [
  {
    id: "m1",
    type: "Résultat",
    titre: "Victoire 78-65 face à ASC Cotonou",
    contenu:
      "Belle performance collective des joueurs de l'AS Héritier 2A2B lors de ce derby cotonois.",
  },
  {
    id: "m2",
    type: "Événement",
    titre: "Tournoi National U18 — inscriptions ouvertes",
    contenu:
      "La FBBÉNIN lance les inscriptions pour le tournoi national des moins de 18 ans, prévu à Porto-Novo.",
  },
  {
    id: "m3",
    type: "Actualités",
    titre: "Renaissance BC signe un nouveau meneur",
    contenu:
      "Le club annonce l'arrivée d'un meneur de jeu expérimenté pour renforcer son effectif cette saison.",
  },
];

export default function Accueil() {
  const navigate = useNavigate();
  const [sectionClubs, setSectionClubs] = useState([]);
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Recherche globale ──────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [resultats, setResultats] = useState(null); // null = pas encore cherché
  const [searching, setSearching] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();
  const isConnected = !!user;

  // Fermer le dropdown si clic en dehors
  useEffect(() => {
    function handler(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setDropOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    Promise.all([
      clubsApi.list({ ordering: "-created_at" }),
      publicationsApi.list({ ordering: "-created_at" }),
    ])
      .then(([clubsData, pubsData]) => {
        setSectionClubs((clubsData.results ?? clubsData).slice(0, 4));
        setPublications((pubsData.results ?? pubsData).slice(0, 3));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Recherche live avec debounce 350ms
  function handleSearchChange(e) {
    const val = e.target.value;
    setSearch(val);
    clearTimeout(debounceRef.current);

    if (!val.trim()) {
      setResultats(null);
      setDropOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      setDropOpen(true);
      try {
        const [clubsData, pubsData] = await Promise.all([
          clubsApi.list({ search: val.trim() }),
          publicationsApi.list({ search: val.trim() }),
        ]);
        setResultats({
          clubs: (clubsData.results ?? clubsData).slice(0, 4),
          publications: (pubsData.results ?? pubsData).slice(0, 3),
        });
      } catch {
        setResultats({ clubs: [], publications: [] });
      } finally {
        setSearching(false);
      }
    }, 350);
  }

  function handleSelectClub(club) {
    setSearch("");
    setDropOpen(false);
    navigate(`/clubs/${club.id}`);
  }

  function handleSelectPub(pub) {
    setSearch("");
    setDropOpen(false);
    navigate(`/publications/${pub.id}`);
  }

  function handleSearch(e) {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/clubs?search=${encodeURIComponent(search.trim())}`);
      setDropOpen(false);
    }
  }

  const aucunResultat =
    resultats &&
    resultats.clubs.length === 0 &&
    resultats.publications.length === 0;

  return (
    <div>
      <NavBar />
      <main>
        {/* Hero */}
        <section
          className="relative rounded-2xl overflow-hidden mx-4 mt-4"
          style={{ backgroundImage: `url("/images/Modern court.jpg")` }}
        >
          <div className="absolute inset-0 bg-black/50" />

          <div className="relative z-10 flex flex-col items-center justify-center min-h-[32rem] px-6 text-center">
            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight">
              Bienvenue sur{" "}
              <span className="text-4xl font-bold text-orange-basket">
                Basket <span className="text-white">Scoop</span>
              </span>
            </h1>
            <p className="mt-4 text-gray-200 max-w-lg text-base">
              Découvrez les clubs de basketball au Bénin et restez informé des
              dernières actualités.
            </p>

            {/* Barre de recherche globale */}
            <div ref={searchRef} className="relative w-full max-w-lg mt-8">
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-3 bg-white dark:bg-card-dark rounded-xl px-4 py-3 shadow-md"
              >
                {searching ? (
                  <span className="w-5 h-5 border-2 border-orange-basket border-t-transparent rounded-full animate-spin shrink-0" />
                ) : (
                  <svg
                    className="w-5 h-5 text-gray-400 shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
                    />
                  </svg>
                )}
                <div className="w-px h-5 bg-border-light dark:bg-border-dark" />
                <input
                  type="text"
                  value={search}
                  onChange={handleSearchChange}
                  onFocus={() => resultats && setDropOpen(true)}
                  placeholder="Clubs, actualités..."
                  className="flex-1 outline-none text-sm text-gray-700 dark:text-text-primary-dark placeholder-gray-400 bg-transparent"
                />
                <button
                  type="submit"
                  className="bg-orange-basket text-white px-6 py-2 rounded-lg text-sm font-semibold hover:opacity-90 transition-opacity shrink-0"
                >
                  Rechercher
                </button>
              </form>

              {/* Dropdown résultats */}
              {dropOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-card-dark rounded-2xl shadow-2xl border border-border-light dark:border-border-dark overflow-hidden z-50">
                  {/* Aucun résultat */}
                  {aucunResultat && (
                    <div className="px-5 py-6 text-center">
                      <p className="text-2xl mb-2">🏀</p>
                      <p className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark">
                        Aucun résultat pour "{search}"
                      </p>
                      <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1">
                        Club introuvable. Vérifie l'orthographe ou explore
                        l'annuaire.
                      </p>
                      <Link
                        to="/clubs"
                        onClick={() => setDropOpen(false)}
                        className="inline-block mt-3 text-xs text-orange-basket font-semibold hover:underline"
                      >
                        Voir tous les clubs →
                      </Link>
                    </div>
                  )}

                  {/* Clubs trouvés */}
                  {resultats?.clubs.length > 0 && (
                    <div>
                      <p className="px-4 pt-3 pb-1 text-[10px] uppercase tracking-widest font-bold text-text-secondary-light dark:text-text-secondary-dark">
                        🏟️ Clubs
                      </p>
                      {resultats.clubs.map((club) => (
                        <button
                          key={club.id}
                          onClick={() => handleSelectClub(club)}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-bg-light dark:hover:bg-bg-dark transition-colors text-left"
                        >
                          {club.logo ? (
                            <img
                              src={club.logo}
                              alt={club.nom}
                              className="w-9 h-9 rounded-full object-cover border border-border-light dark:border-border-dark shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-orange-basket/15 flex items-center justify-center shrink-0">
                              <span className="text-orange-basket text-sm font-bold">
                                {club.nom?.charAt(0)}
                              </span>
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark truncate">
                              {club.nom}
                            </p>
                            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                              📍 {club.ville}
                            </p>
                          </div>
                          <span className="ml-auto text-xs text-orange-basket shrink-0">
                            Voir →
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Publications trouvées */}
                  {resultats?.publications.length > 0 && (
                    <div
                      className={
                        resultats?.clubs.length > 0
                          ? "border-t border-border-light dark:border-border-dark"
                          : ""
                      }
                    >
                      <p className="px-4 pt-3 pb-1 text-[10px] uppercase tracking-widest font-bold text-text-secondary-light dark:text-text-secondary-dark">
                        📰 Publications
                      </p>
                      {resultats.publications.map((pub) => (
                        <button
                          key={pub.id}
                          onClick={() => handleSelectPub(pub)}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-bg-light dark:hover:bg-bg-dark transition-colors text-left"
                        >
                          <div className="w-9 h-9 rounded-full bg-blue-text/10 flex items-center justify-center shrink-0">
                            <span className="text-blue-text text-sm">📄</span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark truncate">
                              {pub.titre}
                            </p>
                            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                              {pub.type} · {pub.club_nom || ""}
                            </p>
                          </div>
                          <span className="ml-auto text-xs text-orange-basket shrink-0">
                            Voir →
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Voir tous dans l'annuaire */}
                  {!aucunResultat && resultats && (
                    <div className="border-t border-border-light dark:border-border-dark px-4 py-3">
                      <Link
                        to={`/clubs?search=${encodeURIComponent(search)}`}
                        onClick={() => setDropOpen(false)}
                        className="text-xs text-orange-basket font-semibold hover:underline"
                      >
                        Voir tous les résultats dans l'annuaire →
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bandeau couleurs Bénin */}
          <div className="absolute bottom-0 left-0 right-0 h-1.5 flex">
            <div className="flex-1 bg-bg-benin-green" />
            <div className="flex-1 bg-bg-benin-yellow" />
            <div className="flex-1 bg-bg-benin-red" />
          </div>
        </section>

        {/* Corps */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Clubs en vedette */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
                Clubs en Vedette
              </h2>
              <Link
                to="/clubs"
                className="text-xs text-orange-basket font-semibold hover:underline"
              >
                Voir tous →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {loading
                ? Array.from({ length: 4 }).map((_, i) => (
                    <div
                      key={i}
                      className="bg-white dark:bg-card-dark rounded-xl overflow-hidden shadow-sm border border-border-light dark:border-border-dark animate-pulse"
                    >
                      <div className="h-36 bg-gray-200 dark:bg-gray-700" />
                      <div className="p-3 space-y-2">
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                      </div>
                    </div>
                  ))
                : sectionClubs.map((club) => (
                    <div
                      key={club.id}
                      className="bg-white dark:bg-card-dark rounded-xl overflow-hidden shadow-sm border border-border-light dark:border-border-dark hover:-translate-y-1 transition-all"
                    >
                      <div className="relative h-36 bg-gray-100 dark:bg-bg-dark">
                        {club.banner && (
                          <img
                            src={club.banner}
                            alt={club.nom}
                            className="w-full h-full object-cover"
                          />
                        )}
                        {club.logo && (
                          <img
                            src={club.logo}
                            alt={`Logo ${club.nom}`}
                            className="absolute bottom-2 left-2 w-10 h-10 rounded-full border-2 border-white object-cover"
                          />
                        )}
                      </div>
                      <div className="p-3">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-bold text-sm text-text-primary-light dark:text-text-primary-dark">
                            {club.nom}
                          </h3>
                          {club.statut && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full font-medium bg-orange-basket/15 text-orange-basket">
                              {club.statut}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-3">
                          📍 {club.ville}
                        </p>
                        <Link
                          to={`/clubs/${club.id}`}
                          className="text-xs text-orange-basket font-semibold hover:underline"
                        >
                          Voir Profil →
                        </Link>
                      </div>
                    </div>
                  ))}
            </div>

            <div className="flex justify-center mt-8">
              <Link
                to="/clubs"
                className="px-6 py-2 rounded-xl border border-border-light dark:border-border-dark text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket transition-all"
              >
                Voir tous les clubs
              </Link>
            </div>
          </div>

          {/* Colonne droite */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            {/* À la une */}
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4">
              <h2 className="text-base font-bold text-text-primary-light dark:text-text-primary-dark mb-4 flex items-center gap-2">
                <CampIcon className="w-5 h-5 text-orange-basket" /> À la une
              </h2>

              {(() => {
                /* Publications à afficher : réelles si connecté, fictives sinon */
                const liste = isConnected ? publications : MOCK_PUBS;

                if (isConnected && publications.length === 0) {
                  return (
                    <div className="py-4 text-center">
                      <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-3">
                        Aucune actualité pour le moment.
                      </p>
                      <Link
                        to="/actualites"
                        className="text-xs text-orange-basket font-semibold hover:underline"
                      >
                        Suivez des clubs pour voir leur actu →
                      </Link>
                    </div>
                  );
                }

                return (
                  <div className="flex flex-col gap-4">
                    {liste.map((pub, i) => (
                      <div
                        key={pub.id}
                        className={
                          i < liste.length - 1
                            ? "border-b border-border-light dark:border-border-dark pb-4"
                            : ""
                        }
                      >
                        <span className="text-[10px] font-semibold text-blue-text uppercase">
                          {pub.type}
                        </span>
                        {/* Si non connecté → clic redirige vers login */}
                        {isConnected ? (
                          <Link
                            to={`/publications/${pub.id}`}
                            className="block text-sm font-semibold text-text-primary-light dark:text-text-primary-dark mt-1 hover:text-orange-basket transition-colors"
                          >
                            {pub.titre}
                          </Link>
                        ) : (
                          <button
                            onClick={() => navigate("/loginVisiteur")}
                            className="block w-full text-left text-sm font-semibold text-text-primary-light dark:text-text-primary-dark mt-1 hover:text-orange-basket transition-colors"
                          >
                            {pub.titre}
                          </button>
                        )}
                        {pub.contenu && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                            {pub.contenu}
                          </p>
                        )}
                      </div>
                    ))}

                    {isConnected ? (
                      <Link
                        to="/actualites"
                        className="text-xs text-orange-basket font-semibold hover:underline"
                      >
                        Voir toutes les actualités →
                      </Link>
                    ) : (
                      <button
                        onClick={() => navigate("/loginVisiteur")}
                        className="text-xs text-orange-basket font-semibold hover:underline text-left"
                      >
                        Connectez-vous pour voir plus →
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* CTA contextuel */}
            <div className="bg-blue-text rounded-xl p-4">
              {isConnected ? (
                <>
                  <h3 className="text-white font-bold text-sm mb-1">
                    Suivez vos clubs
                  </h3>
                  <p className="text-gray-300 text-xs mb-3">
                    Abonnez-vous pour recevoir leurs publications dans votre
                    fil.
                  </p>
                  <Link
                    to="/clubs"
                    className="block text-center px-4 py-2 rounded-lg bg-orange-basket text-white text-xs font-bold hover:opacity-90 transition"
                  >
                    Explorer les clubs
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-gray-300 text-xs mb-3">
                    Connectez-vous et abonnez-vous à vos clubs pour ne rien
                    manquer de leurs actualités.
                  </p>
                  <Link
                    to="/loginVisiteur"
                    className="block text-center px-4 py-2 rounded-lg bg-orange-basket text-white text-xs font-bold hover:opacity-90 transition"
                  >
                    Se connecter / S'inscrire
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        {/* Section coach */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-14">
          <div className="relative overflow-hidden rounded-3xl bg-blue-text px-8 py-10">
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5" />
            <div className="absolute -bottom-16 left-10 w-52 h-52 rounded-full bg-orange-basket/10" />

            <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
              <div className="max-w-2xl">
                <span className="text-[10px] uppercase tracking-[0.3em] text-orange-200 font-bold">
                  Clubs & Organisations
                </span>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-white mt-3 leading-tight">
                  Vous gérez un club ?
                </h2>
                <p className="text-sm md:text-base text-blue-100 mt-4 leading-relaxed max-w-xl">
                  Rejoignez BasketScoop pour présenter votre club, publier vos
                  actualités et développer votre visibilité.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
                  {[
                    "Présentation officielle du club",
                    "Publication des actualités",
                    "Mise en avant des équipes",
                    "Visibilité auprès des supporters",
                  ].map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 text-sm text-white"
                    >
                      <div className="w-2 h-2 rounded-full bg-orange-basket shrink-0" />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-4 shrink-0">
                <Link
                  to="/loginCoach"
                  className="px-7 py-3 rounded-xl bg-orange-basket text-white font-semibold shadow-lg hover:scale-[1.02] transition-all"
                >
                  Inscrire mon club
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
