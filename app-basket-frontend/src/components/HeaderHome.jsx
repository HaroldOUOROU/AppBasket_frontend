import { Link } from "react-router-dom";
import ThemeToggle from "../theme/ThemeToggle";

export default function HeaderHome() {
  return (
    <header className="h-16 flex items-center justify-between px-6 md:px-12 bg-white dark:bg-card-dark border-b border-border-light dark:border-border-dark">
      <Link to="">
        {/* Logo clair */}
        <img
          src="/images/logo/logo-basketscoop.png"
          alt="Logo clair"
          className="block dark:hidden h-[100px] w-auto object-contain"
        />

        {/* Logo sombre */}
        <img
          src="/images/logo/logo-basketscoop-fond-sombre.png"
          alt="Logo sombre"
          className="hidden dark:block h-[100px] w-auto object-contain"
        />
      </Link>

      <div className="flex items-center gap-2">
        <button className="px-4 py-1.5 rounded-lg">Se connecter</button>

        <ThemeToggle />
      </div>
    </header>
  );
}
