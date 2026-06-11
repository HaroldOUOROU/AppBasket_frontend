import { useState, useEffect } from "react";
import { authApi } from "../../../services/api";

export default function CoachProfil() {
  const [form, setForm] = useState({
    email: "",
    phone_number: "",
    address: "",
    biography: "",
    licence_number: "",
  });

  const [passwords, setPasswords] = useState({
    new_password: "",
    confirm_new_password: "",
  });
  const [showPwd, setShowPwd] = useState(false);

  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [messageInfo, setMessageInfo] = useState(null);
  const [messagePassword, setMessagePassword] = useState(null);
  const [club, setClub] = useState(null);

  // Charge les données actuelles du coach au démarrage
  useEffect(() => {
    authApi
      .me()
      .then((data) => {
        setForm({
          first_name: data.first_name || "",
          last_name: data.last_name || "",
          email: data.email || "",
          phone_number: data.phone_number || "",
          address: data.address || "",
          biography: data.biography || "",
          licence_number: data.coach?.licence_number || "",
        });
        if (data.profile_photo) setPhotoPreview(data.profile_photo);
        if (data.coach?.club) setClub(data.coach.club);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function afficherMessage(setter, texte, type = "success") {
    setter({ texte, type });
    setTimeout(() => setter(null), 5000);
  }

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handlePasswordChange(e) {
    setPasswords((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  function handlePhotoChange(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSubmitInfo(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      // N'envoyer que les champs non vides pour éviter les erreurs de validation
      Object.entries(form).forEach(([k, v]) => {
        if (v !== "" && v !== null && v !== undefined) formData.append(k, v);
      });
      if (photo) formData.append("profile_photo", photo);

      await authApi.updateCoachProfile(formData);

      // Met à jour le localStorage avec les nouvelles infos
      const updated = await authApi.me();
      localStorage.setItem("user", JSON.stringify(updated));

      afficherMessage(
        setMessageInfo,
        "Profil mis à jour ! La page va se rafraîchir...",
      );

      // Rafraîchit après 1.5s pour que le header affiche la nouvelle photo
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      const msg = err.data
        ? Object.values(err.data).flat()[0]
        : "Erreur lors de la mise à jour.";
      afficherMessage(setMessageInfo, msg, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitPassword(e) {
    e.preventDefault();
    if (passwords.new_password !== passwords.confirm_new_password) {
      afficherMessage(
        setMessagePassword,
        "Les mots de passe ne correspondent pas.",
        "error",
      );
      return;
    }
    if (passwords.new_password.length < 8) {
      afficherMessage(
        setMessagePassword,
        "Le mot de passe doit contenir au moins 8 caractères.",
        "error",
      );
      return;
    }
    setSavingPassword(true);
    try {
      await authApi.changePassword({
        new_password: passwords.new_password,
        confirm_new_password: passwords.confirm_new_password,
      });
      setPasswords({ new_password: "", confirm_new_password: "" });
      afficherMessage(setMessagePassword, "Mot de passe modifié avec succès !");
    } catch (err) {
      const msg =
        err.data?.new_password?.[0] ||
        err.data?.non_field_errors?.[0] ||
        err.data?.detail ||
        "Erreur lors du changement de mot de passe.";
      afficherMessage(setMessagePassword, msg, "error");
    } finally {
      setSavingPassword(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse p-6">
        <div className="h-8 w-48 bg-gray-200 dark:bg-gray-700 rounded" />
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      <div>
        <h1 className="text-xl font-bold text-text-primary-light dark:text-text-primary-dark">
          Profil du Coach
        </h1>
        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1">
          Consultez et mettez à jour vos informations personnelles.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Carte photo */}
        <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark shadow-sm p-6 h-fit">
          <h3 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-4">
            Identité visuelle
          </h3>
          <div className="flex flex-col items-center gap-3">
            {photoPreview ? (
              <img
                src={photoPreview}
                alt="Photo de profil"
                className="w-24 h-24 rounded-full object-cover border-2 border-orange-basket"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-3xl">
                🧑‍🏫
              </div>
            )}

            <label className="cursor-pointer text-xs font-medium text-orange-basket hover:underline">
              Modifier la photo
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />
            </label>
          </div>
        </div>

        {/* Formulaire infos */}
        <form onSubmit={handleSubmitInfo} className="lg:col-span-2 space-y-6">
          {messageInfo && (
            <div
              className={`px-4 py-3 rounded-xl text-sm font-semibold ${
                messageInfo.type === "error"
                  ? "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
                  : "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
              }`}
            >
              {messageInfo.texte}
            </div>
          )}

          <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark shadow-sm p-6">
            <h3 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-4">
              Informations personnelles
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
              />
              <Field
                label="Téléphone"
                name="phone_number"
                type="tel"
                value={form.phone_number}
                onChange={handleChange}
                placeholder="+229 01 23 45 67 89"
              />
              {/* <Field
                label="N° Licence"
                name="licence_number"
                value={form.licence_number}
                onChange={handleChange}
                placeholder="XXXX/AA/FBBB"
              /> */}
              <Field
                label="Adresse"
                name="address"
                value={form.address}
                onChange={handleChange}
              />
              <div className="sm:col-span-2">
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
                  Biographie
                </label>
                <textarea
                  name="biography"
                  value={form.biography}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Parlez de votre parcours et expérience..."
                  className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket transition-colors resize-none"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-lg bg-orange-basket text-white text-sm font-semibold hover:opacity-90 transition disabled:opacity-50"
            >
              {saving ? "Enregistrement..." : "Enregistrer les modifications"}
            </button>
          </div>
        </form>
      </div>

      {/* Section mot de passe */}
      <form onSubmit={handleSubmitPassword}
        className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-6 max-w-2xl">
        <h3 className="text-sm font-bold text-text-primary-light dark:text-text-primary-dark mb-1">
          Changer le mot de passe
        </h3>
        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-5">
          Minimum 8 caractères.
        </p>

        {messagePassword && (
          <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium border ${
            messagePassword.type === "error"
              ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"
              : "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800"
          }`}>
            {messagePassword.texte}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div>
            <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
              Nouveau mot de passe
            </label>
            <div className="relative">
              <input
                type={showPwd ? "text" : "password"}
                name="new_password"
                value={passwords.new_password}
                onChange={handlePasswordChange}
                placeholder="Minimum 8 caractères"
                className="w-full px-3 py-2 pr-10 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket transition-colors"
              />
              <button type="button" onClick={() => setShowPwd(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary-light dark:text-text-secondary-dark text-xs">
                {showPwd ? "Masquer" : "Voir"}
              </button>
            </div>
          </div>
          <div>
            <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
              Confirmer le nouveau mot de passe
            </label>
            <input
              type={showPwd ? "text" : "password"}
              name="confirm_new_password"
              value={passwords.confirm_new_password}
              onChange={handlePasswordChange}
              placeholder="••••••••"
              className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket transition-colors"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={savingPassword}
            className="px-5 py-2 rounded-xl bg-orange-basket text-white text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50">
            {savingPassword ? "Mise à jour..." : "Modifier le mot de passe"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  value,
  onChange,
  type = "text",
  placeholder = "",
}) {
  return (
    <div>
      <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
        {label}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket transition-colors"
      />
    </div>
  );
}
