import { useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import ThemeToggle from "../theme/ThemeToggle";

export default function DashboardAdmin() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  useEffect(() => {
    if (!user.role || user.role !== "ADMIN") {
      localStorage.clear();
      navigate("/loginAdmin", { replace: true });
    }
  }, []);

  function handleDeconnexion() {
    localStorage.clear();
    navigate("/loginAdmin");
  }

  const menuItems = [
    { label: "Dashboard",       icone: "📊", to: "/dashboardAdmin" },
    { label: "Coachs à valider", icone: "✅", to: "/dashboardAdmin/coachs" },
    { label: "Utilisateurs",    icone: "👤", to: "/dashboardAdmin/utilisateurs" },
    { label: "Modération",      icone: "🛡️", to: "/dashboardAdmin/moderation" },
    { label: "Clubs",           icone: "🏟️", to: "/dashboardAdmin/clubs" },
    { label: "Statistiques",    icone: "📈", to: "/dashboardAdmin/statistiques" },
    { label: "Audit log",       icone: "🧾", to: "/dashboardAdmin/audit-log" },
    { label: "Paramètres",      icone: "⚙️", to: "/dashboardAdmin/parametres" },
  ];

  const { pathname } = useLocation();

  const initiale = (user.first_name?.charAt(0) || user.email?.charAt(0) || "A").toUpperCase();

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-6 bg-white dark:bg-card-dark border-b border-border-light dark:border-border-dark shrink-0">
        <Link to="/">
          <img src="/images/logo/logo-basketscoop.png" alt="Logo" className="block dark:hidden h-25 w-auto object-contain" />
          <img src="/images/logo/logo-basketscoop-fond-sombre.png" alt="Logo" className="hidden dark:block h-25 w-auto object-contain" />
        </Link>
        <ThemeToggle />
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="flex flex-col w-64 bg-card-light dark:bg-card-dark border-r border-border-light dark:border-border-dark shadow-sm">
          {/* Navigation */}
          <nav className="flex flex-col gap-1 flex-1 p-4 overflow-y-auto">
            {menuItems.map(({ label, icone, to }) => {
              const isActive = to === "/dashboardAdmin" ? pathname === to : pathname.startsWith(to);
              return (
                <Link
                  key={label}
                  to={to}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-orange-basket text-white"
                      : "text-text-secondary-light dark:text-text-secondary-dark hover:bg-bg-light dark:hover:bg-bg-dark hover:text-text-primary-light dark:hover:text-text-primary-dark"
                  }`}
                >
                  <span>{icone}</span>
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Profil + déconnexion en bas */}
          <div className="p-4 border-t border-border-light dark:border-border-dark space-y-2">
            <div className="flex items-center gap-3 px-2 py-1">
              <div className="w-8 h-8 rounded-full bg-orange-basket/20 flex items-center justify-center text-orange-basket text-sm font-bold shrink-0">
                {initiale}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-text-primary-light dark:text-text-primary-dark truncate">
                  {user.first_name ? `${user.first_name} ${user.last_name || ""}`.trim() : user.email || "Admin"}
                </p>
                <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark">Administrateur</p>
              </div>
            </div>
            <button
              onClick={handleDeconnexion}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all"
            >
              <span>🚪</span>
              <span>Déconnexion</span>
            </button>
          </div>
        </aside>

        {/* Contenu */}
        <main className="flex-1 p-6 overflow-y-auto bg-bg-light dark:bg-bg-dark">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
