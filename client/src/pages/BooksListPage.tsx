import { useEffect, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router-dom";
import {
  deleteBook,
  fetchBooks,
  updateBook,
  type Book,
  type BooksListResponse,
  type BookStatus,
} from "../api/books";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EditIcon, HeartIcon, TrashIcon } from "../components/BookIcon";
import type { AppLayoutContext } from "../components/AppLayout";

const STATUS_LABELS: Record<BookStatus, string> = {
  TO_READ: "To Read",
  READING: "Reading",
  COMPLETED: "Completed",
};

const SORT_OPTIONS = [
  { value: "createdAt:desc", label: "Newest" },
  { value: "createdAt:asc", label: "Oldest" },
  { value: "title:asc", label: "A–Z" },
  { value: "rating:desc", label: "Top Rated" },
];

export function BooksListPage() {
  const [searchParams] = useSearchParams();
  const { setLibraryMeta } = useOutletContext<AppLayoutContext>();

  const favoriteOnly = searchParams.get("favorite") === "true";
  const statusParam = (searchParams.get("status") || "") as BookStatus | "";
  const genreParam = searchParams.get("genre") || "";

  const [response, setResponse] = useState<BooksListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [sortOption, setSortOption] = useState("createdAt:desc");
  const filterKey = `${favoriteOnly}-${statusParam}-${genreParam}`;
  const [pageState, setPageState] = useState({ key: filterKey, page: 1 });
  const page = pageState.key === filterKey ? pageState.page : 1;

  function setPage(next: number | ((p: number) => number)) {
    setPageState((prev) => {
      const current = prev.key === filterKey ? prev.page : 1;
      const value = typeof next === "function" ? next(current) : next;
      return { key: filterKey, page: value };
    });
  }

  const [bookToDelete, setBookToDelete] = useState<Book | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [sortBy, order] = sortOption.split(":") as [
    "createdAt" | "title" | "rating",
    "asc" | "desc",
  ];

  async function loadBooks() {
    setLoading(true);
    setError("");
    try {
      const data = await fetchBooks({
        page,
        limit: 8,
        search: search.trim() || undefined,
        status: statusParam || undefined,
        genre: genreParam || undefined,
        favorite: favoriteOnly || undefined,
        sortBy,
        order,
      });
      setResponse(data);
      setLibraryMeta({ counts: data.counts, genres: data.genres });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load books");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBooks();
    }, 150);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, statusParam, genreParam, favoriteOnly, search, sortOption]);

  async function handleToggleFavorite(book: Book) {
    const nextFav = !book.isFavorite;

    setResponse((prev) => {
      if (!prev) return prev;
      const updatedBooks =
        favoriteOnly && !nextFav
          ? prev.data.filter((b) => b.id !== book.id)
          : prev.data.map((b) => (b.id === book.id ? { ...b, isFavorite: nextFav } : b));
      const nextCounts = {
        ...prev.counts,
        favorites: Math.max(0, prev.counts.favorites + (nextFav ? 1 : -1)),
      };
      setLibraryMeta({ counts: nextCounts, genres: prev.genres });
      return { ...prev, data: updatedBooks, counts: nextCounts };
    });

    try {
      await updateBook(book.id, { isFavorite: nextFav });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update favorite");
      await loadBooks();
    }
  }

  async function handleConfirmDelete() {
    if (!bookToDelete) return;
    setDeleting(true);
    try {
      await deleteBook(bookToDelete.id);
      setBookToDelete(null);
      await loadBooks();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete book");
    } finally {
      setDeleting(false);
    }
  }

  const books = response?.data ?? [];
  const pagination = response?.pagination ?? { page: 1, limit: 8, total: 0, totalPages: 1 };

  const heading = favoriteOnly
    ? "Favorites"
    : statusParam
      ? STATUS_LABELS[statusParam]
      : genreParam
        ? genreParam
        : "All Books";

  return (
    <main className="catalog-main">
      {/* Top Bar: Search + Segmented Sort Pills */}
      <div className="catalog-topbar">
        <div className="catalog-topbar-left">
          <h1 className="catalog-heading">{heading}</h1>
          <input
            type="search"
            className="catalog-search"
            placeholder="Search title, author, or genre..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="sort-pills" role="group" aria-label="Sort books">
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`sort-pill ${sortOption === opt.value ? "active" : ""}`}
              onClick={() => {
                setSortOption(opt.value);
                setPage(1);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="center-message">Loading books...</div>
      ) : books.length === 0 ? (
        <div className="center-message">
          <p>{favoriteOnly ? "No favorite books yet." : "No books found."}</p>
          <br />
          {!favoriteOnly && (
            <Link to="/books/new" className="btn btn-primary">
              + Add your first book
            </Link>
          )}
        </div>
      ) : (
        <>
          <div className="book-grid">
            {books.map((book) => (
              <article key={book.id} className="book-card">
                <Link to={`/books/${book.id}`}>
                  {book.coverUrl ? (
                    <img src={book.coverUrl} alt={book.title} className="book-cover" />
                  ) : (
                    <div className="book-cover-placeholder">📚</div>
                  )}
                </Link>

                <div className="book-card-body">
                  <Link to={`/books/${book.id}`} className="book-title" title={book.title}>
                    {book.title}
                  </Link>
                  <div className="book-author">{book.author}</div>

                  <div className="book-meta">
                    <span className="genre-tag">{book.genre}</span>
                    {book.rating && <span className="rating">★ {book.rating}</span>}
                  </div>

                  <div className="book-card-footer">
                    <span className={`status-badge status-${book.status}`}>
                      {STATUS_LABELS[book.status]}
                    </span>
                    <div className="book-card-actions">
                      <button
                        type="button"
                        className={`icon-btn heart-btn ${book.isFavorite ? "favorited" : ""}`}
                        title={book.isFavorite ? "Remove from favorites" : "Add to favorites"}
                        onClick={() => handleToggleFavorite(book)}
                      >
                        <HeartIcon size={15} filled={book.isFavorite} />
                      </button>
                      <Link to={`/books/${book.id}/edit`} className="icon-btn" title="Edit">
                        <EditIcon size={15} />
                      </Link>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="Delete"
                        onClick={() => setBookToDelete(book)}
                      >
                        <TrashIcon size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn btn-secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span className="muted">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                className="btn btn-secondary"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(bookToDelete)}
        title="Delete Book"
        message={`Are you sure you want to delete "${bookToDelete?.title}"? This action cannot be undone.`}
        loading={deleting}
        onCancel={() => setBookToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </main>
  );
}
