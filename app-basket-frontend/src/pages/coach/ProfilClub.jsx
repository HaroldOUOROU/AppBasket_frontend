import { useState, useEffect } from "react";
import { clubsApi, authApi } from "../../services/api";

const VILLES = ["Cotonou", "Parakou", "Porto-Novo", "Abomey-Calavi", "Bohicon", "Natitingou", "Lokossa"];
const STATUTS = ["Compétitif", "Académie"];

export default function ProfilClubDashboard() {
  const [form, setForm] = useState({
    nom: "",
    founded_year: "",
    ville: "Cotonou",
    statut: "Compétitif",
    mission: "",
    vision: "",
    arena_name: "",
    arena_location: "",
    training_schedule: "",
    coach_whatsapp: "",
    coach_email: "",
    coach_instagram: "",
    coach_facebook: "",
    // primary_color: "#22C55E",
    // secondary_color: "#ff0000",
  });

  const [logo, setLogo] = useState(null);
  const [banner, setBanner] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [clubId, setClubId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [erreurChargement, setErreurChargement] = useState(null);

  useEffect(() => {
    async function loadClub() {
      try {
        // Toujours récupérer les données fraîches depuis l'API
        const me = await authApi.me();
        const id = me.coach?.club;

        // Mettre à jour le localStorage avec les données fraîches
        if (me.coach) {
          localStorage.setItem("coach", JSON.stringify(me.coach));
        }

        if (!id) {
          setLoading(false);
          return;
        }

        setClubId(id);

        const club = await clubsApi.detail(id);
        setForm({
          nom: club.nom || "",
          founded_year: club.founded_year || "",
          ville: club.ville || "Cotonou",
          statut: club.statut || "Compétitif",
          mission: club.mission || "",
          vision: club.vision || "",
          arena_name: club.arena_name || "",
          arena_location: club.arena_location || "",
          training_schedule: club.training_schedule || "",
          coach_whatsapp: club.coach_whatsapp || "",
          coach_email: club.coach_email || "",
          coach_instagram: club.coach_instagram || "",
          coach_facebook: club.coach_facebook || "",
          // primary_color: club.primary_color || "#22C55E",
          // secondary_color: club.secondary_color || "#ff0000",
        });
        if (club.logo) setLogoPreview(club.logo);
        if (club.banner) setBannerPreview(club.banner);
      } catch (e) {
        console.error("Erreur chargement club:", e);
        setErreurChargement(e.message || "Erreur de chargement");
      } finally {
        setLoading(false);
      }
    }

    loadClub();
  }, []);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handleLogo(e) {
    const file = e.target.files[0];
    if (!file) return;
    setLogo(file);
    setLogoPreview(URL.createObjectURL(file));
  }

  function handleBanner(e) {
    const file = e.target.files[0];
    if (!file) return;
    setBanner(file);
    setBannerPreview(URL.createObjectURL(file));
  }

  async function handleSave() {
    if (!clubId) return;
    setSaving(true);
    setMessage(null);

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== "") formData.append(k, v);
      });
      if (logo) formData.append("logo", logo);
      if (banner) formData.append("banner", banner);

      await clubsApi.update(clubId, formData);

      setMessage({ type: "success", texte: "Profil du club mis à jour ! Les modifications sont visibles dans l'annuaire." });
      setLogo(null);
      setBanner(null);
    } catch (err) {
      const msg = err.data
        ? Object.values(err.data).flat()[0]
        : "Erreur lors de la mise à jour.";
      setMessage({ type: "error", texte: msg });
    } finally {
      setSaving(false);
    }
  }

  function handleAbandonner() {
    setLogo(null);
    setBanner(null);
    setMessage(null);
    // Recharge les données originales
    if (clubId) {
      setLoading(true);
      clubsApi.detail(clubId).then((club) => {
        setForm({
          nom: club.nom || "",
          founded_year: club.founded_year || "",
          ville: club.ville || "Cotonou",
          statut: club.statut || "Compétitif",
          mission: club.mission || "",
          vision: club.vision || "",
          arena_name: club.arena_name || "",
          arena_location: club.arena_location || "",
          training_schedule: club.training_schedule || "",
          coach_whatsapp: club.coach_whatsapp || "",
          coach_email: club.coach_email || "",
          coach_instagram: club.coach_instagram || "",
          coach_facebook: club.coach_facebook || "",
          // primary_color: club.primary_color || "#22C55E",
          // secondary_color: club.secondary_color || "#ff0000",
        });
        if (club.logo) setLogoPreview(club.logo);
        if (club.banner) setBannerPreview(club.banner);
      }).finally(() => setLoading(false));
    }
  }

  if (loading) {
    return (
      <div className="p-6 space-y-4 animate-pulse">
        <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded-xl" />
      </div>
    );
  }

  if (!clubId) {
    return (
      <div className="p-6 flex flex-col gap-3">
        {erreurChargement ? (
          <div className="p-4 rounded-xl border border-red-300 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-sm">
            ❌ Erreur : <strong>{erreurChargement}</strong>
            <br />
            <span className="text-xs">Déconnectez-vous et reconnectez-vous, puis réessayez.</span>
          </div>
        ) : (
          <div className="p-4 rounded-xl border border-yellow-300 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 text-sm">
            ⚠️ Aucun club ne vous est associé. Contactez l'administrateur.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-w-0">
      {/* Header */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-border-light dark:border-border-dark bg-white dark:bg-card-dark">
        <div>
          <h1 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
            {form.nom || "Mon Club"}
          </h1>
          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
            Gérez les informations officielles et l'image de votre club.
          </p>
        </div>
        <a
          href={`/clubs/${clubId}`}
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-text text-white text-sm font-medium hover:opacity-90 transition"
        >
          👁️ Voir le profil public
        </a>
      </header>

      {/* Message */}
      {message && (
        <div className={`mx-6 mt-4 px-4 py-3 rounded-xl text-sm font-semibold ${
          message.type === "error"
            ? "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
            : "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
        }`}>
          {message.texte}
        </div>
      )}

      <main className="flex-1 p-4 sm:p-6 overflow-auto pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Colonne gauche — Identité visuelle */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5">
              <h3 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-4">
                Identité visuelle
              </h3>

              {/* Logo */}
              <div className="flex flex-col items-center gap-3 mb-5">
                {logoPreview ? (
                  <img
                    src={logoPreview}
                    alt="Logo du club"
                    className="w-20 h-20 rounded-full object-cover border-2 border-orange-basket"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-bg-dark border-2 border-border-light dark:border-border-dark flex items-center justify-center text-2xl">
                    🏀
                  </div>
                )}
                <div className="text-center">
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">Logo du Club</p>
                  <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark">PNG ou JPG. Min 400×400px</p>
                  <label className="cursor-pointer text-xs text-orange-basket hover:underline mt-1 block">
                    Remplacer le logo
                    <input type="file" accept="image/*" className="hidden" onChange={handleLogo} />
                  </label>
                </div>
              </div>

              {/* Bannière */}
              <div className="mb-4">
                <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-2">
                  Bannière de couverture
                </p>
                <div
                  className="h-24 rounded-lg bg-gray-900 flex items-center justify-center cursor-pointer border border-border-light dark:border-border-dark relative overflow-hidden"
                  style={bannerPreview ? { backgroundImage: `url(${bannerPreview})`, backgroundSize: "cover", backgroundPosition: "center" } : {}}
                >
                  <label className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-black/50 text-white text-xs cursor-pointer">
                    📷 {bannerPreview ? "Modifier" : "Ajouter"} la bannière
                    <input type="file" accept="image/*" className="hidden" onChange={handleBanner} />
                  </label>
                </div>
              </div>

              {/* Couleurs — désactivé temporairement (non utilisé pour l'instant) */}
              {/*
              <div>
                <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-3">
                  Couleurs de l'équipe
                </p>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-3 p-2 rounded-lg border border-border-light dark:border-border-dark cursor-pointer hover:border-orange-basket transition-all">
                    <div className="w-6 h-6 rounded-full shrink-0 border" style={{ backgroundColor: form.primary_color }} />
                    <div className="flex-1">
                      <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark uppercase font-bold">Couleur Primaire</p>
                      <p className="text-xs text-text-primary-light dark:text-text-primary-dark">{form.primary_color.toUpperCase()}</p>
                    </div>
                    <input type="color" value={form.primary_color} onChange={(e) => setForm(f => ({ ...f, primary_color: e.target.value }))} className="w-6 h-6 rounded cursor-pointer border-0" />
                  </label>
                  <label className="flex items-center gap-3 p-2 rounded-lg border border-border-light dark:border-border-dark cursor-pointer hover:border-orange-basket transition-all">
                    <div className="w-6 h-6 rounded-full shrink-0 border" style={{ backgroundColor: form.secondary_color }} />
                    <div className="flex-1">
                      <p className="text-[10px] text-text-secondary-light dark:text-text-secondary-dark uppercase font-bold">Couleur Secondaire</p>
                      <p className="text-xs text-text-primary-light dark:text-text-primary-dark">{form.secondary_color.toUpperCase()}</p>
                    </div>
                    <input type="color" value={form.secondary_color} onChange={(e) => setForm(f => ({ ...f, secondary_color: e.target.value }))} className="w-6 h-6 rounded cursor-pointer border-0" />
                  </label>
                </div>
                <div className="mt-3 rounded-lg overflow-hidden border border-border-light dark:border-border-dark">
                  <div className="h-8" style={{ backgroundColor: form.primary_color }} />
                  <div className="h-8" style={{ backgroundColor: form.secondary_color }} />
                </div>
              </div>
              */}
            </div>
          </div>

          {/* Colonne droite — Informations */}
          <div className="lg:col-span-2 flex flex-col gap-4">
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5">
              <h3 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-4">
                Informations de Base
              </h3>

              <div className="flex flex-col gap-4">
                <Field label="Nom officiel du club" name="nom" value={form.nom} onChange={handleChange} placeholder="Nom du club" />

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Année de fondation" name="founded_year" type="number" value={form.founded_year} onChange={handleChange} placeholder="Ex: 1992" />

                  <div>
                    <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">Ville de résidence</label>
                    <select
                      name="ville"
                      value={form.ville}
                      onChange={handleChange}
                      className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket transition-colors"
                    >
                      {VILLES.map((v) => <option key={v}>{v}</option>)}
                    </select>
                  </div>
                </div>

                <Field label="Mission" name="mission" textarea value={form.mission} onChange={handleChange} placeholder="Quelle est la mission de votre club ?" />
                <Field label="Vision" name="vision" textarea value={form.vision} onChange={handleChange} placeholder="Quelle est la vision de votre club ?" />

                <div className="grid grid-cols-2 gap-4">
                  <Field label="Nom de l'arène" name="arena_name" value={form.arena_name} onChange={handleChange} placeholder="Ex: Hall des Arts" />
                  <Field label="Localisation de l'arène" name="arena_location" value={form.arena_location} onChange={handleChange} placeholder="Ex: Cotonou, Bénin" />
                </div>

                <Field
                  label="🕐 Horaires d'entraînement"
                  name="training_schedule"
                  value={form.training_schedule}
                  onChange={handleChange}
                  placeholder="Ex: Lundi & Jeudi 18h–20h, Samedi 9h–11h"
                />

                {/* Réseaux de contact du coach */}
                <div>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-3 font-semibold uppercase tracking-widest">
                    📞 Contact du coach
                  </p>
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-3">
                    Renseignez uniquement les réseaux sur lesquels vous souhaitez être contacté.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 border border-border-light dark:border-border-dark rounded-lg px-3 py-2">
                      <span className="text-lg shrink-0">💬</span>
                      <input
                        name="coach_whatsapp"
                        value={form.coach_whatsapp}
                        onChange={handleChange}
                        placeholder="WhatsApp (ex: 22960000000)"
                        className="flex-1 bg-transparent text-sm text-text-primary-light dark:text-text-primary-dark outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2 border border-border-light dark:border-border-dark rounded-lg px-3 py-2">
                      <span className="text-lg shrink-0">📩</span>
                      <input
                        name="coach_email"
                        value={form.coach_email}
                        onChange={handleChange}
                        placeholder="Email de contact"
                        className="flex-1 bg-transparent text-sm text-text-primary-light dark:text-text-primary-dark outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2 border border-border-light dark:border-border-dark rounded-lg px-3 py-2">
                      <span className="text-lg shrink-0">📸</span>
                      <input
                        name="coach_instagram"
                        value={form.coach_instagram}
                        onChange={handleChange}
                        placeholder="URL Instagram"
                        className="flex-1 bg-transparent text-sm text-text-primary-light dark:text-text-primary-dark outline-none"
                      />
                    </div>
                    <div className="flex items-center gap-2 border border-border-light dark:border-border-dark rounded-lg px-3 py-2">
                      <span className="text-lg shrink-0">📘</span>
                      <input
                        name="coach_facebook"
                        value={form.coach_facebook}
                        onChange={handleChange}
                        placeholder="URL Facebook"
                        className="flex-1 bg-transparent text-sm text-text-primary-light dark:text-text-primary-dark outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Statut */}
                <div>
                  <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-2 block">Statut du Club</label>
                  <div className="grid grid-cols-2 gap-2">
                    {STATUTS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setForm(f => ({ ...f, statut: s }))}
                        className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all ${
                          form.statut === s
                            ? "bg-orange-basket text-white border-orange-basket shadow-md"
                            : "border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Barre d'actions fixée en bas */}
      <div className="fixed bottom-0 left-0 lg:left-56 right-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 px-4 sm:px-6 py-3 bg-white dark:bg-card-dark border-t border-border-light dark:border-border-dark z-10">
        <p className="text-xs text-orange-basket font-medium">
          ⚡ Les modifications seront visibles dans l'annuaire après enregistrement.
        </p>
        <div className="flex items-center gap-3">
          <button
            onClick={handleAbandonner}
            className="px-4 py-2 rounded-lg border border-border-light dark:border-border-dark text-sm font-medium text-text-primary-light dark:text-text-primary-dark hover:border-red-400 hover:text-red-400 transition-all"
          >
            Abandonner
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold shadow-md transition-all disabled:opacity-50"
          >
            {saving ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, name, value, onChange, type = "text", placeholder = "", textarea = false }) {
  const className = "w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket transition-colors resize-none";
  return (
    <div>
      <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">{label}</label>
      {textarea ? (
        <textarea name={name} value={value} onChange={onChange} rows={3} placeholder={placeholder} className={className} />
      ) : (
        <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} className={className} />
      )}
    </div>
  );
}
