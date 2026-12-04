import { useCallback, useEffect, useState } from "react";
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { fetchBooks, type BookStatus } from "../api/books";
import { useAuth } from "../hooks/useAuth";
import { BookIcon, GridIcon, HeartIcon, LogOutIcon, PlusIcon } from "./BookIcon";

export interface LibraryMeta {
  counts: {
    all: number;
    favorites: number;
    TO_READ: number;
    READING: number;
    COMPLETED: number;
  };
  genres: string[];
}

export interface AppLayoutContext {
  setLibraryMeta: (meta: LibraryMeta) => void;
}

const DEFAULT_META: LibraryMeta = {
  counts: { all: 0, favorites: 0, TO_READ: 0, READING: 0, COMPLETED: 0 },
  genres: [],
};

const STATUS_ITEMS: { key: BookStatus; label: string; dotClass: string }[] = [
  { key: "TO_READ", label: "To Read", dotClass: "dot-gray" },
  { key: "READING", label: "Reading", dotClass: "dot-yellow" },
  { key: "COMPLETED", label: "Completed", dotClass: "dot-green" },
];

export function AppLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [meta, setMeta] = useState<LibraryMeta>(DEFAULT_META);

  const isCatalog = location.pathname === "/";
  const activeFavorite = isCatalog && searchParams.get("favorite") === "true";
  const activeStatus = isCatalog ? searchParams.get("status") || "" : "";
  const activeGenre = isCatalog ? searchParams.get("genre") || "" : "";
  const isAllActive = isCatalog && !activeFavorite && !activeStatus && !activeGenre;

  const setLibraryMeta = useCallback((next: LibraryMeta) => {
    setMeta(next);
  }, []);

  useEffect(() => {
    if (!isCatalog) {
      fetchBooks({ limit: 1 })
        .then((res) => setMeta({ counts: res.counts, genres: res.genres }))
        .catch(() => {});
    }
  }, [isCatalog]);

  function goWithParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
    }
    const qs = next.toString();
    navigate(qs ? `/?${qs}` : "/");
  }

  async function handleSignOut() {
    await signOut();
    navigate("/signin");
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <div className="sidebar-top">
          <Link to="/" className="sidebar-brand">
            <BookIcon size={21} />
            <span>MyBooks</span>
          </Link>

          <Link to="/books/new" className="btn btn-primary sidebar-add-btn">
            <PlusIcon size={16} />
            <span>Add Book</span>
          </Link>

          <div className="sidebar-section">
            <span className="sidebar-section-label">Explore</span>
            <button
              type="button"
              className={`sidebar-item ${isAllActive ? "active" : ""}`}
              onClick={() => goWithParams({})}
            >
              <span className="sidebar-item-left">
                <GridIcon size={15} />
                <span>All Books</span>
              </span>
              <span className="sidebar-count">{meta.counts.all}</span>
            </button>

            <button
              type="button"
              className={`sidebar-item ${activeFavorite ? "active" : ""}`}
              onClick={() => goWithParams({ favorite: "true" })}
            >
              <span className="sidebar-item-left">
                <HeartIcon size={15} filled={activeFavorite} />
                <span>Favorites</span>
              </span>
              <span className="sidebar-count">{meta.counts.favorites}</span>
            </button>
          </div>

          <div className="sidebar-section">
            <span className="sidebar-section-label">Status</span>
            {STATUS_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                className={`sidebar-item ${activeStatus === item.key ? "active" : ""}`}
                onClick={() => goWithParams({ status: item.key })}
              >
                <span className="sidebar-item-left">
                  <span className={`status-dot ${item.dotClass}`} />
                  <span>{item.label}</span>
                </span>
                <span className="sidebar-count">{meta.counts[item.key]}</span>
              </button>
            ))}
          </div>

          {meta.genres.length > 0 && (
            <div className="sidebar-section">
              <span className="sidebar-section-label">Genres</span>
              {meta.genres.map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`sidebar-item ${activeGenre === g ? "active" : ""}`}
                  onClick={() => goWithParams({ genre: activeGenre === g ? null : g })}
                >
                  <span className="sidebar-item-left">
                    <span className="status-dot dot-neutral" />
                    <span>{g}</span>
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {user && (
          <div className="sidebar-footer">
            <div className="sidebar-user" title={user.email || ""}>
              <span className="sidebar-avatar">
                {(user.name || user.email || "U")[0].toUpperCase()}
              </span>
              <span className="sidebar-username">{user.name || user.email}</span>
            </div>
            <button
              type="button"
              className="sidebar-signout"
              onClick={handleSignOut}
              title="Sign out"
            >
              <LogOutIcon size={16} />
            </button>
          </div>
        )}
      </aside>

      <div className="app-main">
        <Outlet context={{ setLibraryMeta } satisfies AppLayoutContext} />
      </div>
    </div>
  );
}
