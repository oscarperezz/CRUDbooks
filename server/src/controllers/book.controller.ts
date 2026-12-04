import type { Response, NextFunction } from "express";
import { BookStatus } from "@prisma/client";
import type { AuthenticatedRequest } from "../middleware/auth";
import * as bookService from "../services/book.service";

export async function list(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const { page, limit, search, status, genre, favorite, sortBy, order } = req.query;

    const validStatus =
      typeof status === "string" && Object.values(BookStatus).includes(status as BookStatus)
        ? (status as BookStatus)
        : undefined;

    const validSortBy =
      sortBy === "createdAt" || sortBy === "title" || sortBy === "rating" ? sortBy : "createdAt";

    const validOrder = order === "asc" || order === "desc" ? order : "desc";

    const result = await bookService.listBooks(req.userId!, {
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 8,
      search: typeof search === "string" && search.trim() ? search.trim() : undefined,
      status: validStatus,
      genre: typeof genre === "string" && genre.trim() ? genre.trim() : undefined,
      favorite: favorite === "true" ? true : undefined,
      sortBy: validSortBy,
      order: validOrder,
    });

    res.status(200).json(result);
  } catch (error) {
    next(error);
  }
}

export async function getOne(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const book = await bookService.getBookById(req.userId!, req.params.id);
    res.status(200).json(book);
  } catch (error) {
    next(error);
  }
}

export async function create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const book = await bookService.createBook(req.userId!, req.body);
    res.status(201).json(book);
  } catch (error) {
    next(error);
  }
}

export async function update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const book = await bookService.updateBook(req.userId!, req.params.id, req.body);
    res.status(200).json(book);
  } catch (error) {
    next(error);
  }
}

export async function remove(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    await bookService.deleteBook(req.userId!, req.params.id);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
