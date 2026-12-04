import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { createBookSchema, updateBookSchema } from "../services/book.service";
import * as bookController from "../controllers/book.controller";

const router = Router();

// All book routes require authentication
router.use(requireAuth);

router.get("/", bookController.list);
router.get("/:id", bookController.getOne);
router.post("/", validateBody(createBookSchema), bookController.create);
router.put("/:id", validateBody(updateBookSchema), bookController.update);
router.delete("/:id", bookController.remove);

export default router;
