import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

/**
 * SplashScreen cinématique
 * ─────────────────────────
 * 1. Vidéo plein écran, 100% opacité
 * 2. Logo + texte fade-in après REVEAL_DELAY ms
 * 3. Bouton "Entrer" fade-in après BTN_DELAY ms (ou à la fin de la vidéo)
 * 4. Skip discret en haut à droite dès le départ
 * 5. Quand on entre : overlay slide-up, page révélée par dessous
 */

const SESSION_KEY    = "basketscoop_splash_seen";
const REVEAL_DELAY   = 1200;   // ms avant que le logo apparaisse
const BTN_DELAY      = 2800;   // ms avant que le bouton apparaisse

export default function SplashScreen({
  children,
  videoSrc   = "/videos/merv.mp4",
  onlyOnce   = true,
  targetPath = "/accueil",
}) {
  const alreadySeen =
    onlyOnce && typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem(SESSION_KEY) === "1"
      : false;

  const [visible,      setVisible]      = useState(!alreadySeen);
  const [leaving,      setLeaving]      = useState(false);
  const [showContent,  setShowContent]  = useState(false);
  const [showButton,   setShowButton]   = useState(false);

  const navigate   = useNavigate();
  const videoRef   = useRef(null);
  const reveal1Ref = useRef(null);
  const reveal2Ref = useRef(null);

  useEffect(() => {
    if (!visible) return;

    reveal1Ref.current = setTimeout(() => setShowContent(true), REVEAL_DELAY);
    reveal2Ref.current = setTimeout(() => setShowButton(true),  BTN_DELAY);

    return () => {
      clearTimeout(reveal1Ref.current);
      clearTimeout(reveal2Ref.current);
    };
  }, [visible]);

  function handleEnter() {
    if (leaving) return;
    setLeaving(true);
    if (onlyOnce) sessionStorage.setItem(SESSION_KEY, "1");
    // Laisse la transition se terminer avant de démonter l'overlay
    setTimeout(() => {
      setLeaving(false);
      setVisible(false);
    }, 900);
  }

  function handleSkip() {
    handleEnter();
    // Navigate après la transition
    setTimeout(() => navigate(targetPath), 20);
  }

  // Si déjà vu, rend directement les enfants
  if (!visible) return <>{children}</>;

  return (
    <>
      {/* Page en dessous — prête mais cachée jusqu'à la transition */}
      <div style={{ visibility: leaving ? "visible" : "hidden" }}>
        {children}
      </div>

      {/* ── Overlay splash ─────────────────────────────────────────── */}
      <div
        style={{
          position:   "fixed",
          inset:      0,
          zIndex:     9999,
          overflow:   "hidden",
          background: "#000",
          transform:  leaving ? "translateY(-100%)" : "translateY(0)",
          transition: leaving
            ? "transform 0.85s cubic-bezier(0.76, 0, 0.24, 1)"
            : "none",
        }}
      >

        {/* ── Vidéo plein écran ────────────────────────────────────── */}
        <video
          ref={videoRef}
          src={videoSrc}
          autoPlay
          muted
          playsInline
          onEnded={() => { setShowContent(true); setShowButton(true); }}
          style={{
            position:   "absolute",
            inset:      0,
            width:      "100%",
            height:     "100%",
            objectFit:  "cover",
          }}
        />

        {/* Vignette sombre sur les bords pour lisibilité */}
        <div style={{
          position:   "absolute",
          inset:      0,
          background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.65) 100%)",
          pointerEvents: "none",
        }} />

        {/* Dégradé bas → haut pour le texte */}
        <div style={{
          position:   "absolute",
          bottom:     0,
          left:       0,
          right:      0,
          height:     "55%",
          background: "linear-gradient(to top, rgba(0,0,0,0.80) 0%, transparent 100%)",
          pointerEvents: "none",
        }} />

        {/* ── Bouton Skip (haut droite) ────────────────────────────── */}
        <button
          onClick={handleSkip}
          style={{
            position:    "absolute",
            top:         20,
            right:       20,
            zIndex:      10,
            background:  "rgba(255,255,255,0.12)",
            backdropFilter: "blur(6px)",
            border:      "1px solid rgba(255,255,255,0.2)",
            borderRadius: 999,
            color:       "rgba(255,255,255,0.8)",
            fontSize:    12,
            fontWeight:  600,
            padding:     "6px 16px",
            cursor:      "pointer",
            letterSpacing: "0.05em",
            transition:  "background 0.2s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.22)"}
          onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,0.12)"}
        >
          Passer →
        </button>

        {/* ── Contenu centré (logo + texte) ───────────────────────── */}
        <div
          style={{
            position:      "absolute",
            bottom:        showButton ? "140px" : "80px",
            left:          0,
            right:         0,
            display:       "flex",
            flexDirection: "column",
            alignItems:    "center",
            gap:           12,
            padding:       "0 1.5rem",
            opacity:       showContent ? 1 : 0,
            transform:     showContent ? "translateY(0)" : "translateY(20px)",
            transition:    "opacity 0.8s ease, transform 0.8s ease, bottom 0.5s ease",
            pointerEvents: "none",
          }}
        >
          {/* Logo image */}
          <img
            src="/images/logo/logo-basketscoop-fond-sombre.png"
            alt="BasketScoop"
            style={{
              height:     70,
              width:      "auto",
              objectFit:  "contain",
              filter:     "drop-shadow(0 4px 24px rgba(0,0,0,0.6))",
            }}
            onError={e => {
              // Fallback si logo absent
              e.currentTarget.style.display = "none";
            }}
          />

          {/* Tagline */}
          <p
            style={{
              fontSize:      13,
              color:         "rgba(255,255,255,0.6)",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              textAlign:     "center",
              fontWeight:    500,
            }}
          >
            Le basketball béninois en direct
          </p>
        </div>

        {/* ── Bouton Entrer ────────────────────────────────────────── */}
        <div
          style={{
            position:  "absolute",
            bottom:    48,
            left:      0,
            right:     0,
            display:   "flex",
            justifyContent: "center",
            opacity:   showButton ? 1 : 0,
            transform: showButton ? "translateY(0)" : "translateY(16px)",
            transition:"opacity 0.7s ease, transform 0.7s ease",
          }}
        >
          <button
            onClick={handleEnter}
            style={{
              padding:       "14px 48px",
              borderRadius:  999,
              background:    "#ff6b35",
              color:         "white",
              border:        "none",
              fontSize:      16,
              fontWeight:    700,
              cursor:        "pointer",
              letterSpacing: "0.03em",
              boxShadow:     "0 8px 32px rgba(255,107,53,0.45)",
              transition:    "transform 0.18s, box-shadow 0.18s",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform  = "scale(1.05)";
              e.currentTarget.style.boxShadow  = "0 12px 40px rgba(255,107,53,0.6)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform  = "scale(1)";
              e.currentTarget.style.boxShadow  = "0 8px 32px rgba(255,107,53,0.45)";
            }}
          >
            Entrer dans l'univers →
          </button>
        </div>

        {/* ── Bande couleurs Bénin (bas) ───────────────────────────── */}
        <div
          style={{
            position: "absolute",
            bottom:   0,
            left:     0,
            right:    0,
            height:   3,
            display:  "flex",
          }}
        >
          <div style={{ flex: 1, background: "#008751" }} />
          <div style={{ flex: 1, background: "#FCD116" }} />
          <div style={{ flex: 1, background: "#E8112D" }} />
        </div>
      </div>
    </>
  );
}
