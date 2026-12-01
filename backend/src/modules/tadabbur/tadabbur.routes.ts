import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  handleCreate,
  handleDelete,
  handleListMine,
  handleListPublic,
  handleUpdate,
} from "./tadabbur.controller";
import {
  createTadabburSchema,
  updateTadabburSchema,
} from "./tadabbur.schema";

export const tadabburRouter = Router();

tadabburRouter.get("/public", handleListPublic);

tadabburRouter.use(requireAuth);
tadabburRouter.get("/mine", handleListMine);
tadabburRouter.post("/", validateBody(createTadabburSchema), handleCreate);
tadabburRouter.patch("/:id", validateBody(updateTadabburSchema), handleUpdate);
tadabburRouter.delete("/:id", handleDelete);
