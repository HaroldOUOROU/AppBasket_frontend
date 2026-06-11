import { useEffect, useState, useRef, useCallback } from "react";
import { Link, useLocation, Outlet, useNavigate } from "react-router-dom";
import ThemeToggle from "../theme/ThemeToggle";
import { notificationsApi } from "../services/api";

/* ── Son de notification ─────────────────────────────────────────── */
function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.18].forEach(offset => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 880; osc.type = "sine";
      gain.gain.setValueAtTime(0.15, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.12);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.12);
    });
  } catch (_) {}
}

/* ── Cloche notifications coach ─────────────────────────────────── */
function CoachNotifBell() {
  const [count, setCount]     = useState(0);
  const [notifs, setNotifs]   = useState([]);
  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const prevCount = useRef(0);
  const bellRef   = useRef(null);
  const navigate  = useNavigate();

  useEffect(() => {
    function handler(e) {
      if (bellRef.current && !bellRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const fetchCount = useCallback(async () => {
    try {
      const data = await notificationsApi.unreadCount();
      const n = data.unread_count ?? 0;
      if (n > prevCount.current && prevCount.current >= 0) playBeep();
      prevCount.current = n;
      setCount(n);
    } catch (_) {}
  }, []);

  useEffect(() => {
    fetchCount();
    const id = setInterval(fetchCount, 30000);
    return () => clearInterval(id);
  }, [fetchCount]);

  async function toggleOpen() {
    if (open) { setOpen(false); return; }
    setOpen(true); setLoading(true);
    try {
      const data = await notificationsApi.list();
      setNotifs(data.results ?? data);
      if (count > 0) { await notificationsApi.markAllRead(); setCount(0); }
    } catch (_) {} finally { setLoading(false); }
  }

  function timeAgo(d) {
    if (!d) return "";
    const m = Math.floor((Date.now() - new Date(d)) / 60000);
    if (m < 1) return "À l'instant";
    if (m < 60) return `${m} min`;
    const h = Math.floor(m / 60);
    if (h < 24) return `${h}h`;
    return `${Math.floor(h / 24)}j`;
  }

  return (
    <div className="relative" ref={bellRef}>
      <button onClick={toggleOpen}
        className="relative w-9 h-9 rounded-xl flex items-center justify-center hover:bg-bg-light dark:hover:bg-gray-800 transition-colors text-text-secondary-light dark:text-gray-400">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {count > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center leading-none">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-gray-900 border border-border-light dark:border-border-dark shadow-2xl overflow-hidden z-50">
          <div className="flex items-center justify-between px-4 py-3 border-b border-border-light dark:border-border-dark">
            <p className="text-sm font-black text-text-primary-light dark:text-text-primary-dark">🔔 Notifications</p>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="p-6 text-center">
                <span className="inline-block w-5 h-5 border-2 border-orange-basket border-t-transparent rounded-full animate-spin" />
              </div>
            ) : notifs.length === 0 ? (
              <p className="p-6 text-center text-sm text-text-secondary-light dark:text-text-secondary-dark">Aucune notification</p>
            ) : notifs.map(n => (
              <button key={n.id}
                onClick={() => { setOpen(false); if (n.lien) navigate(n.lien); }}
                className={`w-full flex items-start gap-3 px-4 py-3 hover:bg-bg-light dark:hover:bg-gray-800 transition-colors border-b border-border-light dark:border-border-dark last:border-0 text-left ${!n.lu ? "bg-orange-basket/5" : ""}`}>
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0 mt-0.5 ${n.message?.includes("refusée") ? "bg-red-500/15 text-red-500" : "bg-orange-basket/15 text-orange-basket"}`}>
                  {n.message?.includes("refusée") ? "❌" : "🔔"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-text-primary-light dark:text-text-primary-dark leading-snug line-clamp-3">{n.message}</p>
                  <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark mt-1">{timeAgo(n.created_at)}</p>
                </div>
                {!n.lu && <span className="w-2 h-2 rounded-full bg-orange-basket shrink-0 mt-1.5" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardCoach() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const prenom = user.first_name || "Coach";
  const photo = user.profile_photo || null;

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Redirige vers loginCoach si l'utilisateur connecté n'est pas un coach
  useEffect(() => {
    if (!user.role || user.role !== "COACH") {
      localStorage.clear();
      navigate("/loginCoach", { replace: true });
    }
  }, []);

  const menuItems = [
    { label: "Dashboard", icone: "📊", to: "/dashboardCoach" },
    { label: "Profil du club", icone: "🏠", to: "/dashboardCoach/profilClub" },
    { label: "Staff", icone: "🧑‍🏫", to: "/dashboardCoach/staff" },
    { label: "Effectif", icone: "👥", to: "/dashboardCoach/effectif" },
    { label: "Palmares", icone: "🏆", to: "/dashboardCoach/palmares" },
    { label: "Médias", icone: "📷", to: "/dashboardCoach/medias" },
    { label: "Joueurs Phares", icone: "⭐", to: "/dashboardCoach/joueurPhare" },
    { label: "Publication", icone: "🚀", to: "/dashboardCoach/publication" },
  ];

  const { pathname } = useLocation();

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-4 sm:px-6 bg-white dark:bg-card-dark border-b border-border-light dark:border-border-dark">
        <div className="flex items-center gap-3">
          {/* Hamburger pour mobile */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-lg hover:bg-bg-light dark:hover:bg-bg-dark transition"
            aria-label="Menu"
          >
            <span className="text-xl">{sidebarOpen ? "✕" : "☰"}</span>
          </button>

          <Link to="/">
            {/* Logo clair */}
            <img
              src="/images/logo/logo-basketscoop.png"
              alt="Logo clair"
              className="block dark:hidden h-25 w-auto object-contain"
            />
            {/* Logo sombre */}
            <img
              src="/images/logo/logo-basketscoop-fond-sombre.png"
              alt="Logo sombre"
              className="hidden dark:block h-25 w-auto object-contain"
            />
          </Link>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/dashboardCoach/profil"
            className="flex items-center gap-3 hover:opacity-80 transition"
          >
            {photo ? (
              <img
                src={photo}
                alt="Photo de profil"
                className="w-9 h-9 rounded-full object-cover border-2 border-orange-basket"
              />
            ) : (
              <div className="w-9 h-9 rounded-full bg-orange-basket/20 flex items-center justify-center text-lg">
                🧑‍🏫
              </div>
            )}
            <span className="hidden sm:block text-sm font-medium text-text-primary-light dark:text-text-primary-dark">
              {prenom}
            </span>
          </Link>

          <CoachNotifBell />
          <ThemeToggle />
        </div>
      </header>

      <div className="flex flex-1 relative overflow-hidden">
        {/* Overlay mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Bare Latérale */}
        <aside
          className={`
            fixed lg:static top-16 left-0 h-[calc(100vh-4rem)] lg:h-auto
            flex flex-col w-56 p-6 bg-card-light dark:bg-card-dark
            border-r border-border-light dark:border-gray-700 shadow-md
            z-30 transition-transform duration-300
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          `}
        >
          <nav className="flex flex-col gap-1 flex-1">
            {menuItems.map(({ label, icone, to }) => {
              const isActive =
                to === "/dashboardCoach"
                  ? pathname === to
                  : pathname.startsWith(to);

              return (
                <Link
                  key={label}
                  to={to}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-blue-600 text-white dark:bg-orange-500 dark:text-black"
                      : "text-text-secondary-light dark:text-text-secondary-dark hover:bg-bg-light dark:hover:bg-bg-dark hover:text-text-primary-light dark:hover:text-text-primary-dark"
                  }`}
                >
                  <span>{icone}</span>
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Paramètres */}
          <div className="pt-3 border-t border-border-light dark:border-border-dark">
            <Link
              to="/dashboardCoach/parametres"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-text-secondary-light dark:text-text-secondary-dark hover:bg-bg-light dark:hover:bg-bg-dark transition-all"
            >
              <span>⚙️</span>
              <span>Paramètres</span>
            </Link>
          </div>
        </aside>

        {/* Contenu dynamique */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
