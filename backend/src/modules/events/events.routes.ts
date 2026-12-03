import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  handleClaimTicket,
  handleGetBySlug,
  handleGetHomeModal,
  handleListMyTickets,
  handleListPublic,
  handleRegister,
} from "./events.controller";
import { claimTicketSchema, registerEventSchema } from "./events.schema";

export const eventsRouter = Router();

// Public routes
eventsRouter.get("/", handleListPublic);
eventsRouter.get("/home-modal", handleGetHomeModal);
eventsRouter.get("/tickets/mine", requireAuth, handleListMyTickets);
eventsRouter.get("/:slug", handleGetBySlug);

// Member routes
eventsRouter.post(
  "/:id/register",
  requireAuth,
  validateBody(registerEventSchema),
  handleRegister,
);
eventsRouter.post(
  "/tickets/claim",
  requireAuth,
  validateBody(claimTicketSchema),
  handleClaimTicket,
);
