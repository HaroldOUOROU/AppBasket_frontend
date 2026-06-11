import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../../services/api";

export default function LoginVisiteur() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState(null);

  function set(field) {
    return (e) => setFormData((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setErreur("Veuillez remplir tous les champs.");
      return;
    }
    setLoading(true);
    setErreur(null);
    try {
      const res = await authApi.login({ email: formData.email, password: formData.password });
      localStorage.setItem("access_token", res.tokens.access);
      localStorage.setItem("refresh_token", res.tokens.refresh);
      localStorage.setItem("user", JSON.stringify(res.user));

      // Redirection selon le rôle
      if (res.user.role === "COACH") {
        navigate("/dashboardCoach");
      } else if (res.user.role === "ADMIN") {
        navigate("/dashboardAdmin");
      } else {
        navigate("/accueil");
      }
    } catch (e) {
      setErreur(e.data?.detail || e.message || "Email ou mot de passe incorrect.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/images/Modern court.jpg')" }}>
      <div className="absolute inset-0 bg-black/70" />

      <div className="relative z-10 w-full max-w-md mx-4">
        <div className="bg-gray-900/95 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-white/10">

          {/* Logo */}
          <div className="flex justify-center mb-6">
            <img src="/images/logo/logo-basketscoop-fond-sombre.png" alt="BasketScoop" className="h-16 w-auto object-contain" />
          </div>

          <div className="text-center mb-6">
            <h2 className="text-3xl font-black text-white mb-2">Bon retour !</h2>
            <p className="text-xs text-gray-400">Accédez à votre espace basketball personnalisé</p>
          </div>

          {/* Erreur */}
          {erreur && (
            <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
              {erreur}
            </div>
          )}

          <form className="flex flex-col gap-4 autofill-dark" onSubmit={handleSubmit}>
            {/* Email */}
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block uppercase tracking-widest">Email</label>
              <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 border border-white/10 focus-within:border-orange-basket transition-colors">
                <span className="text-gray-400 text-sm shrink-0">📩</span>
                <input type="email" placeholder="jean@exemple.com" value={formData.email}
                  onChange={set("email")}
                  className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none" />
              </div>
            </div>

            {/* Mot de passe */}
            <div>
              <label className="text-xs text-gray-400 mb-1.5 block uppercase tracking-widest">Mot de passe</label>
              <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 border border-white/10 focus-within:border-orange-basket transition-colors">
                <span className="text-gray-400 text-sm shrink-0">🔒</span>
                <input type={showPassword ? "text" : "password"} placeholder="••••••••"
                  value={formData.password} onChange={set("password")}
                  autoComplete="current-password"
                  className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none" />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-white transition-colors text-sm">
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            {/* Mot de passe oublié */}
            <div className="flex justify-end">
              <Link to="/forgot-Password" state={{ type: "visiteur" }}
                className="text-xs text-orange-basket hover:underline">
                Mot de passe oublié ?
              </Link>
            </div>

            {/* Bouton */}
            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-xl bg-orange-basket text-white text-sm font-bold hover:opacity-90 disabled:opacity-60 transition-all">
              {loading ? "Connexion en cours..." : "Se connecter →"}
            </button>

            {/* Inscription */}
            <p className="text-center text-xs text-gray-400 mt-2">
              Pas encore de compte ?{" "}
              <Link to="/registerUser" className="text-orange-basket hover:underline font-semibold">
                Créer un compte
              </Link>
            </p>

            <p className="text-center text-xs text-gray-400">
              Vous êtes coach ?{" "}
              <Link to="/loginCoach" className="text-orange-basket hover:underline font-semibold">
                Connexion coach
              </Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
