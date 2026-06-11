import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { authApi } from "../../services/api";

export default function LoginAdmin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await authApi.login({
        email: formData.email.trim(),
        password: formData.password,
      });

      // Vérifie que c’est bien un admin
      if (res.user.role !== "ADMIN") {
        setError("Ce compte n’a pas les droits administrateur.");
        return;
      }

      // Sauvegarde des tokens et infos utilisateur
      localStorage.setItem("access_token", res.tokens.access);
      localStorage.setItem("refresh_token", res.tokens.refresh);
      localStorage.setItem("user", JSON.stringify(res.user));

      navigate("/dashboardAdmin");
    } catch (err) {
      const msg =
        err.data?.non_field_errors?.[0] ||
        err.data?.detail ||
        "Email ou mot de passe incorrect.";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between ">
          <div className="flex items-center gap-4">
            {/* Logo clair */}
            <img
              src="/images/logo/logo-basketscoop.png"
              alt="Logo clair"
              className="block dark:hidden h-[150px] w-auto object-contain"
            />
          </div>
          <div className="text-sm font-semibold text-orange-basket dark:text-orange-basket">
            ADMIN
          </div>
        </div>

        <div className="bg-white dark:bg-[#334155] rounded-2xl border border-gray-200 dark:border-gray-700 shadow-xl p-8">
          <div className="mb-6">
            <h2 className="text-3xl font-black text-gray-900 dark:text-white">
              Connexion Admin
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Gérez les comptes, la modération et la plateforme.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 text-red-700 dark:text-red-300 text-sm">
              {error}
            </div>
          )}

          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            <div>
              <label className="text-xs uppercase tracking-widest text-gray-600 dark:text-gray-300 mb-2 block">
                Email
              </label>
              <input
                type="email"
                required
                className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-[#475569] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-orange-basket transition-colors"
                placeholder="admin@basketscoop.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
            </div>

            <div>
              <label className="text-xs uppercase tracking-widest text-gray-600 dark:text-gray-300 mb-2 block">
                Mot de passe
              </label>

              <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-xl px-4 bg-white dark:bg-[#475569]">
                <input
                  type={showPassword ? "text" : "password"}
                  required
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
            </div>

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

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-orange-basket text-white font-bold shadow-md hover:shadow-lg hover:opacity-90 transition-all disabled:opacity-50"
            >
              {loading ? "Connexion en cours..." : "Se connecter →"}
            </button>
          </form>

          {/* <div className="mt-6 text-xs text-gray-500 dark:text-gray-400">
            Démo : <b>admin@basketscoop.com</b> / <b>admin</b>
          </div> */}
        </div>
      </div>
    </div>
  );
}
