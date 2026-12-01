import { Link } from "react-router-dom";
import NavBar from "../../../components/NavBar";
import Footer from "../../../components/Footer";
import { useAccueil } from "./useAccueil";

/**
 * Variante « Presse sportive ».
 * Parti pris : une page de quotidien. Grille typographique stricte, filets
 * fins, titrage en serif, hiérarchie portée par la taille du texte plutôt
 * que par des cartes. Papier crème en clair, encre profonde en sombre.
 */
export default function AccueilPresse() {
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

  const dateDuJour = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="bg-[#f6f3ec] dark:bg-[#14120f] text-[#1a1713] dark:text-[#ece7dd] police-presse-texte">
      <NavBar />

      <main className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* ── Ours ───────────────────────────────────────────────── */}
        <div className="flex items-baseline justify-between gap-4 pt-10 pb-3 text-xs tracking-wide opacity-70">
          <span>Cotonou, Bénin</span>
          <span className="hidden sm:inline first-letter:capitalize">
            {dateDuJour}
          </span>
          <span>Édition quotidienne</span>
        </div>
        <div className="border-t-2 border-b border-current opacity-80 h-1.5" />

        {/* ── Une ────────────────────────────────────────────────── */}
        <section className="grid lg:grid-cols-12 gap-x-10 gap-y-8 pt-10 pb-12">
          <div className="lg:col-span-7">
            <h1 className="police-presse-titre text-[clamp(2.6rem,6.5vw,4.6rem)] leading-[0.95] tracking-tight">
              Le basket béninois,
              <br />
              <em className="italic">club par club</em>
            </h1>

            <p className="mt-6 text-lg leading-relaxed max-w-xl opacity-80">
              Les effectifs, les palmarès et l'actualité de chaque club du pays,
              rassemblés et tenus à jour par ceux qui les font vivre.
            </p>

            {/* Recherche globale */}
            <div ref={searchRef} className="relative max-w-xl mt-10">
              <form
                onSubmit={handleSearch}
                className="flex items-center gap-3 border-b-2 border-current pb-2"
              >
                <input
                  type="text"
                  value={search}
                  onChange={handleSearchChange}
                  onFocus={() => resultats && setDropOpen(true)}
                  placeholder="Rechercher un club, une actualité"
                  className="flex-1 min-w-0 bg-transparent text-base outline-none placeholder-current placeholder-opacity-40"
                />
                <button
                  type="submit"
                  className="shrink-0 police-presse-titre text-base italic hover:text-orange-basket transition-colors"
                >
                  {searching ? "Recherche…" : "Rechercher"}
                </button>
              </form>

              {dropOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-[#f6f3ec] dark:bg-[#1c1915] border border-current/20 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.9)] z-50">
                  {aucunResultat && (
                    <div className="px-5 py-6">
                      <p className="police-presse-titre text-lg">
                        Aucun résultat pour « {search} »
                      </p>
                      <Link
                        to="/clubs"
                        onClick={() => setDropOpen(false)}
                        className="inline-block mt-2 text-sm italic underline underline-offset-4"
                      >
                        Consulter l'annuaire complet
                      </Link>
                    </div>
                  )}

                  {resultats?.clubs.map((club) => (
                    <button
                      key={club.id}
                      onClick={() => handleSelectClub(club)}
                      className="w-full flex items-baseline gap-3 px-5 py-3 text-left border-b border-current/10 hover:bg-current/5 transition-colors"
                    >
                      <span className="police-presse-titre text-base truncate">
                        {club.nom}
                      </span>
                      <span className="text-xs opacity-60 ml-auto shrink-0">
                        {club.ville}
                      </span>
                    </button>
                  ))}

                  {resultats?.publications.map((pub) => (
                    <button
                      key={pub.id}
                      onClick={() => handleSelectPub(pub)}
                      className="w-full px-5 py-3 text-left border-b border-current/10 hover:bg-current/5 transition-colors"
                    >
                      <span className="block text-sm truncate">{pub.titre}</span>
                      <span className="block text-xs opacity-60 italic">
                        {pub.type} {pub.club_nom ? `· ${pub.club_nom}` : ""}
                      </span>
                    </button>
                  ))}

                  {!aucunResultat && resultats && (
                    <Link
                      to={`/clubs?search=${encodeURIComponent(search)}`}
                      onClick={() => setDropOpen(false)}
                      className="block px-5 py-3 text-sm italic underline underline-offset-4"
                    >
                      Tous les résultats
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          <figure className="lg:col-span-5">
            <img
              src="/images/Modern court.jpg"
              alt="Terrain de basket"
              className="w-full h-64 lg:h-[22rem] object-cover"
            />
            <figcaption className="mt-2 text-xs italic opacity-60 border-t border-current/20 pt-2">
              Les clubs du pays publient eux-mêmes leurs résultats et leurs
              convocations.
            </figcaption>
          </figure>
        </section>

        <div className="border-t border-current/25" />

        {/* ── Index des clubs ────────────────────────────────────── */}
        <section className="py-12">
          <div className="flex items-baseline justify-between gap-4 mb-6">
            <h2 className="police-presse-titre text-3xl">Clubs en vedette</h2>
            <Link
              to="/clubs"
              className="text-sm italic underline underline-offset-4 shrink-0 hover:text-orange-basket transition-colors"
            >
              L'annuaire complet
            </Link>
          </div>

          {loading ? (
            <div className="space-y-px">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 bg-current/5 animate-pulse" />
              ))}
            </div>
          ) : (
            <ol className="border-t border-current/25">
              {sectionClubs.map((club, i) => (
                <li key={club.id} className="border-b border-current/25">
                  <Link
                    to={`/clubs/${club.id}`}
                    className="group grid grid-cols-[2.5rem_1fr_auto] sm:grid-cols-[3rem_1fr_8rem_auto] items-center gap-4 py-5"
                  >
                    <span className="police-presse-titre text-2xl opacity-40">
                      {i + 1}
                    </span>

                    <span className="min-w-0">
                      <span className="block police-presse-titre text-xl sm:text-2xl truncate group-hover:text-orange-basket transition-colors">
                        {club.nom}
                      </span>
                      <span className="block text-sm opacity-60 italic">
                        {club.ville}
                        {club.statut ? ` — ${club.statut}` : ""}
                      </span>
                    </span>

                    <span className="hidden sm:block text-sm italic opacity-60 text-right">
                      {club.founded_year ? `fondé en ${club.founded_year}` : ""}
                    </span>

                    {club.logo ? (
                      <img
                        src={club.logo}
                        alt=""
                        className="w-12 h-12 object-cover shrink-0"
                      />
                    ) : (
                      <span className="w-12 h-12 shrink-0 border border-current/25 flex items-center justify-center police-presse-titre text-lg opacity-50">
                        {club.nom?.charAt(0)}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        {/* ── À la une ───────────────────────────────────────────── */}
        <section className="pb-12">
          <h2 className="police-presse-titre text-3xl mb-6">À la une</h2>

          {filVide ? (
            <p className="italic opacity-70">
              Aucune actualité pour le moment.{" "}
              <Link to="/actualites" className="underline underline-offset-4">
                Suivez des clubs pour garnir votre fil.
              </Link>
            </p>
          ) : (
            <div className="grid md:grid-cols-3 gap-8 border-t border-current/25 pt-8">
              {pubsAffichees.map((pub) => (
                <article
                  key={pub.id}
                  className="md:border-l md:first:border-l-0 border-current/20 md:pl-6 md:first:pl-0"
                >
                  {isConnected ? (
                    <Link
                      to={`/publications/${pub.id}`}
                      className="police-presse-titre text-xl leading-snug hover:text-orange-basket transition-colors"
                    >
                      {pub.titre}
                    </Link>
                  ) : (
                    <button
                      onClick={() => navigate("/loginVisiteur")}
                      className="text-left police-presse-titre text-xl leading-snug hover:text-orange-basket transition-colors"
                    >
                      {pub.titre}
                    </button>
                  )}
                  {pub.contenu && (
                    <p className="mt-2 text-sm leading-relaxed opacity-75 line-clamp-4">
                      {pub.contenu}
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}

          <div className="mt-8 text-sm italic">
            {isConnected ? (
              <Link to="/actualites" className="underline underline-offset-4">
                Lire toutes les actualités
              </Link>
            ) : (
              <button
                onClick={() => navigate("/loginVisiteur")}
                className="underline underline-offset-4"
              >
                Se connecter pour lire la suite
              </button>
            )}
          </div>
        </section>

        {/* ── Encart aux clubs ───────────────────────────────────── */}
        <section className="mb-16 border-2 border-current p-8 sm:p-10">
          <div className="grid lg:grid-cols-[1.5fr_1fr] gap-8 items-center">
            <div>
              <h2 className="police-presse-titre text-3xl sm:text-4xl leading-tight">
                Vous gérez un club ?
              </h2>
              <p className="mt-3 max-w-xl opacity-80 leading-relaxed">
                Tenez vous-même la page de votre club : effectif, palmarès,
                résultats et convocations, publiés en quelques minutes.
              </p>
              <ul className="mt-5 grid sm:grid-cols-2 gap-x-8 gap-y-1.5 text-sm">
                {[
                  "Présentation officielle du club",
                  "Publication des actualités",
                  "Mise en avant des équipes",
                  "Visibilité auprès des supporters",
                ].map((item) => (
                  <li key={item} className="italic opacity-80">
                    — {item}
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to="/loginCoach"
              className="justify-self-start lg:justify-self-end border-2 border-current px-8 py-4 police-presse-titre text-lg hover:bg-current hover:text-[#f6f3ec] dark:hover:text-[#14120f] transition-colors"
            >
              Inscrire mon club
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
