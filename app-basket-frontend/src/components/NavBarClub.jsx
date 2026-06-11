import { Link, NavLink } from "react-router-dom";
import ThemeToggle from "../theme/ThemeToggle";

export default function NavBarClub() {
  const token = localStorage.getItem("access_token");
  const user = token ? JSON.parse(localStorage.getItem("user") || "null") : null;

  const isCoach = user?.role === "COACH";
  const isAdmin = user?.role === "ADMIN";

  return (
    <header>
      <div className="flex items-center justify-between pt-2 pb-2 px-4 sm:px-6 bg-white dark:bg-gray-900 shadow-md border-b border-border-light dark:border-border-dark">
        {/* Logo */}
        <Link to={isCoach ? "/dashboardCoach" : isAdmin ? "/dashboardAdmin" : "/"}>
          <img
            src="/images/logo/logo-basketscoop.png"
            alt="Logo clair"
            className="block dark:hidden h-[100px] w-auto object-contain"
          />
          <img
            src="/images/logo/logo-basketscoop-fond-sombre.png"
            alt="Logo sombre"
            className="hidden dark:block h-[100px] w-auto object-contain"
          />
        </Link>

        {/* Navigation — uniquement pour les visiteurs */}
        {!isCoach && !isAdmin && (
          <nav className="hidden sm:flex items-center space-x-1">
            {[
              { to: "/accueil", label: "Accueil" },
              { to: "/clubs", label: "Clubs" },
              { to: "/actualites", label: "Actualités" },
            ].map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `relative px-3 py-2 text-sm font-medium transition-colors duration-200
                   after:absolute after:bottom-0 after:left-3 after:right-3 after:h-0.5
                   after:rounded-full after:transition-all after:duration-300 after:bg-blue-text
                   ${isActive
                     ? "text-blue-text after:w-[calc(100%-24px)]"
                     : "text-text-secondary dark:text-gray-400 hover:text-blue-text after:w-0 hover:after:w-[calc(100%-24px)]"
                   }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}

        {/* Actions */}
        <div className="flex items-center gap-3">
          {isCoach ? (
            <Link
              to="/dashboardCoach"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-orange-basket text-orange-basket text-sm font-medium hover:bg-orange-basket hover:text-white transition-all"
            >
              {user?.profile_photo ? (
                <img src={user.profile_photo} alt="photo" className="w-6 h-6 rounded-full object-cover" />
              ) : (
                <span>🧑‍🏫</span>
              )}
              Mon tableau de bord
            </Link>
          ) : isAdmin ? (
            <Link
              to="/dashboardAdmin"
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-blue-text text-blue-text text-sm font-medium hover:bg-blue-text hover:text-white transition-all"
            >
              👤 Admin
            </Link>
          ) : user ? (
            <span className="text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
              {user.first_name || "Mon compte"}
            </span>
          ) : (
            <Link
              to="/loginVisiteur"
              className="px-4 py-1.5 rounded-lg bg-orange-basket text-white text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Se connecter
            </Link>
          )}

          <ThemeToggle />
        </div>
      </div>

    </header>
  );
}
