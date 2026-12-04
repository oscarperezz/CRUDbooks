import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteBook, fetchBook, updateBook, type Book, type BookStatus } from "../api/books";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { EditIcon, HeartIcon, TrashIcon } from "../components/BookIcon";

const STATUS_LABELS: Record<BookStatus, string> = {
  TO_READ: "To Read",
  READING: "Reading",
  COMPLETED: "Completed",
};

export function BookDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    fetchBook(id)
      .then(setBook)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load book"))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleToggleFavorite() {
    if (!book) return;
    const nextFav = !book.isFavorite;
    setBook({ ...book, isFavorite: nextFav });
    try {
      await updateBook(book.id, { isFavorite: nextFav });
    } catch (err) {
      setBook(book);
      setError(err instanceof Error ? err.message : "Failed to update favorite");
    }
  }

  async function handleDelete() {
    if (!id) return;
    setDeleting(true);
    try {
      await deleteBook(id);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete book");
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <div className="center-message">Loading book details...</div>;
  if (error) {
    return (
      <main className="container">
        <div className="alert-error">{error}</div>
        <Link to="/" className="btn btn-secondary">
          ← Back to MyBooks
        </Link>
      </main>
    );
  }
  if (!book) return null;

  return (
    <main className="container">
      <div style={{ marginBottom: "1rem" }}>
        <Link to="/" className="btn btn-secondary">
          ← Back to MyBooks
        </Link>
      </div>

      <div className="panel-card">
        <div className="detail-layout">
          <div>
            {book.coverUrl ? (
              <img
                src={book.coverUrl}
                alt={book.title}
                className="book-cover"
                style={{ borderRadius: 10 }}
              />
            ) : (
              <div className="book-cover-placeholder" style={{ borderRadius: 10 }}>
                📚
              </div>
            )}
          </div>

          <div className="detail-info">
            <h1>{book.title}</h1>
            <p className="muted">by {book.author}</p>

            <div
              style={{ display: "flex", gap: "0.75rem", alignItems: "center", flexWrap: "wrap" }}
            >
              <span className={`status-badge status-${book.status}`}>
                {STATUS_LABELS[book.status]}
              </span>
              <span className="genre-tag">{book.genre}</span>
              {book.rating && <span className="rating">★ {book.rating} / 5</span>}
            </div>

            <p className="detail-description">{book.description || "No description provided."}</p>

            <p className="muted" style={{ fontSize: "0.8rem" }}>
              Added on {new Date(book.createdAt).toLocaleDateString()}
            </p>

            <div
              className="form-actions"
              style={{ justifyContent: "flex-start", marginTop: "auto" }}
            >
              <button
                type="button"
                className={`btn btn-secondary heart-btn ${book.isFavorite ? "favorited" : ""}`}
                onClick={handleToggleFavorite}
              >
                <HeartIcon size={16} filled={book.isFavorite} />
                <span>{book.isFavorite ? "Favorited" : "Favorite"}</span>
              </button>
              <Link
                to={`/books/${book.id}/edit`}
                className="btn btn-secondary"
                title="Edit book"
                aria-label="Edit book"
              >
                <EditIcon size={16} />
              </Link>
              <button
                type="button"
                className="btn btn-secondary icon-btn danger"
                style={{ padding: "0.5rem 0.95rem", border: "1px solid var(--border)" }}
                onClick={() => setConfirmOpen(true)}
                title="Delete book"
                aria-label="Delete book"
              >
                <TrashIcon size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Book"
        message={`Are you sure you want to delete "${book.title}"?`}
        loading={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
      />
    </main>
  );
}
