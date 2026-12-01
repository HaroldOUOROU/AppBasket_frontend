import { Link } from "react-router-dom";

/**
 * Page de travail : liste les directions graphiques proposées pour l'accueil.
 * À supprimer, avec les variantes non retenues, une fois le choix fait.
 */
const VARIANTES = [
  {
    chemin: "/accueil/affiche",
    nom: "Affiche de match",
    police: "Anton + Archivo",
    resume:
      "Aplats francs, angles vifs, titrage condensé très gras, image en bichromie orange. Aucune ombre ni dégradé. Page sombre en permanence.",
  },
  {
    chemin: "/accueil/presse",
    nom: "Presse sportive",
    police: "Fraunces + Karla",
    resume:
      "Grille de quotidien : ours daté, filets fins, titrage serif, index des clubs en liste numérotée plutôt qu'en cartes. Papier crème, encre profonde.",
  },
  {
    chemin: "/accueil/parquet",
    nom: "Parquet plein écran",
    police: "celle du site",
    resume:
      "Le parquet occupe toute la page et reste fixe au défilement : la page glisse au-dessus du sol. Contenu posé sur des panneaux translucides. Réglé pour le thème sombre.",
  },
];

export default function VariantesAccueil() {
  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark text-text-primary-light dark:text-text-primary-dark">
      <div className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-black">Directions graphiques — accueil</h1>
        <p className="mt-3 text-text-secondary-light dark:text-text-secondary-dark">
          Trois reconstructions complètes de la page d'accueil. Fonctions et
          données identiques dans les trois : recherche globale, clubs en
          vedette, à la une, états connecté et déconnecté.
        </p>

        <div className="mt-10 flex flex-col gap-4">
          {VARIANTES.map((v) => (
            <Link
              key={v.chemin}
              to={v.chemin}
              className="block rounded-xl border border-border-light dark:border-border-dark p-5 hover:border-orange-basket transition-colors"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-xl font-bold">{v.nom}</h2>
                <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark shrink-0">
                  {v.police}
                </span>
              </div>
              <p className="mt-2 text-sm text-text-secondary-light dark:text-text-secondary-dark leading-relaxed">
                {v.resume}
              </p>
              <span className="inline-block mt-3 text-sm font-semibold text-orange-basket">
                Ouvrir {v.chemin}
              </span>
            </Link>
          ))}

          <Link
            to="/accueil"
            className="block rounded-xl border border-dashed border-border-light dark:border-border-dark p-5 hover:border-orange-basket transition-colors"
          >
            <h2 className="text-xl font-bold">Version actuelle</h2>
            <p className="mt-2 text-sm text-text-secondary-light dark:text-text-secondary-dark">
              Inchangée, pour comparaison.
            </p>
            <span className="inline-block mt-3 text-sm font-semibold text-orange-basket">
              Ouvrir /accueil
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
