import { UserRole } from "@prisma/client";
import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  handleAdminReview,
  handleCreate,
  handleDelete,
  handleGetBySlug,
  handleListMine,
  handleListPublic,
  handleUpdate,
} from "./articles.controller";
import {
  createArticleSchema,
  reviewArticleSchema,
  updateArticleSchema,
} from "./articles.schema";

export const articlesRouter = Router();

// Public routes
articlesRouter.get("/", handleListPublic);
articlesRouter.get("/mine", requireAuth, handleListMine);
articlesRouter.get("/:slug", handleGetBySlug);

// Member routes
articlesRouter.post(
  "/",
  requireAuth,
  validateBody(createArticleSchema),
  handleCreate,
);
articlesRouter.patch(
  "/:id",
  requireAuth,
  validateBody(updateArticleSchema),
  handleUpdate,
);
articlesRouter.delete("/:id", requireAuth, handleDelete);

// Admin moderation route
articlesRouter.patch(
  "/admin/:id/review",
  requireAuth,
  requireRole(UserRole.ADMIN),
  validateBody(reviewArticleSchema),
  handleAdminReview,
);
