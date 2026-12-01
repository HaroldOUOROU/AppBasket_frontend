import { Link } from "react-router-dom";
import NavBar from "../../../components/NavBar";
import Footer from "../../../components/Footer";
import { useAccueil } from "./useAccueil";

/**
 * Variante « Affiche de match ».
 * Parti pris : une affiche imprimée. Aplats francs, angles vifs, aucune ombre
 * ni dégradé, titrage condensé très gras, image en bichromie. La page reste
 * sombre quel que soit le thème : c'est un objet graphique, pas une surface.
 */
export default function AccueilAffiche() {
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
    <div className="bg-[#0c0c0c] text-white police-affiche-texte">
      <NavBar />

      <main>
        {/* ── Affiche ────────────────────────────────────────────── */}
        <section className="grid lg:grid-cols-[1.15fr_1fr] border-b-4 border-white">
          <div className="px-6 sm:px-10 py-14 lg:py-20 flex flex-col justify-center">
            <h1 className="police-affiche-titre uppercase leading-[0.78] text-[clamp(3.5rem,13vw,8.5rem)]">
              Basket
              <br />
              <span className="text-orange-basket">Scoop</span>
            </h1>

            <div className="h-1 w-24 bg-orange-basket mt-6" />

            <p className="mt-6 max-w-md text-base text-white/70 leading-relaxed">
              Tous les clubs de basket du Bénin, leurs effectifs et leurs
              actualités, réunis au même endroit.
            </p>

            {/* Recherche globale */}
            <div ref={searchRef} className="relative w-full max-w-xl mt-10">
              <form onSubmit={handleSearch} className="flex border-2 border-white">
                <input
                  type="text"
                  value={search}
                  onChange={handleSearchChange}
                  onFocus={() => resultats && setDropOpen(true)}
                  placeholder="Chercher un club, une actualité"
                  className="flex-1 min-w-0 bg-transparent px-4 py-4 text-sm outline-none placeholder-white/40"
                />
                <button
                  type="submit"
                  className="shrink-0 bg-orange-basket text-black px-6 police-affiche-titre uppercase text-lg hover:bg-white transition-colors"
                >
                  {searching ? "..." : "Go"}
                </button>
              </form>

              {dropOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white text-black border-2 border-orange-basket z-50">
                  {aucunResultat && (
                    <div className="px-5 py-6">
                      <p className="police-affiche-titre uppercase text-xl">
                        Rien pour « {search} »
                      </p>
                      <Link
                        to="/clubs"
                        onClick={() => setDropOpen(false)}
                        className="inline-block mt-2 text-sm border-b-2 border-orange-basket"
                      >
                        Parcourir l'annuaire
                      </Link>
                    </div>
                  )}

                  {resultats?.clubs.map((club) => (
                    <button
                      key={club.id}
                      onClick={() => handleSelectClub(club)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left border-b border-black/10 hover:bg-orange-basket transition-colors"
                    >
                      {club.logo ? (
                        <img
                          src={club.logo}
                          alt={club.nom}
                          className="w-9 h-9 object-cover shrink-0"
                        />
                      ) : (
                        <span className="w-9 h-9 bg-[#0c0c0c] text-white flex items-center justify-center police-affiche-titre shrink-0">
                          {club.nom?.charAt(0)}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block police-affiche-titre uppercase text-base truncate">
                          {club.nom}
                        </span>
                        <span className="block text-xs text-black/60">
                          {club.ville}
                        </span>
                      </span>
                    </button>
                  ))}

                  {resultats?.publications.map((pub) => (
                    <button
                      key={pub.id}
                      onClick={() => handleSelectPub(pub)}
                      className="w-full px-4 py-3 text-left border-b border-black/10 hover:bg-orange-basket transition-colors"
                    >
                      <span className="block text-sm font-semibold truncate">
                        {pub.titre}
                      </span>
                      <span className="block text-xs text-black/60">
                        {pub.type} {pub.club_nom ? `· ${pub.club_nom}` : ""}
                      </span>
                    </button>
                  ))}

                  {!aucunResultat && resultats && (
                    <Link
                      to={`/clubs?search=${encodeURIComponent(search)}`}
                      onClick={() => setDropOpen(false)}
                      className="block px-4 py-3 text-sm font-semibold hover:bg-orange-basket transition-colors"
                    >
                      Tous les résultats
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Visuel en bichromie */}
          <div className="relative isolate min-h-[16rem] lg:min-h-full lg:border-l-4 border-white overflow-hidden">
            <img
              src="/images/Modern court.jpg"
              alt=""
              className="absolute inset-0 w-full h-full object-cover grayscale contrast-125"
            />
            <div className="absolute inset-0 bg-orange-basket mix-blend-multiply" />
          </div>
        </section>

        {/* Bande nationale */}
        <div className="flex h-2">
          <div className="flex-1 bg-bg-benin-green" />
          <div className="flex-1 bg-bg-benin-yellow" />
          <div className="flex-1 bg-bg-benin-red" />
        </div>

        {/* ── Clubs ──────────────────────────────────────────────── */}
        <section className="px-6 sm:px-10 py-16">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="police-affiche-titre uppercase text-[clamp(2rem,6vw,3.5rem)] leading-none">
              Clubs en vedette
            </h2>
            <Link
              to="/clubs"
              className="shrink-0 text-sm border-b-2 border-orange-basket pb-1 hover:text-orange-basket transition-colors"
            >
              Tout l'annuaire
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="border-2 border-white/30 h-72 animate-pulse" />
                ))
              : sectionClubs.map((club, i) => (
                  <article
                    key={club.id}
                    className="border-2 border-white group hover:bg-white hover:text-black transition-colors"
                  >
                    <div className="relative isolate h-44 border-b-2 border-white overflow-hidden bg-[#1a1a1a]">
                      {club.banner && (
                        <img
                          src={club.banner}
                          alt=""
                          className="absolute inset-0 w-full h-full object-cover grayscale"
                        />
                      )}
                      <span className="absolute top-0 left-0 bg-orange-basket text-black px-3 py-1 police-affiche-titre text-xl">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      {club.statut && (
                        <span className="absolute bottom-0 right-0 bg-white text-black px-3 py-1 text-[11px] font-semibold">
                          {club.statut}
                        </span>
                      )}
                    </div>

                    <div className="p-5">
                      <h3 className="police-affiche-titre uppercase text-2xl leading-none">
                        {club.nom}
                      </h3>
                      <p className="text-sm mt-2 opacity-60">{club.ville}</p>
                      <Link
                        to={`/clubs/${club.id}`}
                        className="inline-block mt-5 text-sm border-b-2 border-orange-basket pb-0.5"
                      >
                        Voir le profil
                      </Link>
                    </div>
                  </article>
                ))}
          </div>
        </section>

        {/* ── À la une ───────────────────────────────────────────── */}
        <section className="px-6 sm:px-10 pb-16">
          <h2 className="police-affiche-titre uppercase text-[clamp(2rem,6vw,3.5rem)] leading-none mb-8">
            À la une
          </h2>

          {filVide ? (
            <div className="border-2 border-white p-8">
              <p className="text-white/70">Aucune actualité pour le moment.</p>
              <Link
                to="/actualites"
                className="inline-block mt-3 text-sm border-b-2 border-orange-basket pb-0.5"
              >
                Suivre des clubs
              </Link>
            </div>
          ) : (
            <div className="border-t-2 border-white">
              {pubsAffichees.map((pub, i) => (
                <article
                  key={pub.id}
                  className="border-b-2 border-white py-6 grid grid-cols-[auto_1fr] gap-6 items-start group"
                >
                  <span className="police-affiche-titre text-4xl text-orange-basket leading-none">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    {isConnected ? (
                      <Link
                        to={`/publications/${pub.id}`}
                        className="police-affiche-titre uppercase text-xl sm:text-2xl leading-tight group-hover:text-orange-basket transition-colors"
                      >
                        {pub.titre}
                      </Link>
                    ) : (
                      <button
                        onClick={() => navigate("/loginVisiteur")}
                        className="text-left police-affiche-titre uppercase text-xl sm:text-2xl leading-tight group-hover:text-orange-basket transition-colors"
                      >
                        {pub.titre}
                      </button>
                    )}
                    {pub.contenu && (
                      <p className="text-sm text-white/60 mt-2 max-w-2xl line-clamp-2">
                        {pub.contenu}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          <div className="mt-8">
            {isConnected ? (
              <Link
                to="/actualites"
                className="text-sm border-b-2 border-orange-basket pb-0.5"
              >
                Toutes les actualités
              </Link>
            ) : (
              <button
                onClick={() => navigate("/loginVisiteur")}
                className="text-sm border-b-2 border-orange-basket pb-0.5"
              >
                Se connecter pour lire la suite
              </button>
            )}
          </div>
        </section>

        {/* ── Appel aux clubs ────────────────────────────────────── */}
        <section className="bg-orange-basket text-black px-6 sm:px-10 py-16">
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-10 items-center">
            <div>
              <h2 className="police-affiche-titre uppercase text-[clamp(2.2rem,7vw,4.5rem)] leading-[0.85]">
                Vous gérez
                <br />
                un club ?
              </h2>
              <ul className="mt-8 grid sm:grid-cols-2 gap-x-8 gap-y-3 max-w-2xl">
                {[
                  "Présentation officielle du club",
                  "Publication des actualités",
                  "Mise en avant des équipes",
                  "Visibilité auprès des supporters",
                ].map((item) => (
                  <li
                    key={item}
                    className="border-t-2 border-black/30 pt-2 text-sm font-medium"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <Link
              to="/loginCoach"
              className="justify-self-start lg:justify-self-end bg-black text-white px-10 py-5 police-affiche-titre uppercase text-2xl hover:bg-white hover:text-black transition-colors"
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
