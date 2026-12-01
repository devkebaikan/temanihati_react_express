import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  handleCompleteLesson,
  handleEnroll,
  handleGetBySlug,
  handleListMine,
  handleListPublic,
} from "./courses.controller";
import { enrollCourseSchema } from "./courses.schema";

export const coursesRouter = Router();

coursesRouter.get("/", handleListPublic);
coursesRouter.get("/mine", requireAuth, handleListMine);
coursesRouter.get("/:slug", handleGetBySlug);

coursesRouter.post(
  "/:id/enroll",
  requireAuth,
  validateBody(enrollCourseSchema),
  handleEnroll,
);
coursesRouter.post(
  "/lessons/:lessonId/complete",
  requireAuth,
  handleCompleteLesson,
);
