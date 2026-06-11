import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import ContactCoach from "./ContactCoach";
import { clubsApi } from "../services/api";

function isUrl(str) {
  return typeof str === "string" && (str.startsWith("http://") || str.startsWith("https://"));
}

export default function HeaderClub({ club = {}, clubId }) {
  const {
    nom = "—",
    ville = "",
    statutLabel = "",
    areneNom = "",
    areneLocalisation = "",
    logo = null,
    primaryColor = "#FF6B00",
    followersCount = 0,
    palmaresCount = null,
    coachWhatsapp = "",
    coachEmail = "",
    coachInstagram = "",
    coachFacebook = "",
  } = club;

  const navigate  = useNavigate();
  const token     = localStorage.getItem("access_token");
  const user      = token ? JSON.parse(localStorage.getItem("user") || "null") : null;
  const isVisitor = !!token && user?.role !== "COACH" && user?.role !== "ADMIN";
  const isCoach   = user?.role === "COACH";
  const isAdmin   = user?.role === "ADMIN";

  const [isAbonne, setIsAbonne]     = useState(false);
  const [localFollowers, setLocalFollowers] = useState(followersCount ?? 0);
  const [loading, setLoading]       = useState(false);
  const [checked, setChecked]       = useState(false); // vérification initiale faite

  // Vérifier l'état d'abonnement au montage
  useEffect(() => {
    setLocalFollowers(followersCount ?? 0);
    if (!isVisitor || !clubId) { setChecked(true); return; }

    clubsApi.mySubscriptions()
      .then(data => {
        const liste = data.results ?? data;
        // L'API retourne des objets Subscription {id, club: {id, nom, ...}}
        const abonne = liste.some(s => String(s.club?.id ?? s.club) === String(clubId));
        setIsAbonne(abonne);
      })
      .catch(() => {})
      .finally(() => setChecked(true));
  }, [clubId, followersCount]);

  async function syncAbonnement() {
    if (!isVisitor || !clubId) return;
    try {
      const data = await clubsApi.mySubscriptions();
      const liste = data.results ?? data;
      const abonne = liste.some(s => String(s.club?.id ?? s.club) === String(clubId));
      setIsAbonne(abonne);
    } catch (_) {}
  }

  async function toggleAbonnement() {
    if (!token) {
      navigate("/loginVisiteur");
      return;
    }
    if (!isVisitor) return; // coach/admin ne peuvent pas s'abonner

    setLoading(true);
    const wasAbonne = isAbonne;
    // Optimistic update
    setIsAbonne(!wasAbonne);
    setLocalFollowers(n => wasAbonne ? Math.max(0, n - 1) : n + 1);

    try {
      if (wasAbonne) {
        await clubsApi.unsubscribe(clubId);
      } else {
        await clubsApi.subscribe(clubId);
      }
    } catch (_) {
      // En cas d'erreur (déjà abonné, abonnement introuvable…),
      // on resynchronise depuis l'API plutôt que d'afficher une alerte
      await syncAbonnement();
      // Réajuster le compteur local depuis la valeur réelle
      setLocalFollowers(followersCount ?? 0);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-card-light dark:bg-card-dark rounded-xl border border-border-light dark:border-border-dark p-5 sm:p-6 mb-6">
      <div className="flex flex-col sm:flex-row items-start gap-5">

        {/* Logo */}
        {logo ? (
          <img src={logo} alt={nom}
            className="w-20 h-20 rounded-xl object-cover shrink-0 border border-border-light dark:border-border-dark" />
        ) : (
          <div className="w-20 h-20 rounded-xl flex items-center justify-center text-white text-2xl font-black shrink-0"
            style={{ backgroundColor: primaryColor || "#FF6B00" }}>
            {nom ? nom.charAt(0).toUpperCase() : "🏀"}
          </div>
        )}

        <div className="flex-1 min-w-0">
          {/* Nom + statut */}
          <div className="flex items-center gap-3 mb-1 flex-wrap">
            <h1 className="text-xl font-black text-text-primary-light dark:text-text-primary-dark">{nom}</h1>
            {statutLabel && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-basket text-white font-bold">
                {statutLabel}
              </span>
            )}
          </div>

          {/* Ville */}
          {ville && (
            <p className="text-sm text-text-secondary-light dark:text-text-secondary-dark mb-2">
              📍 {ville}, Bénin
            </p>
          )}

          {/* Arène */}
          {(areneNom || areneLocalisation) && (
            <p className="text-xs text-text-secondary-light dark:text-text-secondary-dark mb-3 flex flex-wrap items-center gap-1">
              <span className="font-semibold text-text-primary-light dark:text-text-primary-dark">🏟️</span>
              <span>{areneNom || "—"}</span>
              {areneLocalisation && (
                isUrl(areneLocalisation) ? (
                  <a href={areneLocalisation} target="_blank" rel="noreferrer"
                    className="text-orange-basket hover:underline flex items-center gap-0.5">
                    · Voir sur la carte →
                  </a>
                ) : (
                  <span>· {areneLocalisation}</span>
                )
              )}
            </p>
          )}

          {/* Compteurs */}
          <div className="flex items-center gap-4 text-xs text-text-secondary-light dark:text-text-secondary-dark">
            <span>
              <span className="text-text-primary-light dark:text-text-primary-dark font-bold text-sm">
                {localFollowers}
              </span>{" "}
              abonné{localFollowers !== 1 ? "s" : ""}
            </span>
            {palmaresCount !== null && (
              <span>
                <span className="text-text-primary-light dark:text-text-primary-dark font-bold text-sm">
                  {palmaresCount}
                </span>{" "}
                titre{palmaresCount !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0 mt-1 sm:mt-0 w-full sm:w-auto">
          <ContactCoach
            coachName="Coach"
            clubName={nom}
            contact={{
              whatsappPhone: coachWhatsapp,
              email: coachEmail,
              instagramUrl: coachInstagram,
              facebookUrl: coachFacebook,
            }}
          />

          {/* Bouton abonnement — visiteur uniquement */}
          {!isCoach && !isAdmin && checked && (
            <button
              onClick={toggleAbonnement}
              disabled={loading}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-60 ${
                isAbonne
                  ? "bg-orange-basket/10 text-orange-basket border border-orange-basket hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 hover:border-red-400"
                  : "bg-orange-basket text-white hover:opacity-90"
              }`}
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : isAbonne ? (
                <>✓ Abonné</>
              ) : (
                <>+ S'abonner</>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
