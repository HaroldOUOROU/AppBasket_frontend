import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../../services/api";

export default function LoginCoach() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    licence_number: "",
    email: "",
    password: "",
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [erreur, setErreur] = useState(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setErreur(null);
    setLoading(true);

    try {
      const res = await authApi.login({
        email: formData.email,
        password: formData.password,
        licence_number: formData.licence_number || undefined,
      });

      // Sauvegarde des tokens JWT dans le navigateur
      localStorage.setItem("access_token", res.tokens.access);
      localStorage.setItem("refresh_token", res.tokens.refresh);

      // Sauvegarde des infos du coach (user + profil coach avec club)
      localStorage.setItem("user", JSON.stringify(res.user));
      if (res.coach) {
        localStorage.setItem("coach", JSON.stringify(res.coach));
      }

      // Redirection vers le dashboard du coach
      navigate("/dashboardCoach");
    } catch (err) {
      const msg =
        err.data?.non_field_errors?.[0] ||
        err.data?.detail ||
        "Identifiants incorrects. Vérifie ton email et mot de passe.";

      // Cas spécial : compte en attente de validation
      if (msg.toLowerCase().includes("attente de validation")) {
        setErreur("__PENDING__");
      } else {
        setErreur(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">
      {/* Colonne gauche */}
      <div
        className="relative hidden lg:flex flex-col justify-between p-10 bg-cover bg-center"
        style={{
          backgroundImage: "url('/images/Modern court.jpg')",
        }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-blue-text/80" />

        {/* Contenu */}
        <div className="relative z-10 flex flex-col h-full justify-between">
          {/* Logo */}
          <div>
            {/* Logo clair */}
            <img
              src="/images/logo/logo-basketscoop.png"
              alt="Logo clair"
              className="block dark:hidden h-[200px] w-auto object-contain"
            />

            {/* Logo sombre */}
            <img
              src="/images/logo/logo-basketscoop-fond-sombre.png"
              alt="Logo sombre"
              className="hidden dark:block h-[200px] w-auto object-contain"
            />
          </div>

          {/* Texte principal */}
          <div className="max-w-lg">
            <h1 className="text-5xl font-black text-white leading-tight">
              Gérez votre club de basketball en toute simplicité
            </h1>

            <p className="mt-6 text-gray-200 text-base leading-relaxed">
              Connectez-vous à votre espace coach pour publier des actualités,
              gérer vos effectifs et suivre les activités de votre club.
            </p>

            {/* Points */}
            <div className="flex flex-col gap-4 mt-8">
              {[
                "Publier des actualités",
                "Gérer vos joueurs",
                "Mettre en avant votre club",
                "Suivre votre communauté",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 text-white text-sm"
                >
                  <div className="w-2.5 h-2.5 rounded-full bg-orange-basket" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Colonne droite - Formulaire */}
      <div className="flex items-center justify-center p-6 bg-white dark:bg-[#1E293B]">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-[#334155] rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl p-8">
            <div className="mb-8">
              <h2 className="text-3xl font-black text-gray-900 dark:text-white">
                Connexion Coach
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                Accédez à votre espace de gestion.
              </p>
            </div>

            {/* Compte en attente de validation */}
            {erreur === "__PENDING__" && (
              <div className="mb-4 px-4 py-4 rounded-xl bg-orange-50 dark:bg-orange-900/20 border border-orange-300 dark:border-orange-700">
                <p className="text-sm font-bold text-orange-700 dark:text-orange-400">
                  ⏳ Compte en attente de validation
                </p>
                <p className="text-sm text-orange-600 dark:text-orange-300 mt-1">
                  Votre demande a bien été reçue par l'administrateur.
                  Dès validation, vous serez redirigé automatiquement
                  vers le dashboard de votre club.
                </p>
                <p className="text-xs text-orange-500 mt-2">
                  Vous recevrez un email de confirmation à l'adresse indiquée.
                </p>
              </div>
            )}

            {/* Autres erreurs */}
            {erreur && erreur !== "__PENDING__" && (
              <div className="mb-4 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
                {erreur}
              </div>
            )}

            <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
              {/* Licence */}
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-600 dark:text-gray-300 mb-2 block">
                  Numéro de licence
                </label>
                <input
                  type="text"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#475569] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-basket transition-colors"
                  placeholder="XXXX/AA/FBBB"
                  value={formData.licence_number}
                  onChange={(e) =>
                    setFormData({ ...formData, licence_number: e.target.value })
                  }
                />
              </div>

              {/* Email */}
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-600 dark:text-gray-300 mb-2 block">
                  Email
                </label>
                <input
                  type="email"
                  className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#475569] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-basket transition-colors"
                  placeholder="exemple@email.com"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                />
              </div>

              {/* Mot de passe */}
              <div>
                <label className="text-xs uppercase tracking-widest text-gray-600 dark:text-gray-300 mb-2 block">
                  Mot de passe
                </label>
                <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-xl px-4 bg-white dark:bg-[#475569]">
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="flex-1 py-3 bg-transparent text-gray-900 dark:text-gray-100 outline-none"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        password: e.target.value,
                      })
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-gray-200"
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>
                </div>

                <div className="flex items-center justify-between mt-2">
                  <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                    <input
                      type="checkbox"
                      checked={formData.rememberMe}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          rememberMe: e.target.checked,
                        })
                      }
                    />
                    Se souvenir de moi
                  </label>

                  <Link
                    to="/forgot-password"
                    state={{ type: "coach" }}
                    className="text-sm text-orange-basket hover:underline"
                  >
                    Mot de passe oublié ?
                  </Link>
                </div>
              </div>

              {/* Bouton */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-orange-basket text-white font-bold shadow-md hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-50"
              >
                {loading ? "Connexion en cours..." : "Se connecter →"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
