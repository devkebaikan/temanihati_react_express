import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  handleLogin,
  handleLogout,
  handleMe,
  handleRefresh,
  handleRegister,
} from "./auth.controller";
import { loginSchema, registerSchema } from "./auth.schema";

export const authRouter = Router();

authRouter.post("/register", validateBody(registerSchema), handleRegister);
authRouter.post("/login", validateBody(loginSchema), handleLogin);
authRouter.post("/refresh", handleRefresh);
authRouter.post("/logout", handleLogout);
authRouter.get("/me", requireAuth, handleMe);
