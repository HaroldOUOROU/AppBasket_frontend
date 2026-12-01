import { Link } from "react-router-dom";
import NavBar from "../../../components/NavBar";
import Footer from "../../../components/Footer";
import { useAccueil } from "./useAccueil";

/* Texte posé directement sur le sol : ombre portée nette, sans flou,
   pour décoller les lettres du bois sans halo diffus. */
const SUR_PARQUET = "text-white drop-shadow-[0_2px_0_rgba(0,0,0,0.85)]";

export default function AccueilParquet() {
  const {
    sectionClubs,
    pubsAffichees,
    filVide,
    loading,
    search,
    resultats,
    searching,
    dropOpen,
    setDropOpen,
    searchRef,
    isConnected,
    aucunResultat,
    handleSearchChange,
    handleSelectClub,
    handleSelectPub,
    handleSearch,
    navigate,
  } = useAccueil();

  return (
    <div className="relative min-h-screen text-[#1a1a17] dark:text-[#e7e9ec]">
      {/* Le sol. Fixé : la page glisse au-dessus du parquet, qui ne
          bouge pas. */}
      <div className="fixed inset-0 -z-20 fond-parquet" aria-hidden="true" />
      <div className="fixed inset-0 -z-20 voile-parquet" aria-hidden="true" />

      {/* Marquages du terrain, fixes eux aussi */}
      <div
        className="fixed inset-0 -z-10 pointer-events-none hidden sm:block"
        aria-hidden="true"
      >
        <div className="absolute inset-8 border-2 trace-terrain" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[34rem] h-[34rem] rounded-full border-2 trace-terrain" />
        <div className="absolute -left-64 top-1/2 -translate-y-1/2 w-[30rem] h-[30rem] rounded-full border-2 trace-terrain" />
        <div className="absolute -right-64 top-1/2 -translate-y-1/2 w-[30rem] h-[30rem] rounded-full border-2 trace-terrain" />
        <div className="absolute top-8 bottom-8 left-1/2 w-0.5 trace-terrain border-l-2" />
      </div>

      <NavBar />

      <main className="relative">
        {/* Entrée en matière */}
        <section className="px-5 sm:px-8 min-h-[70vh] flex flex-col items-center justify-center text-center py-16">
          <h1
            className={`uppercase text-[clamp(3.2rem,12vw,8rem)] leading-[0.82] tracking-tight ${SUR_PARQUET}`}
          >
            Basket<span className="text-orange-basket">Scoop</span>
          </h1>

          {/* Recherche globale */}
          <div ref={searchRef} className="relative w-full max-w-xl mt-10">
            <form
              onSubmit={handleSearch}
              className="flex items-stretch overflow-hidden rounded-xl border-2 border-white bg-[#14171c]"
            >
              <input
                type="text"
                value={search}
                onChange={handleSearchChange}
                onFocus={() => resultats && setDropOpen(true)}
                placeholder="Club, ville, actualité"
                className="flex-1 min-w-0 bg-transparent px-4 py-3.5 text-sm text-white outline-none placeholder-[#8b949e]"
              />
              <button
                type="submit"
                className="shrink-0 bg-orange-basket px-6 uppercase text-[#14171c] text-lg tracking-wide hover:bg-white transition-colors"
              >
                {searching ? "…" : "Chercher"}
              </button>
            </form>

            {dropOpen && (
              <div className="panneau-terrain absolute top-full left-0 right-0 mt-2 text-left z-50">
                {aucunResultat && (
                  <div className="px-5 py-6 text-center">
                    <p className="uppercase text-lg">
                      Aucun résultat pour « {search} »
                    </p>
                    <Link
                      to="/clubs"
                      onClick={() => setDropOpen(false)}
                      className="inline-block mt-2 text-sm font-semibold text-orange-basket"
                    >
                      Ouvrir l'annuaire
                    </Link>
                  </div>
                )}

                {resultats?.clubs.map((club) => (
                  <button
                    key={club.id}
                    onClick={() => handleSelectClub(club)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left border-b border-[#cfc9bd] dark:border-[#39414c] hover:bg-[#f0ece4] dark:hover:bg-[#1c222a] transition-colors"
                  >
                    {club.logo ? (
                      <img
                        src={club.logo}
                        alt=""
                        className="w-9 h-9 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <span className="w-9 h-9 rounded-lg bg-[#14171c] text-white flex items-center justify-center shrink-0">
                        {club.nom?.charAt(0)}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block uppercase text-base truncate">
                        {club.nom}
                      </span>
                      <span className="block text-xs text-[#6b6b63] dark:text-[#9aa4b0]">
                        {club.ville}
                      </span>
                    </span>
                  </button>
                ))}

                {resultats?.publications.map((pub) => (
                  <button
                    key={pub.id}
                    onClick={() => handleSelectPub(pub)}
                    className="w-full px-4 py-3 text-left border-b border-[#cfc9bd] dark:border-[#39414c] hover:bg-[#f0ece4] dark:hover:bg-[#1c222a] transition-colors"
                  >
                    <span className="block text-sm font-semibold truncate">
                      {pub.titre}
                    </span>
                    <span className="block text-xs text-[#6b6b63] dark:text-[#9aa4b0]">
                      {pub.type} {pub.club_nom ? `· ${pub.club_nom}` : ""}
                    </span>
                  </button>
                ))}

                {!aucunResultat && resultats && (
                  <Link
                    to={`/clubs?search=${encodeURIComponent(search)}`}
                    onClick={() => setDropOpen(false)}
                    className="block px-4 py-3 text-sm font-semibold text-orange-basket"
                  >
                    Tous les résultats
                  </Link>
                )}
              </div>
            )}
          </div>

          {/* Ligne de fond aux couleurs nationales */}
          <div className="flex h-1.5 w-40 mt-12 overflow-hidden rounded-full">
            <div className="flex-1 bg-bg-benin-green" />
            <div className="flex-1 bg-bg-benin-yellow" />
            <div className="flex-1 bg-bg-benin-red" />
          </div>
        </section>

        {/* À la une */}
        {/* Un grand panneau qui porte le titre, et dedans une petite
            carte par actualité. */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-14">
          <div className="panneau-terrain">
            <div className="flex items-end justify-between gap-4 px-6 sm:px-10 pt-8 sm:pt-10 pb-2">
              <h2 className="uppercase text-4xl sm:text-6xl tracking-tight leading-none">
                À la une
              </h2>
              {isConnected ? (
                <Link
                  to="/actualites"
                  className="shrink-0 text-base font-semibold text-orange-basket"
                >
                  Toutes les actualités
                </Link>
              ) : (
                <button
                  onClick={() => navigate("/loginVisiteur")}
                  className="shrink-0 text-base font-semibold text-orange-basket"
                >
                  Voir plus
                </button>
              )}
            </div>

            {filVide ? (
              <div className="px-6 sm:px-10 py-14 text-center">
                <p className="text-[#6b6b63] dark:text-[#9aa4b0]">
                  Aucune actualité pour le moment.
                </p>
                <Link
                  to="/actualites"
                  className="inline-block mt-2 text-sm font-semibold text-orange-basket"
                >
                  Suivre des clubs
                </Link>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 p-6 sm:p-10">
                {pubsAffichees.map((pub) => (
                  <article
                    key={pub.id}
                    className="carte-terrain flex flex-col min-h-[12rem] hover:border-orange-basket transition-colors"
                  >
                    <div className="flex flex-col gap-2.5 p-5 sm:p-6 flex-1">
                      {isConnected ? (
                        <Link
                          to={`/publications/${pub.id}`}
                          className="font-semibold text-lg sm:text-xl leading-snug hover:text-orange-basket transition-colors"
                        >
                          {pub.titre}
                        </Link>
                      ) : (
                        <button
                          onClick={() => navigate("/loginVisiteur")}
                          className="text-left font-semibold text-lg sm:text-xl leading-snug hover:text-orange-basket transition-colors"
                        >
                          {pub.titre}
                        </button>
                      )}

                      {pub.contenu && (
                        <p className="text-base text-[#6b6b63] dark:text-[#9aa4b0] leading-relaxed line-clamp-4">
                          {pub.contenu}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Clubs */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-14">
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2
              className={`uppercase text-3xl sm:text-4xl tracking-tight ${SUR_PARQUET}`}
            >
              Clubs en vedette
            </h2>
            <Link
              to="/clubs"
              className={`shrink-0 text-sm font-semibold ${SUR_PARQUET}`}
            >
              Tout l'annuaire
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="panneau-terrain h-52 animate-pulse" />
                ))
              : sectionClubs.map((club, i) => (
                  <article
                    key={club.id}
                    className="panneau-terrain hover:border-orange-basket transition-colors"
                  >
                    <div className="relative h-36 bg-[#2b2a27]">
                      {club.banner && (
                        <img
                          src={club.banner}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      )}
                      <span className="absolute top-2 left-2 rounded-md bg-[#14171c] px-2.5 py-0.5 text-2xl leading-tight text-white">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {club.logo && (
                        <img
                          src={club.logo}
                          alt=""
                          className="absolute bottom-2 right-2 w-11 h-11 rounded-lg border-2 border-white object-cover"
                        />
                      )}
                    </div>

                    <div className="px-4 py-4">
                      <h3 className="uppercase text-2xl leading-none tracking-tight">
                        {club.nom}
                      </h3>
                      <div className="mt-2 flex items-center gap-2 text-sm text-[#6b6b63] dark:text-[#9aa4b0]">
                        <span>{club.ville}</span>
                        {club.statut && (
                          <>
                            <span className="w-3 h-px bg-current" />
                            <span>{club.statut}</span>
                          </>
                        )}
                      </div>
                      <Link
                        to={`/clubs/${club.id}`}
                        className="inline-block mt-4 uppercase text-sm tracking-widest text-orange-basket"
                      >
                        Voir le profil
                      </Link>
                    </div>
                  </article>
                ))}
          </div>
        </section>

        {/* Appel aux clubs */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-16">
          <div className="panneau-terrain relative px-8 py-12">
            <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full border-2 trace-terrain" />
            <div className="relative grid lg:grid-cols-[1.5fr_1fr] gap-8 items-center">
              <div>
                <h2 className="uppercase text-4xl sm:text-5xl leading-[0.9] tracking-tight">
                  Vous gérez un club ?
                </h2>
                <p className="mt-4 max-w-xl text-[#6b6b63] dark:text-[#9aa4b0] leading-relaxed">
                  Ouvrez la page de votre club et tenez-la à jour vous-même,
                  match après match.
                </p>
                <ul className="mt-6 grid sm:grid-cols-2 gap-x-8 gap-y-2.5 text-sm">
                  {[
                    "Présentation officielle du club",
                    "Publication des actualités",
                    "Mise en avant des équipes",
                    "Visibilité auprès des supporters",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <span className="w-4 h-0.5 bg-orange-basket shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                to="/loginCoach"
                className="justify-self-start lg:justify-self-end rounded-xl bg-orange-basket text-[#14171c] px-9 py-4 uppercase text-xl tracking-wide hover:bg-[#14171c] hover:text-white transition-colors"
              >
                Inscrire mon club
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
