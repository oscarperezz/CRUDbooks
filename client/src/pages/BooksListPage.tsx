import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  deleteBook,
  fetchBooks,
  type Book,
  type BooksListResponse,
  type BookStatus,
} from "../api/books";
import { ConfirmDialog } from "../components/ConfirmDialog";

const STATUS_LABELS: Record<BookStatus, string> = {
  TO_READ: "To Read",
  READING: "Reading",
  COMPLETED: "Completed",
};

export function BooksListPage() {
  const [response, setResponse] = useState<BooksListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [status, setStatus] = useState<BookStatus | "">("");
  const [genre, setGenre] = useState("");
  const [search, setSearch] = useState("");
  const [sortOption, setSortOption] = useState("createdAt:desc");
  const [page, setPage] = useState(1);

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
        status: status || undefined,
        genre: genre || undefined,
        sortBy,
        order,
      });
      setResponse(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load books");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadBooks();
    }, 200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, status, genre, search, sortOption]);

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
  const counts = response?.counts ?? { all: 0, TO_READ: 0, READING: 0, COMPLETED: 0 };
  const pagination = response?.pagination ?? { page: 1, limit: 8, total: 0, totalPages: 1 };
  const genres = response?.genres ?? [];

  return (
    <main className="container">
      {/* Status Tabs */}
      <div className="tabs">
        <button
          className={`tab ${status === "" ? "active" : ""}`}
          onClick={() => {
            setStatus("");
            setPage(1);
          }}
        >
          All Books <span className="tab-count">{counts.all}</span>
        </button>
        {(["TO_READ", "READING", "COMPLETED"] as BookStatus[]).map((s) => (
          <button
            key={s}
            className={`tab ${status === s ? "active" : ""}`}
            onClick={() => {
              setStatus(s);
              setPage(1);
            }}
          >
            {STATUS_LABELS[s]} <span className="tab-count">{counts[s]}</span>
          </button>
        ))}
      </div>

      {/* Search, Genre Filter & Sort */}
      <div className="toolbar">
        <input
          type="search"
          placeholder="Search title, author, or genre..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />

        <select
          value={genre}
          onChange={(e) => {
            setGenre(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select
          value={sortOption}
          onChange={(e) => {
            setSortOption(e.target.value);
            setPage(1);
          }}
        >
          <option value="createdAt:desc">Sort: Newest First</option>
          <option value="createdAt:asc">Sort: Oldest First</option>
          <option value="title:asc">Sort: Title (A-Z)</option>
          <option value="rating:desc">Sort: Highest Rated</option>
        </select>
      </div>

      {error && <div className="alert-error">{error}</div>}

      {loading ? (
        <div className="center-message">Loading books...</div>
      ) : books.length === 0 ? (
        <div className="center-message">
          <p>No books found.</p>
          <br />
          <Link to="/books/new" className="btn btn-primary">
            + Add your first book
          </Link>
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
                    <div>
                      <Link to={`/books/${book.id}/edit`} className="icon-btn" title="Edit">
                        ✏️
                      </Link>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="Delete"
                        onClick={() => setBookToDelete(book)}
                      >
                        🗑️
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
