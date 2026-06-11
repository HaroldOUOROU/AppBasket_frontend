import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import NavBar from "../../components/NavBar";
import Footer from "../../components/Footer";
import { clubsApi, authApi } from "../../services/api";

/* ─── Redirection si non connecté ──────────────────────────────── */
function useRequireAuth() {
  const navigate = useNavigate();
  const token = localStorage.getItem("access_token");
  const user  = token ? JSON.parse(localStorage.getItem("user") || "null") : null;
  useEffect(() => {
    if (!token) navigate("/loginVisiteur");
  }, []);
  return user;
}

/* ─── Avatar initiales ──────────────────────────────────────────── */
function Avatar({ user, size = "lg" }) {
  const cls = size === "lg" ? "w-20 h-20 text-2xl" : "w-9 h-9 text-sm";
  const initiale = (user?.first_name?.charAt(0) || user?.email?.charAt(0) || "V").toUpperCase();
  if (user?.profile_photo) {
    return <img src={user.profile_photo} alt="avatar" className={`${cls} rounded-full object-cover ring-4 ring-orange-basket/30`} />;
  }
  return (
    <div className={`${cls} rounded-full bg-orange-basket flex items-center justify-center text-white font-black shrink-0`}>
      {initiale}
    </div>
  );
}

/* ─── Page principale ───────────────────────────────────────────── */
export default function MonCompte() {
  const navigate  = useNavigate();
  const user      = useRequireAuth();
  const [abonnements, setAbonnements] = useState([]);
  const [loadingAbo, setLoadingAbo]   = useState(true);

  // Changement mot de passe
  const [newPwd, setNewPwd]   = useState("");
  const [confPwd, setConfPwd] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdMsg, setPwdMsg]   = useState(null);

  // Désabonnement
  const [unsubLoading, setUnsubLoading] = useState(null); // id en cours

  useEffect(() => {
    clubsApi.mySubscriptions()
      .then(data => {
        const subs = data.results ?? data;
        // Extraire les objets club depuis les abonnements
        setAbonnements(subs.map(s => s.club).filter(Boolean));
      })
      .catch(() => setAbonnements([]))
      .finally(() => setLoadingAbo(false));
  }, []);

  async function seDesabonner(clubId) {
    setUnsubLoading(clubId);
    try {
      await clubsApi.unsubscribe(clubId);
      setAbonnements(prev => prev.filter(c => c.id !== clubId));
    } catch (_) {
      // Resynchroniser la liste depuis l'API en cas d'erreur
      clubsApi.mySubscriptions()
        .then(data => setAbonnements(data.results ?? data))
        .catch(() => {});
    } finally {
      setUnsubLoading(null);
    }
  }

  async function changerMotDePasse(e) {
    e.preventDefault();
    setPwdMsg(null);
    if (newPwd !== confPwd) {
      setPwdMsg({ type: "err", text: "Les mots de passe ne correspondent pas." });
      return;
    }
    if (newPwd.length < 8) {
      setPwdMsg({ type: "err", text: "Minimum 8 caractères requis." });
      return;
    }
    setPwdLoading(true);
    try {
      await authApi.changePassword({ new_password: newPwd, confirm_new_password: confPwd });
      setPwdMsg({ type: "ok", text: "Mot de passe modifié avec succès." });
      setNewPwd(""); setConfPwd("");
    } catch (e) {
      const data = e.data || {};
      setPwdMsg({ type: "err", text: data.new_password?.[0] || data.detail || e.message || "Erreur. Réessayez." });
    } finally {
      setPwdLoading(false);
    }
  }

  function seDeconnecter() {
    localStorage.clear();
    navigate("/accueil");
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark flex flex-col">
      <NavBar />

      <main className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 flex flex-col gap-6">

        {/* ── Carte profil ── */}
        <div className="bg-card-light dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            <Avatar user={user} size="lg" />
            <div className="flex-1 text-center sm:text-left">
              <h1 className="text-xl font-black text-text-primary-light dark:text-text-primary-dark">
                {user.first_name && user.last_name
                  ? `${user.first_name} ${user.last_name}`
                  : user.first_name || "Mon compte"}
              </h1>
              <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                {user.email}
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-2 mt-3">
                <span className="text-xs px-3 py-1 rounded-full bg-orange-basket/15 text-orange-basket font-semibold">
                  Visiteur
                </span>
                <span className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                  · {abonnements.length} club{abonnements.length !== 1 ? "s" : ""} suivi{abonnements.length !== 1 ? "s" : ""}
                </span>
              </div>
            </div>
            <button onClick={seDeconnecter}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 dark:border-red-500/30 text-red-500 text-sm font-semibold hover:bg-red-50 dark:hover:bg-red-500/10 transition-all shrink-0">
              🚪 Déconnexion
            </button>
          </div>
        </div>

        {/* ── Clubs suivis ── */}
        <div className="bg-card-light dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border-light dark:border-border-dark">
            <div>
              <h2 className="font-black text-text-primary-light dark:text-text-primary-dark">
                Clubs suivis
              </h2>
              <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
                Les clubs dont vous recevez les publications
              </p>
            </div>
            <Link to="/clubs"
              className="text-xs font-semibold text-orange-basket hover:underline shrink-0">
              + Suivre un club
            </Link>
          </div>

          {loadingAbo ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-14 rounded-xl bg-gray-200 dark:bg-gray-800 animate-pulse" />
              ))}
            </div>
          ) : abonnements.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <p className="text-3xl mb-3">🏀</p>
              <p className="font-semibold text-text-primary-light dark:text-text-primary-dark mb-1">
                Aucun club suivi
              </p>
              <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mb-4">
                Explorez l'annuaire et suivez vos clubs favoris.
              </p>
              <Link to="/clubs"
                className="inline-block px-5 py-2 rounded-xl bg-orange-basket text-white text-sm font-bold hover:opacity-90 transition-all">
                Explorer les clubs
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border-light dark:divide-border-dark">
              {abonnements.map(club => (
                <li key={club.id} className="flex items-center gap-4 px-6 py-4">
                  {/* Logo du club */}
                  {club.logo
                    ? <img src={club.logo} alt={club.nom} className="w-10 h-10 rounded-full object-cover shrink-0" />
                    : <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-sm shrink-0"
                        style={{ backgroundColor: club.primary_color || "#EA580C" }}>
                        {club.nom?.charAt(0)}
                      </div>
                  }

                  {/* Infos */}
                  <div className="flex-1 min-w-0">
                    <Link to={`/clubs/${club.id}`}
                      className="text-sm font-semibold text-text-primary-light dark:text-text-primary-dark hover:text-orange-basket transition-colors truncate block">
                      {club.nom}
                    </Link>
                    <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                      {club.ville}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Link to={`/clubs/${club.id}`}
                      className="text-xs px-3 py-1.5 rounded-xl border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket transition-all">
                      Voir
                    </Link>
                    <button
                      onClick={() => seDesabonner(club.id)}
                      disabled={unsubLoading === club.id}
                      className="text-xs px-3 py-1.5 rounded-xl border border-red-200 dark:border-red-500/30 text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all disabled:opacity-50">
                      {unsubLoading === club.id ? "..." : "Se désabonner"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ── Changer mot de passe ── */}
        <div className="bg-card-light dark:bg-card-dark rounded-2xl border border-border-light dark:border-border-dark overflow-hidden">
          <div className="px-6 py-4 border-b border-border-light dark:border-border-dark">
            <h2 className="font-black text-text-primary-light dark:text-text-primary-dark">
              Sécurité
            </h2>
            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-0.5">
              Modifier votre mot de passe
            </p>
          </div>

          <form onSubmit={changerMotDePasse} className="p-6 flex flex-col gap-4">
            {pwdMsg && (
              <div className={`px-4 py-3 rounded-xl text-sm border ${
                pwdMsg.type === "ok"
                  ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400"
                  : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400"
              }`}>
                {pwdMsg.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                  Nouveau mot de passe
                </label>
                <div className="relative">
                  <input type={showPwd ? "text" : "password"} value={newPwd}
                    onChange={e => setNewPwd(e.target.value)}
                    placeholder="Minimum 8 caractères" required
                    className="w-full px-3 py-2.5 pr-16 rounded-xl border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket transition-colors" />
                  <button type="button" onClick={() => setShowPwd(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-text-secondary-light dark:text-text-secondary-dark hover:text-orange-basket transition-colors">
                    {showPwd ? "Masquer" : "Voir"}
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                  Confirmer le nouveau mot de passe
                </label>
                <input type={showPwd ? "text" : "password"} value={confPwd}
                  onChange={e => setConfPwd(e.target.value)}
                  placeholder="••••••••" required
                  className="w-full px-3 py-2.5 rounded-xl border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket transition-colors" />
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={pwdLoading}
                className="px-5 py-2.5 rounded-xl bg-orange-basket text-white text-sm font-bold hover:opacity-90 disabled:opacity-60 transition-all">
                {pwdLoading ? "Enregistrement..." : "Modifier le mot de passe"}
              </button>
            </div>
          </form>
        </div>

      </main>
      <Footer />
    </div>
  );
}
