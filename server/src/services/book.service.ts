import { BookStatus, Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/errorHandler";

export const createBookSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  author: z.string().trim().min(1, "Author is required").max(150),
  description: z
    .string()
    .trim()
    .max(2000)
    .nullable()
    .optional()
    .transform((v) => (v === "" ? null : v)),
  genre: z.string().trim().min(1, "Genre is required").max(50).default("Fiction"),
  status: z.nativeEnum(BookStatus).default(BookStatus.TO_READ),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  coverUrl: z
    .string()
    .trim()
    .url("Cover URL must be a valid URL")
    .nullable()
    .optional()
    .or(z.literal(""))
    .transform((v) => (v === "" ? null : v)),
  isFavorite: z.boolean().optional(),
});

export const updateBookSchema = createBookSchema.partial();

export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;

export interface ListBooksQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: BookStatus;
  genre?: string;
  favorite?: boolean;
  sortBy?: "createdAt" | "title" | "rating";
  order?: "asc" | "desc";
}

export async function listBooks(userId: string, query: ListBooksQuery) {
  const page = Math.max(1, query.page || 1);
  const limit = Math.min(50, Math.max(1, query.limit || 8));
  const skip = (page - 1) * limit;

  const where: Prisma.BookWhereInput = { userId };

  if (query.status) {
    where.status = query.status;
  }

  if (query.genre) {
    where.genre = query.genre;
  }

  if (query.favorite) {
    where.isFavorite = true;
  }

  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: "insensitive" } },
      { author: { contains: query.search, mode: "insensitive" } },
      { genre: { contains: query.search, mode: "insensitive" } },
    ];
  }

  const sortField = query.sortBy || "createdAt";
  const sortOrder = query.order || "desc";

  const [books, total, statusGroups, favoritesCount, genreRows] = await Promise.all([
    prisma.book.findMany({
      where,
      orderBy: { [sortField]: sortOrder },
      skip,
      take: limit,
    }),
    prisma.book.count({ where }),
    prisma.book.groupBy({
      by: ["status"],
      where: { userId },
      _count: { _all: true },
    }),
    prisma.book.count({ where: { userId, isFavorite: true } }),
    prisma.book.findMany({
      where: { userId },
      select: { genre: true },
      distinct: ["genre"],
      orderBy: { genre: "asc" },
    }),
  ]);

  const counts = {
    all: 0,
    favorites: favoritesCount,
    TO_READ: 0,
    READING: 0,
    COMPLETED: 0,
  };

  for (const group of statusGroups) {
    counts[group.status] = group._count._all;
    counts.all += group._count._all;
  }

  return {
    data: books,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
    counts,
    genres: genreRows.map((g) => g.genre),
  };
}

export async function getBookById(userId: string, id: string) {
  const book = await prisma.book.findUnique({ where: { id } });

  if (!book) {
    throw new AppError(404, "Book not found");
  }
  if (book.userId !== userId) {
    throw new AppError(403, "Forbidden");
  }

  return book;
}

export async function createBook(userId: string, data: CreateBookInput) {
  return prisma.book.create({
    data: {
      title: data.title,
      author: data.author,
      description: data.description ?? null,
      genre: data.genre,
      status: data.status,
      rating: data.rating ?? null,
      coverUrl: data.coverUrl ?? null,
      isFavorite: data.isFavorite ?? false,
      userId,
    },
  });
}

export async function updateBook(userId: string, id: string, data: UpdateBookInput) {
  await getBookById(userId, id);

  return prisma.book.update({
    where: { id },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.author !== undefined && { author: data.author }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.genre !== undefined && { genre: data.genre }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.rating !== undefined && { rating: data.rating }),
      ...(data.coverUrl !== undefined && { coverUrl: data.coverUrl }),
      ...(data.isFavorite !== undefined && { isFavorite: data.isFavorite }),
    },
  });
}

export async function deleteBook(userId: string, id: string) {
  await getBookById(userId, id);
  await prisma.book.delete({ where: { id } });
}
