import { useState, useRef, useEffect, useCallback } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import ThemeToggle from "../theme/ThemeToggle";
import { notificationsApi } from "../services/api";

/* ── Son de notification (Web Audio API) ────────────────────────── */
function playNotifSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    // Deux bips courts
    [0, 0.18].forEach(offset => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.15, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.12);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.12);
    });
  } catch (_) {}
}

/* ── Cloche de notification ─────────────────────────────────────── */
function NotifBell({ userId }) {
  const [count, setCount]       = useState(0);
  const [notifs, setNotifs]     = useState([]);
  const [open, setOpen]         = useState(false);
  const [loading, setLoading]   = useState(false);
  const prevCount = useRef(0);
  const bellRef = useRef(null);

  // Fermer si clic en dehors
  useEffect(() => {
    function handler(e) {
      if (bellRef.current && !bellRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Polling du nombre non lu toutes les 30s
  const fetchCount = useCallback(async () => {
    try {
      const data = await notificationsApi.unreadCount();
      const newCount = data.unread_count ?? 0;
      // Jouer un son si nouvelles notifs arrivent
      if (newCount > prevCount.current && prevCount.current >= 0) {
        playNotifSound();
      }
      prevCount.current = newCount;
      setCount(newCount);
    } catch (_) {}
  }, []);

  useEffect(() => {
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, [fetchCount]);

  // Charger les notifs + marquer comme lues à l'ouverture
  async function toggleOpen() {
    if (open) { setOpen(false); return; }
    setOpen(true);
    setLoading(true);
    try {
      const data = await notificationsApi.list();
      setNotifs(data.results ?? data);
      if (count > 0) {
        await notificationsApi.markAllRead();
        setCount(0);
      }
    } catch (_) {}
    finally { setLoading(false); }
  }

  function timeAgo(dateStr) {
    if (!dateStr) return "";
    const diff = Date.now() - new Date(dateStr).getTime();
    const m = Math.floor(diff / 60000);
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
            <p className="text-sm font-black text-text-primary-light dark:text-text-primary-dark">
              🔔 Notifications
            </p>
            {notifs.some(n => !n.is_read) && (
              <button onClick={() => notificationsApi.markAllRead().then(() => setCount(0))}
                className="text-[10px] text-orange-basket hover:underline">
                Tout lire
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="p-6 text-center">
                <span className="inline-block w-5 h-5 border-2 border-orange-basket border-t-transparent rounded-full animate-spin" />
              </div>
            ) : notifs.length === 0 ? (
              <div className="p-6 text-center text-sm text-text-secondary-light dark:text-text-secondary-dark">
                Aucune notification
              </div>
            ) : (
              notifs.map(n => (
                <Link key={n.id} to={n.lien || "/actualites"}
                  onClick={() => setOpen(false)}
                  className={`flex items-start gap-3 px-4 py-3 hover:bg-bg-light dark:hover:bg-gray-800 transition-colors border-b border-border-light dark:border-border-dark last:border-0 ${!n.lu ? "bg-orange-basket/5" : ""}`}>
                  {/* Icône type */}
                  <div className="w-9 h-9 rounded-full bg-orange-basket/15 text-orange-basket flex items-center justify-center text-lg shrink-0 mt-0.5">
                    🔔
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-text-primary-light dark:text-text-primary-dark leading-snug line-clamp-2">
                      {n.message}
                    </p>
                    <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark mt-1">
                      {timeAgo(n.created_at)}
                    </p>
                  </div>
                  {!n.lu && (
                    <span className="w-2 h-2 rounded-full bg-orange-basket shrink-0 mt-1.5" />
                  )}
                </Link>
              ))
            )}
          </div>

          <div className="px-4 py-3 border-t border-border-light dark:border-border-dark">
            <Link to="/actualites" onClick={() => setOpen(false)}
              className="block text-center text-xs text-orange-basket hover:underline font-semibold">
              Voir le fil d'actualité →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

/* ── NavBar principale ──────────────────────────────────────────── */
export default function NavBar() {
  const token    = localStorage.getItem("access_token");
  const user     = token ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const isVisitor = !!token && user?.role !== "COACH" && user?.role !== "ADMIN";
  const navigate = useNavigate();
  const [dropOpen, setDropOpen] = useState(false);
  const dropRef = useRef(null);

  // Fermer le dropdown si clic en dehors
  useEffect(() => {
    function onClickOutside(e) {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function handleDeconnexion() {
    localStorage.clear();
    setDropOpen(false);
    navigate("/accueil");
  }

  // Initiales de l'utilisateur pour l'avatar
  const initiales = user
    ? (user.first_name?.charAt(0) || user.email?.charAt(0) || "U").toUpperCase()
    : "U";

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 shadow-sm border-b border-border-light dark:border-border-dark">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 h-20">

        {/* Logo */}
        <Link to="/" className="shrink-0">
          <img src="/images/logo/logo-basketscoop.png" alt="BasketScoop"
            className="block dark:hidden w-64 h-auto object-contain" />
          <img src="/images/logo/logo-basketscoop-fond-sombre.png" alt="BasketScoop"
            className="hidden dark:block w-64 h-auto object-contain" />
        </Link>

        {/* Navigation centrale — visiteur uniquement */}
        {(!user || (user.role !== "COACH" && user.role !== "ADMIN")) && (
          <nav className="hidden sm:flex items-center gap-1">
            {[
              { to: "/accueil",    label: "Accueil" },
              { to: "/clubs",      label: "Clubs" },
              { to: "/actualites", label: "Actualités" },
            ].map(({ to, label }) => (
              <NavLink key={to} to={to}
                className={({ isActive }) =>
                  `relative px-3 py-2 text-sm font-medium transition-colors
                   after:absolute after:bottom-0 after:left-3 after:right-3 after:h-0.5
                   after:rounded-full after:transition-all after:bg-orange-basket
                   ${isActive
                     ? "text-orange-basket after:w-[calc(100%-24px)]"
                     : "text-text-secondary-light dark:text-gray-400 hover:text-orange-basket after:w-0 hover:after:w-[calc(100%-24px)]"
                   }`
                }>
                {label}
              </NavLink>
            ))}
          </nav>
        )}

        {/* Actions droite */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {!user ? (
            <Link to="/loginVisiteur"
              className="px-4 py-2 rounded-xl bg-orange-basket text-white text-sm font-semibold hover:opacity-90 transition-opacity">
              Se connecter
            </Link>

          ) : user.role === "COACH" ? (
            <Link to="/dashboardCoach"
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-orange-basket text-orange-basket text-sm font-medium hover:bg-orange-basket hover:text-white transition-all">
              🧑‍🏫 <span className="hidden sm:inline">Mon tableau de bord</span>
            </Link>

          ) : user.role === "ADMIN" ? (
            <Link to="/dashboardAdmin"
              className="flex items-center gap-2 px-3 py-2 rounded-xl border border-blue-text text-blue-text text-sm font-medium hover:bg-blue-text hover:text-white transition-all">
              ⚙️ <span className="hidden sm:inline">Admin</span>
            </Link>

          ) : (
            /* ── Visiteur connecté : cloche + avatar + dropdown ── */
            <div className="flex items-center gap-1">
              {/* 🔔 Cloche */}
              <NotifBell userId={user.id} />

              {/* Avatar + dropdown */}
              <div className="relative" ref={dropRef}>
                <button onClick={() => setDropOpen(o => !o)}
                  className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-bg-light dark:hover:bg-gray-800 transition-colors">
                  {user.profile_photo ? (
                    <img src={user.profile_photo} alt="avatar"
                      className="w-8 h-8 rounded-full object-cover ring-2 ring-orange-basket/40" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-orange-basket flex items-center justify-center text-white text-sm font-black">
                      {initiales}
                    </div>
                  )}
                  <span className="hidden sm:block text-sm font-medium text-text-primary-light dark:text-text-primary-dark max-w-[120px] truncate">
                    {user.first_name || user.email?.split("@")[0] || "Mon compte"}
                  </span>
                  <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark">▾</span>
                </button>

                {/* Dropdown */}
                {dropOpen && (
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-gray-900 border border-border-light dark:border-border-dark shadow-xl overflow-hidden z-50">
                    <div className="px-4 py-3 border-b border-border-light dark:border-border-dark">
                      <p className="text-xs font-bold text-text-primary-light dark:text-text-primary-dark truncate">
                        {user.first_name || "Visiteur"}
                      </p>
                      <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark truncate">
                        {user.email}
                      </p>
                    </div>
                    <Link to="/mon-compte" onClick={() => setDropOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 text-sm text-text-primary-light dark:text-text-primary-dark hover:bg-bg-light dark:hover:bg-gray-800 transition-colors">
                      👤 Mon compte
                    </Link>
                    <button onClick={handleDeconnexion}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors">
                      🚪 Déconnexion
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Nav mobile — visiteur */}
      {(!user || (user.role !== "COACH" && user.role !== "ADMIN")) && (
        <nav className="sm:hidden flex items-center justify-around border-t border-border-light dark:border-border-dark bg-white dark:bg-gray-900 px-4 py-2">
          {[
            { to: "/accueil",    label: "Accueil",     icon: "🏠" },
            { to: "/clubs",      label: "Clubs",       icon: "🏟️" },
            { to: "/actualites", label: "Actualités",  icon: "📰" },
          ].map(({ to, label, icon }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-xs font-medium transition-colors
                 ${isActive ? "text-orange-basket" : "text-text-secondary-light dark:text-gray-400"}`
              }>
              <span className="text-base">{icon}</span>
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
