import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createBook, fetchBook, updateBook, type BookStatus } from "../api/books";

const DEFAULT_GENRES = [
  "Fiction",
  "Fantasy",
  "Sci-Fi",
  "Mystery",
  "Thriller",
  "Romance",
  "Non-Fiction",
  "Biography",
  "History",
  "Self-Help",
  "Philosophy",
  "Other",
];

export function BookFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [genre, setGenre] = useState("Fiction");
  const [status, setStatus] = useState<BookStatus>("TO_READ");
  const [rating, setRating] = useState<number | null>(null);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [coverUrl, setCoverUrl] = useState("");
  const [coverError, setCoverError] = useState(false);
  const [description, setDescription] = useState("");

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!id) return;
    fetchBook(id)
      .then((book) => {
        setTitle(book.title);
        setAuthor(book.author);
        setGenre(book.genre);
        setStatus(book.status);
        setRating(book.rating ?? null);
        setCoverUrl(book.coverUrl || "");
        setCoverError(false);
        setDescription(book.description || "");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load book"))
      .finally(() => setLoading(false));
  }, [id]);

  const genreOptions = DEFAULT_GENRES.includes(genre) ? DEFAULT_GENRES : [genre, ...DEFAULT_GENRES];

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (!title.trim()) errors.title = "Title is required.";
    if (!author.trim()) errors.author = "Author is required.";
    if (!genre.trim()) errors.genre = "Genre is required.";
    if (rating !== null && (rating < 1 || rating > 5)) {
      errors.rating = "Rating must be between 1 and 5.";
    }
    if (coverUrl.trim()) {
      try {
        new URL(coverUrl.trim());
      } catch {
        errors.coverUrl = "Please enter a valid URL (e.g. https://...).";
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        author: author.trim(),
        genre: genre.trim(),
        status,
        rating,
        coverUrl: coverUrl.trim() || null,
        description: description.trim() || null,
      };

      if (isEdit && id) {
        await updateBook(id, payload);
        navigate(`/books/${id}`);
      } else {
        const created = await createBook(payload);
        navigate(`/books/${created.id}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save book");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="center-message">Loading book...</div>;

  const trimmedCover = coverUrl.trim();
  const showImagePreview = Boolean(trimmedCover) && !coverError;
  const activeStars = hoverRating ?? rating ?? 0;

  return (
    <main className="container">
      <div className="panel-card book-form-card">
        <h1 className="book-form-title">{isEdit ? "Edit Book" : "Add a New Book"}</h1>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form" noValidate>
          <div className="book-form-layout">
            {/* Left column: form inputs */}
            <div className="book-form-fields">
              <label>
                Title *
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Dune"
                />
                {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
              </label>

              <label>
                Author *
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Frank Herbert"
                />
                {fieldErrors.author && <span className="field-error">{fieldErrors.author}</span>}
              </label>

              <div className="form-grid">
                <label>
                  Genre
                  <select value={genre} onChange={(e) => setGenre(e.target.value)}>
                    {genreOptions.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.genre && <span className="field-error">{fieldErrors.genre}</span>}
                </label>

                <label>
                  Reading Status
                  <select value={status} onChange={(e) => setStatus(e.target.value as BookStatus)}>
                    <option value="TO_READ">To Read</option>
                    <option value="READING">Reading</option>
                    <option value="COMPLETED">Completed</option>
                  </select>
                </label>
              </div>

              <div className="rating-field">
                <span className="field-label">Rating (optional)</span>
                <div
                  className="star-rating"
                  onMouseLeave={() => setHoverRating(null)}
                  role="group"
                  aria-label="Rating"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      className={`star-btn ${star <= activeStars ? "filled" : ""}`}
                      onMouseEnter={() => setHoverRating(star)}
                      onClick={() => setRating(rating === star ? null : star)}
                      aria-label={`Rate ${star} out of 5`}
                    >
                      {star <= activeStars ? "★" : "☆"}
                    </button>
                  ))}
                  {rating !== null && (
                    <button type="button" className="star-clear" onClick={() => setRating(null)}>
                      Clear
                    </button>
                  )}
                </div>
                {fieldErrors.rating && <span className="field-error">{fieldErrors.rating}</span>}
              </div>

              <label>
                Cover Image URL (optional)
                <input
                  type="url"
                  value={coverUrl}
                  onChange={(e) => {
                    setCoverUrl(e.target.value);
                    setCoverError(false);
                  }}
                  placeholder="https://covers.openlibrary.org/..."
                />
                {fieldErrors.coverUrl && (
                  <span className="field-error">{fieldErrors.coverUrl}</span>
                )}
              </label>

              <label>
                Description / Notes (optional)
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short summary or your personal thoughts about this book..."
                />
              </label>
            </div>

            {/* Right column: live cover preview */}
            <div className="cover-preview-col">
              <span className="field-label">Cover Preview</span>
              <div className="cover-preview-box">
                {showImagePreview ? (
                  <img
                    src={trimmedCover}
                    alt={title || "Book cover preview"}
                    className="cover-preview-img"
                    onError={() => setCoverError(true)}
                  />
                ) : (
                  <div className="generated-cover">
                    <div className="generated-cover-spine" />
                    <div className="generated-cover-content">
                      <div className="generated-cover-title">{title.trim() || "Book Title"}</div>
                      <div className="generated-cover-author">{author.trim() || "Author Name"}</div>
                    </div>
                  </div>
                )}
              </div>
              <p className="cover-preview-hint">
                {coverError
                  ? "Could not load image from that URL. Showing generated cover."
                  : "Leave the cover URL empty to use a generated cover."}
              </p>
            </div>
          </div>

          <div className="book-form-footer">
            <Link to={isEdit && id ? `/books/${id}` : "/"} className="btn btn-secondary">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Saving..." : isEdit ? "Save Changes" : "Add Book"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
