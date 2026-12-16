import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { PublishedEventCard } from "../components/event/EventCard";
import { longDay } from "../components/event/eventFormat";
import { XIcon } from "../components/icons";
import BrandPreloader from "../components/layout/BrandPreloader";
import useMinimumLoadingDuration from "../components/layout/useMinimumLoadingDuration";
import SiteFooter from "../components/layout/SiteFooter";
import SiteHeader from "../components/layout/SiteHeader";
import {
  CATALOGUE_PAGE_SIZE,
  getCatalogue,
  getCategories,
} from "../services/evenements";
import "./CataloguePage.css";

const MESSAGES = {
  network:
    "Impossible de charger les événements. Vérifiez votre connexion internet puis réessayez.",
  server: "Impossible de charger les événements. Réessayez plus tard.",
  pageNotFound: "Cette page du catalogue n'existe pas.",
  categories: "Impossible de charger les catégories.",
};

/** Numéro de page lu dans l'URL : entier positif, 1 par défaut. */
function readPage(value) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

function countLabel(count) {
  if (count === 0) return "Aucun événement";
  return count > 1 ? `${count} événements` : "1 événement";
}

/**
 * Catalogue public des événements (US04) : /evenements, sans connexion.
 *
 * La recherche (?recherche=), la catégorie (?categorie=), la date (?date=)
 * et la page (?page=) sont dans l'URL. Changer de filtre revient à la page 1.
 */
export default function CataloguePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const recherche = searchParams.get("recherche") ?? "";
  const categorie = searchParams.get("categorie") ?? "";
  const selectedDate = searchParams.get("date") ?? "";
  const page = readPage(searchParams.get("page"));
  // Jour choisi depuis l'accueil (« Voir tous les événements du jeudi »).
  const du = searchParams.get("du") ?? "";
  const au = searchParams.get("au") ?? "";
  const titleRef = useRef(null);

  const [attempt, setAttempt] = useState(0);
  const requestKey = JSON.stringify([
    categorie,
    recherche,
    selectedDate,
    du,
    au,
    page,
    attempt,
  ]);
  const [result, setResult] = useState({ key: null, data: null, error: null });

  const [categoriesAttempt, setCategoriesAttempt] = useState(0);
  const [categoriesResult, setCategoriesResult] = useState({
    attempt: -1,
    data: [],
    error: null,
  });

  useEffect(() => {
    document.title = "Événements · Synapse";
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const key = JSON.stringify([
      categorie,
      recherche,
      selectedDate,
      du,
      au,
      page,
      attempt,
    ]);
    getCatalogue(
      { categorie, recherche, date: selectedDate, du, au, page },
      { signal: controller.signal },
    )
      .then((data) => setResult({ key, data, error: null }))
      .catch((error) => {
        if (error?.name !== "AbortError") setResult({ key, data: null, error });
      });
    return () => controller.abort();
  }, [categorie, recherche, selectedDate, du, au, page, attempt]);

  useEffect(() => {
    const controller = new AbortController();
    getCategories({ signal: controller.signal })
      .then((data) =>
        setCategoriesResult({
          attempt: categoriesAttempt,
          data: Array.isArray(data) ? data : [],
          error: null,
        }),
      )
      .catch((error) => {
        if (error?.name !== "AbortError")
          setCategoriesResult({ attempt: categoriesAttempt, data: [], error });
      });
    return () => controller.abort();
  }, [categoriesAttempt]);

  /** Met à jour l'URL ; un changement de filtre revient à la page 1. */
  function updateParams(changes) {
    const next = new URLSearchParams(searchParams);
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, String(value));
      else next.delete(name);
    }
    if (!("page" in changes)) next.delete("page");
    setSearchParams(next);
  }

  function handleSearch(event) {
    event.preventDefault();
    const value = new FormData(event.currentTarget).get("recherche");
    updateParams({ recherche: String(value ?? "").trim() });
  }

  function goToPage(number) {
    updateParams({ page: number > 1 ? number : "" });
    titleRef.current?.focus();
  }

  const requestLoading = result.key !== requestKey;
  const minimumInitialLoading = useMinimumLoadingDuration(result.key === null);
  const loading = requestLoading || minimumInitialLoading;
  const error = loading ? null : result.error;
  const data = loading ? null : result.data;
  const events = data?.results ?? [];
  const count = data?.count ?? 0;
  const totalPages = Math.max(1, Math.ceil(count / CATALOGUE_PAGE_SIZE));
  const hasFilters = Boolean(recherche || categorie || selectedDate || du || au);

  const categories = categoriesResult.data;

  let errorMessage = MESSAGES.server;
  if (error?.status === 404 && page > 1) errorMessage = MESSAGES.pageNotFound;
  else if (error?.isNetworkError) errorMessage = MESSAGES.network;

  return (
    <div className="page">
      <SiteHeader />
      <main className="catalogue">
        <h1 ref={titleRef} className="catalogue__title" tabIndex={-1}>
          Événements
        </h1>

        <form
          key={recherche}
          className="catalogue__filters"
          role="search"
          onSubmit={handleSearch}
        >
          {/* Ligne 1 : barre de recherche pleine largeur sans le lieu */}
          <div className="catalogue__search-row">
            <label className="visually-hidden" htmlFor="catalogue-recherche">
              Rechercher un événement
            </label>
            <input
              id="catalogue-recherche"
              name="recherche"
              type="search"
              className="catalogue__input"
              defaultValue={recherche}
              placeholder="Rechercher un événement..."
            />
          </div>

          {/* Ligne 2 : Catégorie à gauche + Date (jj/mm/aaaa) à droite */}
          <div className="catalogue__filter-row">
            <div className="catalogue__select-wrapper">
              <label className="visually-hidden" htmlFor="catalogue-categorie">
                Catégorie
              </label>
              <select
                id="catalogue-categorie"
                className="catalogue__select"
                value={categorie}
                onChange={(e) => updateParams({ categorie: e.target.value })}
              >
                <option value="">Catégorie</option>
                {categories.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.nom}
                  </option>
                ))}
              </select>
            </div>

            <div className="catalogue__date-wrapper">
              <label className="visually-hidden" htmlFor="catalogue-date">
                Date de l'événement
              </label>
              <input
                id="catalogue-date"
                type="date"
                className="catalogue__date-input"
                value={selectedDate}
                onChange={(e) =>
                  updateParams({
                    date: e.target.value,
                    du: "",
                    au: "",
                  })
                }
              />
            </div>
          </div>

          {categoriesResult.error && (
            <div className="catalogue__alert" role="alert">
              <p>Erreur : {MESSAGES.categories}</p>
              <button
                type="button"
                className="catalogue__button"
                onClick={() => setCategoriesAttempt((value) => value + 1)}
              >
                Réessayer
              </button>
            </div>
          )}
        </form>

        {(du || au) && (
          <p className="catalogue__day-filter">
            <span>
              {du && du === au
                ? `Événements du ${longDay(`${du}T12:00:00`).toLowerCase()}`
                : `Événements du ${du || "…"} au ${au || "…"}`}
            </span>
            <button
              type="button"
              className="catalogue__day-clear"
              onClick={() => updateParams({ du: "", au: "" })}
            >
              <XIcon />
              <span className="visually-hidden">Retirer le filtre de date</span>
            </button>
          </p>
        )}

        {loading ? (
          <BrandPreloader
            className="brand-preloader--page"
            label="Chargement des événements…"
          />
        ) : (
          <p className="catalogue__status" role="status">
            {data && countLabel(count)}
          </p>
        )}

        {error && (
          <div className="catalogue__alert" role="alert">
            <p>Erreur : {errorMessage}</p>
            {error.status === 404 && page > 1 ? (
              <button
                type="button"
                className="catalogue__button"
                onClick={() => goToPage(1)}
              >
                Revenir à la première page
              </button>
            ) : (
              <button
                type="button"
                className="catalogue__button"
                onClick={() => setAttempt((value) => value + 1)}
              >
                Réessayer
              </button>
            )}
          </div>
        )}

        {data && events.length === 0 && (
          <div className="catalogue__empty">
            <p>
              {hasFilters
                ? "Aucun événement ne correspond à votre recherche."
                : "Aucun événement à venir pour le moment."}
            </p>
            {hasFilters && (
              <Link className="catalogue__reset" to="/evenements">
                Afficher tous les événements
              </Link>
            )}
          </div>
        )}

        {events.length > 0 && (
          <ul className="catalogue__grid">
            {events.map((evenement) => (
              <li key={evenement.id}>
                <PublishedEventCard evenement={evenement} headingLevel={2} />
              </li>
            ))}
          </ul>
        )}

        {data && totalPages > 1 && (
          <nav className="catalogue__pagination" aria-label="Pagination">
            <button
              type="button"
              className="catalogue__page-button"
              disabled={page <= 1}
              onClick={() => goToPage(page - 1)}
            >
              <span aria-hidden="true">← </span>Page précédente
            </button>
            <p className="catalogue__page">
              Page {page} sur {totalPages}
            </p>
            <button
              type="button"
              className="catalogue__page-button"
              disabled={page >= totalPages}
              onClick={() => goToPage(page + 1)}
            >
              Page suivante<span aria-hidden="true"> →</span>
            </button>
          </nav>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}