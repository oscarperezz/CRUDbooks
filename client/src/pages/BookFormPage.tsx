import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createBook, fetchBook, updateBook, type BookStatus } from "../api/books";

export function BookFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [genre, setGenre] = useState("Fantasy");
  const [status, setStatus] = useState<BookStatus>("TO_READ");
  const [rating, setRating] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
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
        setRating(book.rating ? String(book.rating) : "");
        setCoverUrl(book.coverUrl || "");
        setDescription(book.description || "");
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load book"))
      .finally(() => setLoading(false));
  }, [id]);

  function validate(): boolean {
    const errors: Record<string, string> = {};
    if (!title.trim()) errors.title = "Title is required.";
    if (!author.trim()) errors.author = "Author is required.";
    if (!genre.trim()) errors.genre = "Genre is required.";
    if (rating && (Number(rating) < 1 || Number(rating) > 5)) {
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
        rating: rating ? Number(rating) : null,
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

  return (
    <main className="container">
      <div className="panel-card">
        <h1>{isEdit ? "Edit Book" : "Add New Book"}</h1>
        <p className="muted">
          {isEdit
            ? "Update the details of your book."
            : "Fill in the details to add a book to your collection."}
        </p>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form" noValidate>
          <label>
            Title *
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Hobbit"
            />
            {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
          </label>

          <label>
            Author *
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. J.R.R. Tolkien"
            />
            {fieldErrors.author && <span className="field-error">{fieldErrors.author}</span>}
          </label>

          <div className="form-grid">
            <label>
              Genre *
              <input
                type="text"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                placeholder="e.g. Fantasy, Sci-Fi"
              />
              {fieldErrors.genre && <span className="field-error">{fieldErrors.genre}</span>}
            </label>

            <label>
              Status
              <select value={status} onChange={(e) => setStatus(e.target.value as BookStatus)}>
                <option value="TO_READ">To Read</option>
                <option value="READING">Reading</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </label>

            <label>
              Rating (1-5)
              <select value={rating} onChange={(e) => setRating(e.target.value)}>
                <option value="">No rating</option>
                <option value="1">1 ★</option>
                <option value="2">2 ★</option>
                <option value="3">3 ★</option>
                <option value="4">4 ★</option>
                <option value="5">5 ★</option>
              </select>
              {fieldErrors.rating && <span className="field-error">{fieldErrors.rating}</span>}
            </label>
          </div>

          <label>
            Cover Image URL (optional)
            <input
              type="url"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://covers.openlibrary.org/..."
            />
            {fieldErrors.coverUrl && <span className="field-error">{fieldErrors.coverUrl}</span>}
          </label>

          <label>
            Description (optional)
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary or personal notes..."
            />
          </label>

          <div className="form-actions">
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
