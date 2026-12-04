export type BookStatus = "TO_READ" | "READING" | "COMPLETED";

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string | null;
  genre: string;
  status: BookStatus;
  rating: number | null;
  coverUrl: string | null;
  isFavorite: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookInput {
  title: string;
  author: string;
  description?: string | null;
  genre: string;
  status: BookStatus;
  rating?: number | null;
  coverUrl?: string | null;
  isFavorite?: boolean;
}

export interface BooksListResponse {
  data: Book[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  counts: {
    all: number;
    favorites: number;
    TO_READ: number;
    READING: number;
    COMPLETED: number;
  };
  genres: string[];
}

export interface ListBooksParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: BookStatus | "";
  genre?: string;
  favorite?: boolean;
  sortBy?: "createdAt" | "title" | "rating";
  order?: "asc" | "desc";
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchBooks(params: ListBooksParams = {}): Promise<BooksListResponse> {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));
  if (params.search) query.set("search", params.search);
  if (params.status) query.set("status", params.status);
  if (params.genre) query.set("genre", params.genre);
  if (params.favorite) query.set("favorite", "true");
  if (params.sortBy) query.set("sortBy", params.sortBy);
  if (params.order) query.set("order", params.order);

  const res = await fetch(`/api/books?${query.toString()}`, {
    credentials: "include",
  });
  return handleResponse<BooksListResponse>(res);
}

export async function fetchBook(id: string): Promise<Book> {
  const res = await fetch(`/api/books/${id}`, { credentials: "include" });
  return handleResponse<Book>(res);
}

export async function createBook(input: BookInput): Promise<Book> {
  const res = await fetch("/api/books", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    credentials: "include",
  });
  return handleResponse<Book>(res);
}

export async function updateBook(id: string, input: Partial<BookInput>): Promise<Book> {
  const res = await fetch(`/api/books/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    credentials: "include",
  });
  return handleResponse<Book>(res);
}

export async function deleteBook(id: string): Promise<void> {
  const res = await fetch(`/api/books/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  return handleResponse<void>(res);
}
