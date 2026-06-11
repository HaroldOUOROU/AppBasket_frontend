import { useState, useEffect } from "react";
import { adminApi, clubsApi } from "../../services/api";

// ─────────────────────────────────────────────────────────────────────────────
// Onglet 1 — Demandes en attente de validation
// ─────────────────────────────────────────────────────────────────────────────
function OngletDemandes({ demandes, clubs, onValider, onRejeter }) {
  const [motif, setMotif] = useState("");
  const [idSelectionne, setIdSelectionne] = useState(null);

  async function handleRejeter(id) {
    if (!motif || motif.trim().length < 3) {
      setIdSelectionne(id);
      return;
    }
    await onRejeter(id, motif.trim());
    setMotif("");
    setIdSelectionne(null);
  }

  if (demandes.length === 0) {
    return (
      <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark py-8 text-center">
        Aucune demande en attente de validation.
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4">
        {demandes.map((coach) => (
          <div
            key={coach.id}
            className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl p-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                {/* Nom */}
                <h3 className="text-base font-bold text-text-primary-light dark:text-text-primary-dark">
                  {coach.user.first_name} {coach.user.last_name}
                </h3>
                <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark">
                  {coach.user.email}
                </p>

                {/* Licence */}
                {coach.licence_number && (
                  <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
                    Licence :{" "}
                    <span className="font-semibold">
                      {coach.licence_number}
                    </span>
                  </p>
                )}

                {/* Club associé en base */}
                {coach.club_name ? (
                  <p className="text-sm mt-1">
                    Club associé :{" "}
                    <span className="font-semibold text-orange-basket">
                      {coach.club_name}
                    </span>
                  </p>
                ) : (
                  <p className="text-sm text-yellow-600 mt-1">
                    ⚠️ Aucun club associé
                  </p>
                )}

                <p className="text-xs text-gray-500 mt-2">
                  Inscrit le{" "}
                  {new Date(coach.created_at).toLocaleDateString("fr-FR")}
                </p>
              </div>

              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => onValider(coach.id)}
                  className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:opacity-90 transition"
                >
                  ✓ Valider
                </button>
                <button
                  onClick={() => handleRejeter(coach.id)}
                  className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-semibold hover:opacity-90 transition"
                >
                  ✕ Rejeter
                </button>
              </div>
            </div>

            {idSelectionne === coach.id && motif.trim().length < 3 && (
              <p className="text-xs text-red-500 mt-3">
                Renseigne un motif (minimum 3 caractères) dans le panneau à
                droite avant de rejeter.
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Zone motif */}
      <div className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl p-5 h-fit sticky top-4">
        <h2 className="text-base font-bold text-text-primary-light dark:text-text-primary-dark">
          Motif de rejet
        </h2>
        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mt-1">
          Obligatoire pour rejeter. Le coach recevra ce motif par email.
        </p>
        <textarea
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
          placeholder="Ex : dossier incomplet, licence non reconnue..."
          className="mt-4 w-full min-h-32 p-3 rounded-lg border border-border-light dark:border-border-dark bg-bg-light dark:bg-bg-dark text-text-primary-light dark:text-text-primary-dark text-sm resize-none"
        />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Onglet 2 — Liste complète des coachs
// ─────────────────────────────────────────────────────────────────────────────
function OngletListeCoachs({ coachs, clubs, onAssigner }) {
  if (coachs.length === 0) {
    return (
      <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark py-8 text-center">
        Aucun coach enregistré.
      </p>
    );
  }

  return (
    <>
      {/* Tableau — visible sur md+ */}
      <div className="hidden md:block bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl overflow-x-auto">
        <table className="w-full">
          <thead className="bg-bg-light dark:bg-bg-dark text-[11px] uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark">
            <tr>
              <th className="text-left py-3 px-4">Nom complet</th>
              <th className="text-left py-3 px-4">N° Licence</th>
              <th className="text-left py-3 px-4">Statut</th>
              <th className="text-left py-3 px-4">Créé le</th>
              <th className="text-left py-3 px-4">Club associé</th>
            </tr>
          </thead>
          <tbody>
            {coachs.map((coach) => (
              <LigneCoach key={coach.id} coach={coach} clubs={clubs} onAssigner={onAssigner} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards — visible sur mobile */}
      <div className="md:hidden space-y-4">
        {coachs.map((coach) => (
          <CarteCoachMobile key={coach.id} coach={coach} clubs={clubs} onAssigner={onAssigner} />
        ))}
      </div>
    </>
  );
}

function CarteCoachMobile({ coach, clubs, onAssigner }) {
  const [clubId, setClubId] = useState(coach.club ?? "");
  const [enCours, setEnCours] = useState(false);

  async function handleAssigner() {
    setEnCours(true);
    await onAssigner(coach.id, clubId || null);
    setEnCours(false);
  }

  return (
    <div className="bg-card-light dark:bg-card-dark border border-border-light dark:border-border-dark rounded-xl p-4 space-y-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-bold text-sm text-text-primary-light dark:text-text-primary-dark">
            {coach.user.first_name} {coach.user.last_name}
          </p>
          <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">{coach.user.email}</p>
        </div>
        <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full font-semibold ${
          coach.is_validated
            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
            : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
        }`}>
          {coach.is_validated ? "✓ Validé" : "⏳ En attente"}
        </span>
      </div>
      <div className="flex items-center gap-2 text-xs text-text-secondary-light dark:text-text-secondary-dark">
        <span>Licence : <strong>{coach.licence_number || "—"}</strong></span>
        <span>·</span>
        <span>{coach.created_at ? new Date(coach.created_at).toLocaleDateString("fr-FR") : "—"}</span>
      </div>
      <div className="flex items-center gap-2">
        <select
          value={clubId}
          onChange={(e) => setClubId(e.target.value)}
          className="flex-1 text-sm border border-border-light dark:border-border-dark rounded-lg px-2 py-1.5 bg-white dark:bg-card-dark text-text-primary-light dark:text-text-primary-dark"
        >
          <option value="">— Aucun club —</option>
          {clubs.map((c) => (
            <option key={c.id} value={c.id}>{c.nom}</option>
          ))}
        </select>
        <button
          onClick={handleAssigner}
          disabled={enCours}
          className="text-xs px-3 py-1.5 rounded-lg bg-blue-text text-white font-semibold hover:opacity-90 transition disabled:opacity-50 shrink-0"
        >
          {enCours ? "..." : "Assigner"}
        </button>
      </div>
    </div>
  );
}

function LigneCoach({ coach, clubs, onAssigner }) {
  const [clubId, setClubId] = useState(coach.club ?? "");
  const [enCours, setEnCours] = useState(false);

  async function handleAssigner() {
    setEnCours(true);
    await onAssigner(coach.id, clubId || null);
    setEnCours(false);
  }

  return (
    <tr className="border-b border-border-light dark:border-border-dark hover:bg-bg-light dark:hover:bg-bg-dark transition-colors">
      <td className="py-3 px-4">
        <p className="font-semibold text-sm text-text-primary-light dark:text-text-primary-dark">
          {coach.user.first_name} {coach.user.last_name}
        </p>
        <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark">
          {coach.user.email}
        </p>
      </td>
      <td className="py-3 px-4 text-sm text-text-secondary-light dark:text-text-secondary-dark">
        {coach.licence_number || "—"}
      </td>
      <td className="py-3 px-4">
        <span
          className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
            coach.is_validated
              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
              : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
          }`}
        >
          {coach.is_validated ? "✓ Validé" : "⏳ En attente"}
        </span>
      </td>
      <td className="py-3 px-4 text-sm text-text-secondary-light dark:text-text-secondary-dark">
        {coach.created_at
          ? new Date(coach.created_at).toLocaleDateString("fr-FR", {
              day: "2-digit", month: "short", year: "numeric",
            })
          : "—"}
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          <select
            value={clubId}
            onChange={(e) => setClubId(e.target.value)}
            className="text-sm border border-border-light dark:border-border-dark rounded-lg px-2 py-1 bg-white dark:bg-card-dark text-text-primary-light dark:text-text-primary-dark max-w-[160px]"
          >
            <option value="">— Aucun club —</option>
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nom}
              </option>
            ))}
          </select>
          <button
            onClick={handleAssigner}
            disabled={enCours}
            className="text-xs px-3 py-1.5 rounded-lg bg-blue-text text-white font-semibold hover:opacity-90 transition disabled:opacity-50"
          >
            {enCours ? "..." : "Assigner"}
          </button>
        </div>
      </td>
    </tr>
  );
}

// Création du compte coach
function OngletCreerCoach({ clubs, onCreer }) {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    licence_number: "",
    club_id: "",
  });
  const [resultat, setResultat] = useState(null);
  const [erreur, setErreur] = useState(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErreur(null);
    setResultat(null);
    setLoading(true);
    try {
      const data = { ...form, club_id: form.club_id || null };
      const res = await onCreer(data);
      setResultat(res);
      setForm({
        first_name: "",
        last_name: "",
        email: "",
        licence_number: "",
        club_id: "",
      });
    } catch (err) {
      setErreur(err.data || { detail: "Erreur lors de la création." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl">
      <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mb-6">
        Crée un compte coach pré-enregistré. Un mot de passe temporaire sera généré
        et envoyé par email au coach. Note-le également pour ta propre référence.
      </p>

      {/* Résultat création — reste visible jusqu'à fermeture manuelle */}
      {resultat && (
        <div className="mb-6 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border-2 border-green-400 dark:border-green-700 relative">
          <button
            type="button"
            onClick={() => setResultat(null)}
            className="absolute top-3 right-3 text-green-400 hover:text-green-600 text-lg font-bold"
            title="Fermer"
          >
            ×
          </button>
          <p className="text-sm font-bold text-green-700 dark:text-green-400">
            ✓ Compte créé avec succès
          </p>
          <p className="text-sm text-green-600 dark:text-green-300 mt-2">
            Email : <strong>{resultat.email}</strong>
          </p>
          <p className="text-sm text-green-600 dark:text-green-300 mt-1">
            Mot de passe temporaire :
          </p>
          <p className="mt-1 font-mono text-lg font-black bg-white dark:bg-green-900/40 border border-green-300 dark:border-green-700 px-4 py-2 rounded-lg text-green-800 dark:text-green-200 tracking-widest select-all">
            {resultat.mot_de_passe_temporaire}
          </p>
          <p className="text-xs text-green-600 dark:text-green-400 mt-3">
            📧 Un email avec ces identifiants a été envoyé au coach à <strong>{resultat.email}</strong>
          </p>
          <p className="text-xs text-orange-500 font-semibold mt-1">
            ⚠️ Ferme cette fenêtre seulement après avoir noté le mot de passe — il ne sera plus visible.
          </p>
        </div>
      )}

      {erreur && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
          {Object.entries(erreur).map(([k, v]) => (
            <p key={k}>{Array.isArray(v) ? v[0] : v}</p>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
              Prénom
            </label>
            <input
              name="first_name"
              value={form.first_name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-text-primary-light dark:text-text-primary-dark text-sm focus:outline-none focus:ring-2 focus:ring-orange-basket"
              placeholder="Jean"
            />
          </div>
          <div>
            <label className="text-xs uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
              Nom
            </label>
            <input
              name="last_name"
              value={form.last_name}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-text-primary-light dark:text-text-primary-dark text-sm focus:outline-none focus:ring-2 focus:ring-orange-basket"
              placeholder="Dupont"
            />
          </div>
        </div>

        <div>
          <label className="text-xs uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
            Email
          </label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            className="w-full px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-text-primary-light dark:text-text-primary-dark text-sm focus:outline-none focus:ring-2 focus:ring-orange-basket"
            placeholder="coach@example.com"
          />
        </div>

        <div>
          <label className="text-xs uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
            Numéro de licence
          </label>
          <input
            name="licence_number"
            value={form.licence_number}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-text-primary-light dark:text-text-primary-dark text-sm focus:outline-none focus:ring-2 focus:ring-orange-basket"
            placeholder="XXXX/AA/FBBB"
          />
        </div>

        <div>
          <label className="text-xs uppercase tracking-widest text-text-secondary-light dark:text-text-secondary-dark mb-1 block">
            Club associé
          </label>
          <select
            name="club_id"
            value={form.club_id}
            onChange={handleChange}
            className="w-full px-4 py-3 rounded-xl border border-border-light dark:border-border-dark bg-white dark:bg-card-dark text-text-primary-light dark:text-text-primary-dark text-sm focus:outline-none focus:ring-2 focus:ring-orange-basket"
          >
            <option value="">— Sélectionner un club  —</option>
            {clubs.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nom} — {c.ville}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-xl bg-orange-basket text-white font-bold hover:opacity-90 transition disabled:opacity-50"
        >
          {loading ? "Création en cours..." : "Créer le compte coach"}
        </button>
      </form>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Page principale
// ─────────────────────────────────────────────────────────────────────────────
export default function CoachValidation() {
  const [onglet, setOnglet] = useState("demandes");
  const [demandes, setDemandes] = useState([]);
  const [coachs, setCoachs] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    Promise.all([
      adminApi.pendingCoaches(),
      adminApi.allCoaches(),
      clubsApi.list(),
    ])
      .then(([pending, all, clubsData]) => {
        setDemandes(pending.results ?? pending);
        setCoachs(all.results ?? all);
        setClubs(clubsData.results ?? clubsData);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function afficherMessage(texte, type = "success") {
    setMessage({ texte, type });
    setTimeout(() => setMessage(null), 4000);
  }

  async function handleValider(id) {
    try {
      await adminApi.approveCoach(id);
      setDemandes((prev) => prev.filter((c) => c.id !== id));
      const all = await adminApi.allCoaches();
      setCoachs(all.results ?? all);
      afficherMessage("Coach validé. Il peut maintenant se connecter.");
    } catch {
      afficherMessage("Erreur lors de la validation.", "error");
    }
  }

  async function handleRejeter(id, motif) {
    try {
      await adminApi.rejectCoach(id, motif);
      setDemandes((prev) => prev.filter((c) => c.id !== id));
      afficherMessage("Coach rejeté. Il a été notifié par email.");
    } catch {
      afficherMessage("Erreur lors du rejet.", "error");
    }
  }

  async function handleAssigner(coachId, clubId) {
    try {
      // Assigner le club
      await adminApi.assignClub(coachId, clubId);
      // Valider le coach en même temps
      const coach = coachs.find((c) => c.id === coachId);
      if (coach && !coach.is_validated) {
        await adminApi.approveCoach(coachId);
      }
      const all = await adminApi.allCoaches();
      setCoachs(all.results ?? all);
      afficherMessage("Club assigné et coach validé. Il peut maintenant se connecter ✓");
    } catch {
      afficherMessage("Erreur lors de l'assignation.", "error");
    }
  }

  async function handleCreer(data) {
    const res = await adminApi.creerCoach(data);
    const all = await adminApi.allCoaches();
    setCoachs(all.results ?? all);
    afficherMessage("Compte créé avec succès.");
    return res;
  }

  const onglets = [
    { id: "demandes", label: "Demandes en attente", badge: demandes.length },
    { id: "liste", label: `Coachs enregistrés (${coachs.length})` },
    { id: "creer", label: "Inscrire un coach" },
  ];

  return (
    <div className="space-y-6">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-black text-text-primary-light dark:text-text-primary-dark">
          Gestion des Coachs
        </h1>
        <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mt-1">
          Valide les demandes, gère la liste des coachs et crée de nouveaux
          comptes.
        </p>
      </div>

      {/* Message retour */}
      {message && (
        <div
          className={`px-4 py-3 rounded-xl text-sm font-semibold ${
            message.type === "error"
              ? "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
              : "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
          }`}
        >
          {message.texte}
        </div>
      )}

      {/* Onglets */}
      <div className="flex gap-1 bg-bg-light dark:bg-bg-dark p-1 rounded-xl w-full sm:w-fit flex-wrap">
        {onglets.map((o) => (
          <button
            key={o.id}
            onClick={() => setOnglet(o.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
              onglet === o.id
                ? "bg-white dark:bg-card-dark shadow text-text-primary-light dark:text-text-primary-dark"
                : "text-text-secondary-light dark:text-text-secondary-dark hover:text-text-primary-light dark:hover:text-text-primary-dark"
            }`}
          >
            {o.label}
            {o.badge > 0 && (
              <span className="ml-2 bg-orange-basket text-white text-[10px] px-1.5 py-0.5 rounded-full">
                {o.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Contenu */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-20 rounded-xl bg-gray-200 dark:bg-gray-700"
            />
          ))}
        </div>
      ) : onglet === "demandes" ? (
        <OngletDemandes
          demandes={demandes}
          clubs={clubs}
          onValider={handleValider}
          onRejeter={handleRejeter}
        />
      ) : onglet === "liste" ? (
        <OngletListeCoachs
          coachs={coachs}
          clubs={clubs}
          onAssigner={handleAssigner}
        />
      ) : (
        <OngletCreerCoach clubs={clubs} onCreer={handleCreer} />
      )}
    </div>
  );
}
