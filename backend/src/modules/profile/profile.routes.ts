import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  handleChangePassword,
  handleDeleteAccount,
  handleGetProfile,
  handleUpdateProfile,
  handleUpdateSettings,
} from "./profile.controller";
import {
  changePasswordSchema,
  deleteAccountSchema,
  updateProfileSchema,
  updateSettingsSchema,
} from "./profile.schema";

export const profileRouter = Router();

profileRouter.use(requireAuth);

profileRouter.get("/", handleGetProfile);
profileRouter.patch("/", validateBody(updateProfileSchema), handleUpdateProfile);
profileRouter.patch(
  "/settings",
  validateBody(updateSettingsSchema),
  handleUpdateSettings,
);
profileRouter.patch(
  "/password",
  validateBody(changePasswordSchema),
  handleChangePassword,
);
profileRouter.delete(
  "/account",
  validateBody(deleteAccountSchema),
  handleDeleteAccount,
);
