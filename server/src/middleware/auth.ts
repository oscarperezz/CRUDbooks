import type { Request, Response, NextFunction } from "express";
import { getSession } from "@auth/express";
import { authConfig } from "../config/auth";

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const session = await getSession(req, authConfig);
    const userId = (session?.user as { id?: string } | undefined)?.id;

    if (!userId) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }

    req.userId = userId;
    next();
  } catch (error) {
    next(error);
  }
}
