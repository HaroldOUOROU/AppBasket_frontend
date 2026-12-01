import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { clubsApi, publicationsApi } from "../../../services/api";

/* Publications fictives affichées quand l'utilisateur n'est pas connecté */
export const MOCK_PUBS = [
  {
    id: "m1",
    type: "Résultat",
    titre: "Victoire 78-65 face à ASC Cotonou",
    contenu:
      "Belle performance collective des joueurs de l'AS Héritier 2A2B lors de ce derby cotonois.",
  },
  {
    id: "m2",
    type: "Événement",
    titre: "Tournoi National U18 — inscriptions ouvertes",
    contenu:
      "La FBBÉNIN lance les inscriptions pour le tournoi national des moins de 18 ans, prévu à Porto-Novo.",
  },
  {
    id: "m3",
    type: "Actualités",
    titre: "Renaissance BC signe un nouveau meneur",
    contenu:
      "Le club annonce l'arrivée d'un meneur de jeu expérimenté pour renforcer son effectif cette saison.",
  },
];

/**
 * Toute la logique de la page d'accueil, partagée par les variantes
 * graphiques : chargement des données, recherche globale, état de session.
 * Les variantes ne s'occupent que du rendu.
 */
export function useAccueil() {
  const navigate = useNavigate();
  const [sectionClubs, setSectionClubs] = useState([]);
  const [publications, setPublications] = useState([]);
  const [loading, setLoading] = useState(true);

  // ── Recherche globale ──────────────────────────────────────────
  const [search, setSearch] = useState("");
  const [resultats, setResultats] = useState(null); // null = pas encore cherché
  const [searching, setSearching] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const searchRef = useRef(null);
  const debounceRef = useRef(null);

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  })();
  const isConnected = !!user;

  // Fermer le dropdown si clic en dehors
  useEffect(() => {
    function handler(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setDropOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    Promise.all([
      clubsApi.list({ ordering: "-created_at" }),
      publicationsApi.list({ ordering: "-created_at" }),
    ])
      .then(([clubsData, pubsData]) => {
        setSectionClubs((clubsData.results ?? clubsData).slice(0, 4));
        setPublications((pubsData.results ?? pubsData).slice(0, 3));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Recherche live avec debounce 350ms
  function handleSearchChange(e) {
    const val = e.target.value;
    setSearch(val);
    clearTimeout(debounceRef.current);

    if (!val.trim()) {
      setResultats(null);
      setDropOpen(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      setDropOpen(true);
      try {
        const [clubsData, pubsData] = await Promise.all([
          clubsApi.list({ search: val.trim() }),
          publicationsApi.list({ search: val.trim() }),
        ]);
        setResultats({
          clubs: (clubsData.results ?? clubsData).slice(0, 4),
          publications: (pubsData.results ?? pubsData).slice(0, 3),
        });
      } catch {
        setResultats({ clubs: [], publications: [] });
      } finally {
        setSearching(false);
      }
    }, 350);
  }

  function handleSelectClub(club) {
    setSearch("");
    setDropOpen(false);
    navigate(`/clubs/${club.id}`);
  }

  function handleSelectPub(pub) {
    setSearch("");
    setDropOpen(false);
    navigate(`/publications/${pub.id}`);
  }

  function handleSearch(e) {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/clubs?search=${encodeURIComponent(search.trim())}`);
      setDropOpen(false);
    }
  }

  const aucunResultat =
    resultats &&
    resultats.clubs.length === 0 &&
    resultats.publications.length === 0;

  /* Publications réelles si connecté, fictives sinon */
  const pubsAffichees = isConnected ? publications : MOCK_PUBS;
  const filVide = isConnected && publications.length === 0;

  return {
    navigate,
    sectionClubs,
    pubsAffichees,
    filVide,
    loading,
    search,
    resultats,
    searching,
    dropOpen,
    setDropOpen,
    searchRef,
    isConnected,
    aucunResultat,
    handleSearchChange,
    handleSelectClub,
    handleSelectPub,
    handleSearch,
  };
}
