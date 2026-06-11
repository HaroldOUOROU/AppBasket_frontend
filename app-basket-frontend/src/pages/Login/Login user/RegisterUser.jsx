import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../../services/api";

export default function RegisterUser() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword]           = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading]                     = useState(false);
  const [erreur, setErreur]                       = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  function set(field) {
    return (e) => setFormData((f) => ({ ...f, [field]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErreur(null);
    if (!formData.email || !formData.password) {
      setErreur("Veuillez remplir tous les champs.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErreur("Les mots de passe ne correspondent pas.");
      return;
    }
    if (formData.password.length < 8) {
      setErreur("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.register({
        email: formData.email,
        password: formData.password,
        confirm_password: formData.confirmPassword,
      });
      // Connexion automatique après inscription
      localStorage.setItem("access_token", res.tokens.access);
      localStorage.setItem("refresh_token", res.tokens.refresh);
      localStorage.setItem("user", JSON.stringify(res.user));
      navigate("/accueil");
    } catch (e) {
      const data = e.data || {};
      const msg = data.email?.[0] || data.password?.[0] || data.detail || e.message || "Erreur lors de l'inscription.";
      setErreur(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url('/images/Modern court.jpg')" }}>
      <div className="absolute inset-0 bg-black/70" />

      <div className="relative z-10 w-full max-w-6xl px-4 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">

        {/* Côté gauche — présentation */}
        <div className="flex flex-col hidden lg:flex">
          <img src="/images/logo/logo-basketscoop-fond-sombre.png" alt="BasketScoop"
            className="h-[160px] w-auto object-contain mb-6" />
          <h1 className="text-4xl font-black text-white leading-tight">
            Restez informé sur l'actualité du{" "}
            <span className="text-orange-basket italic">Basketball Béninois</span>
          </h1>
          <p className="mt-4 text-base text-gray-300 leading-relaxed max-w-xl">
            Suivez vos clubs favoris, découvrez leurs publications et restez connecté à la communauté basket.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
            {[
              "Suivre vos clubs favoris",
              "Recevoir les dernières publications",
              "Découvrir les événements des clubs",
              "Rester connecté à la communauté",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3 text-sm text-white">
                <div className="w-2 h-2 rounded-full bg-orange-basket shrink-0" />
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Formulaire */}
        <div className="w-full max-w-md mx-auto">
          <div className="bg-gray-900/95 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-white/10">

            <div className="text-center mb-6">
              <h2 className="text-2xl font-black text-white mb-1">Rejoignez BasketScoop</h2>
              <p className="text-xs text-gray-400">Créez votre compte gratuit</p>
            </div>

            {erreur && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-sm">
                {erreur}
              </div>
            )}

            <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
              {/* Email */}
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block uppercase tracking-widest">Email *</label>
                <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 border border-white/10 focus-within:border-orange-basket transition-colors">
                  <span className="text-gray-400 text-sm shrink-0">📩</span>
                  <input type="email" placeholder="jean@exemple.com" value={formData.email}
                    onChange={set("email")}
                    className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none" />
                </div>
              </div>

              {/* Mot de passe */}
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block uppercase tracking-widest">Mot de passe *</label>
                <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 border border-white/10 focus-within:border-orange-basket transition-colors">
                  <span className="text-gray-400 text-sm shrink-0">🔒</span>
                  <input type={showPassword ? "text" : "password"} placeholder="Minimum 8 caractères"
                    value={formData.password} onChange={set("password")}
                    autoComplete="new-password"
                    className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-white text-sm transition-colors">
                    {showPassword ? "🙈" : "👁"}
                  </button>
                </div>
              </div>

              {/* Confirmer */}
              <div>
                <label className="text-xs text-gray-400 mb-1.5 block uppercase tracking-widest">Confirmer *</label>
                <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5 border border-white/10 focus-within:border-orange-basket transition-colors">
                  <span className="text-gray-400 text-sm shrink-0">🔒</span>
                  <input type={showConfirmPassword ? "text" : "password"} placeholder="••••••••"
                    value={formData.confirmPassword} onChange={set("confirmPassword")}
                    className="flex-1 bg-transparent text-sm text-white placeholder-gray-500 outline-none" />
                  <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="text-gray-400 hover:text-white text-sm transition-colors">
                    {showConfirmPassword ? "🙈" : "👁"}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl bg-orange-basket text-white text-sm font-bold hover:opacity-90 disabled:opacity-60 transition-all mt-2">
                {loading ? "Création en cours..." : "Créer mon compte →"}
              </button>

              <p className="text-center text-xs text-gray-400">
                Déjà inscrit ?{" "}
                <Link to="/loginVisiteur" className="text-orange-basket hover:underline font-semibold">
                  Se connecter
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
