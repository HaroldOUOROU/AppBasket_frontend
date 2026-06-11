import { useState, useEffect } from "react";
import { clubsApi, authApi } from "../../services/api";

const ROLES = [
  "Entraîneur Principal",
  "Entraîneur Adjoint",
  "Kinésithérapeute",
  "Préparateur Physique",
  "Secrétaire Général",
  "Manager Sportif",
];

const FORM_VIDE = {
  nom: "",
  role: "",
  experience_years: 0,
  licence: "",
  bio: "",
  contact: "",
};

export default function Staff() {
  const [clubId, setClubId] = useState(null);
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  // null = liste, "new" = nouveau, <id> = édition
  const [mode, setMode] = useState(null);
  const [form, setForm] = useState(FORM_VIDE);
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    async function load() {
      let id = JSON.parse(localStorage.getItem("coach") || "{}").club;
      if (!id) {
        try {
          const me = await authApi.me();
          id = me.coach?.club;
        } catch {}
      }
      if (!id) {
        setLoading(false);
        return;
      }
      setClubId(id);
      await charger(id);
      setLoading(false);
    }
    load();
  }, []);

  async function charger(id) {
    const data = await clubsApi.staff(id || clubId);
    setStaffList(data.results ?? data);
  }

  function ouvrirNouveauForm() {
    setForm(FORM_VIDE);
    setPhoto(null);
    setPhotoPreview(null);
    setEditId(null);
    setMode("new");
    setMessage(null);
  }

  function ouvrirEdition(membre) {
    setForm({
      nom: membre.nom || "",
      role: membre.role || "",
      experience_years: membre.experience_years || 0,
      licence: membre.licence || "",
      bio: membre.bio || "",
      contact: membre.contact || "",
    });
    setPhoto(null);
    setPhotoPreview(membre.photo || null);
    setEditId(membre.id);
    setMode("edit");
    setMessage(null);
  }

  function handlePhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function handleSave() {
    if (!form.nom || !form.role) {
      setMessage({ type: "error", texte: "Nom et rôle sont obligatoires." });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== "") fd.append(k, v);
      });
      if (photo) fd.append("photo", photo);

      if (mode === "new") {
        await clubsApi.addStaff(clubId, fd);
      } else {
        await clubsApi.updateStaff(editId, fd);
      }
      await charger();
      setMode(null);
      setMessage({
        type: "success",
        texte:
          mode === "new" ? "Membre ajouté !" : "Modifications enregistrées !",
      });
    } catch (e) {
      const msg = e.data ? Object.values(e.data).flat()[0] : e.message;
      setMessage({ type: "error", texte: msg });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm("Supprimer ce membre du staff ?")) return;
    try {
      await clubsApi.deleteStaff(id);
      setStaffList((prev) => prev.filter((s) => s.id !== id));
      setMessage({ type: "success", texte: "Membre supprimé." });
      if (mode === "edit" && editId === id) setMode(null);
    } catch (e) {
      setMessage({ type: "error", texte: "Erreur lors de la suppression." });
    }
  }

  if (loading) return <LoadingPulse />;

  if (!clubId)
    return (
      <div className="p-6">
        <div className="p-4 rounded-xl border border-yellow-300 bg-yellow-50 text-yellow-700 text-sm">
          ⚠️ Aucun club associé. Contactez l'administrateur.
        </div>
      </div>
    );

  return (
    <div className="flex-1 flex flex-col min-w-0">
      <div className="px-4 sm:px-6 py-4 border-b border-border-light dark:border-border-dark bg-white dark:bg-card-dark flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-xl font-black text-text-primary-light dark:text-text-primary-dark">
            Staff
          </h1>
          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
            {staffList.length} membre{staffList.length !== 1 ? "s" : ""}
          </p>
        </div>
        {mode === null && (
          <button
            onClick={ouvrirNouveauForm}
            className="px-4 py-2 rounded-lg bg-orange-basket text-white text-sm font-semibold hover:opacity-90 transition"
          >
            + Ajouter un membre
          </button>
        )}
      </div>

      {message && (
        <div
          className={`mx-6 mt-4 px-4 py-3 rounded-xl text-sm font-semibold ${message.type === "error" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}
        >
          {message.texte}
        </div>
      )}

      <main className="flex-1 p-4 sm:p-6 overflow-y-auto pb-24">
        {mode !== null ? (
          /* ── Formulaire ajout/édition ── */
          <div className="max-w-2xl flex flex-col gap-4">
            <div className="flex items-center gap-3 mb-2">
              <button
                onClick={() => setMode(null)}
                className="text-xs text-text-secondary-light dark:text-text-secondary-dark hover:text-orange-basket transition"
              >
                ← Retour
              </button>
              <h2 className="text-lg font-bold text-text-primary-light dark:text-text-primary-dark">
                {mode === "new" ? "Nouveau membre" : "Modifier le membre"}
              </h2>
            </div>

            {/* Photo */}
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 flex items-center gap-5">
              <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-bg-dark border border-border-light dark:border-border-dark flex items-center justify-center overflow-hidden shrink-0">
                {photoPreview ? (
                  <img
                    src={photoPreview}
                    alt="photo"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-2xl">🧑</span>
                )}
              </div>
              <label className="cursor-pointer text-xs text-orange-basket hover:underline">
                {photoPreview ? "Changer la photo" : "Ajouter une photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhoto}
                />
              </label>
            </div>

            {/* Champs */}
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                label="Nom complet *"
                value={form.nom}
                onChange={(v) => setForm((f) => ({ ...f, nom: v }))}
                placeholder="Jean Koffi"
              />
              <div>
                <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
                  Rôle *
                </label>
                <select
                  value={form.role}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, role: e.target.value }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-sm outline-none focus:border-orange-basket"
                >
                  <option value="">Sélectionner</option>
                  {ROLES.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </div>
              <Field
                label="Années d'expérience"
                type="number"
                value={form.experience_years}
                onChange={(v) =>
                  setForm((f) => ({ ...f, experience_years: v }))
                }
              />
              <Field
                label="Contact (WhatsApp / email / réseau)"
                value={form.contact}
                onChange={(v) => setForm((f) => ({ ...f, contact: v }))}
                placeholder="Ex: +229 60 00 00 00 ou @pseudo"
              />
              {/* <Field label="Numéro de licence" value={form.licence} onChange={v => setForm(f => ({ ...f, licence: v }))} placeholder="BB-2024-XXXX" /> */}
            </div>
            <div className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5">
              <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
                Biographie
              </label>
              <textarea
                rows={4}
                value={form.bio}
                onChange={(e) =>
                  setForm((f) => ({ ...f, bio: e.target.value }))
                }
                placeholder="Clubs précédents, certifications, titres..."
                className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm outline-none focus:border-orange-basket resize-none"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setMode(null)}
                className="px-4 py-2 rounded-lg border text-sm text-text-secondary-light hover:border-red-400 hover:text-red-400 transition"
              >
                Annuler
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-emerald-500 text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition"
              >
                {saving ? "Enregistrement..." : "💾 Enregistrer"}
              </button>
            </div>
          </div>
        ) : /* ── Liste ── */
        staffList.length === 0 ? (
          <div className="text-center py-20 text-text-secondary-light dark:text-text-secondary-dark">
            <p className="text-4xl mb-3">🧑‍🏫</p>
            <p className="font-semibold">Aucun membre du staff</p>
            <p className="text-sm mt-1">
              Ajoutez des entraîneurs, kinés, managers...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
            {staffList.map((m) => (
              <div
                key={m.id}
                className="bg-white dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-4 flex flex-col gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-bg-dark border border-border-light dark:border-border-dark overflow-hidden shrink-0 flex items-center justify-center">
                    {m.photo ? (
                      <img
                        src={m.photo}
                        alt={m.nom}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xl">🧑</span>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-sm text-text-primary-light dark:text-text-primary-dark">
                      {m.nom}
                    </p>
                    <p className="text-xs text-orange-basket font-semibold">
                      {m.role}
                    </p>
                  </div>
                </div>
                {m.experience_years > 0 && (
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
                    ⏱ {m.experience_years} an{m.experience_years > 1 ? "s" : ""}{" "}
                    d'expérience
                  </p>
                )}
                {m.bio && (
                  <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark line-clamp-2">
                    {m.bio}
                  </p>
                )}
                {m.contact && (
                  <p className="text-xs text-orange-basket font-medium">
                    📞 {m.contact}
                  </p>
                )}
                <div className="flex gap-2 mt-auto pt-2 border-t border-border-light dark:border-border-dark">
                  <button
                    onClick={() => ouvrirEdition(m)}
                    className="flex-1 text-xs py-1.5 rounded-lg border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-orange-basket hover:text-orange-basket transition"
                  >
                    ✏️ Modifier
                  </button>
                  <button
                    onClick={() => handleDelete(m.id)}
                    className="flex-1 text-xs py-1.5 rounded-lg border border-border-light dark:border-border-dark text-text-secondary-light dark:text-text-secondary-dark hover:border-red-400 hover:text-red-400 transition"
                  >
                    🗑 Supprimer
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", placeholder = "" }) {
  return (
    <div>
      <label className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
        {label}
      </label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-border-light dark:border-border-dark bg-transparent text-sm text-text-primary-light dark:text-text-primary-dark outline-none focus:border-orange-basket transition"
      />
    </div>
  );
}

function LoadingPulse() {
  return (
    <div className="p-6 space-y-4 animate-pulse">
      <div className="h-8 w-32 bg-gray-200 dark:bg-gray-700 rounded" />
      <div className="grid grid-cols-3 gap-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-32 bg-gray-200 dark:bg-gray-700 rounded-xl"
          />
        ))}
      </div>
    </div>
  );
}
