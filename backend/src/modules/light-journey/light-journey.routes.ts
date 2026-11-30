import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  handleApplyDefaults,
  handleCreateAmalan,
  handleCreateTaakhi,
  handleDeleteAmalan,
  handleEndHaid,
  handleGetDayOverview,
  handleGetMonthlyRecap,
  handleGetTaakhiGroups,
  handleJoinTaakhi,
  handleSetKabarHati,
  handleStartHaid,
  handleToggleAmalan,
  handleUpdateGender,
} from "./light-journey.controller";
import {
  createAmalanSchema,
  createTaakhiSchema,
  haidDateSchema,
  joinTaakhiSchema,
  kabarHatiSchema,
  toggleAmalanSchema,
  updateGenderSchema,
} from "./light-journey.schema";

export const lightJourneyRouter = Router();

lightJourneyRouter.use(requireAuth);

lightJourneyRouter.patch(
  "/gender",
  validateBody(updateGenderSchema),
  handleUpdateGender,
);
lightJourneyRouter.post("/defaults", handleApplyDefaults);
lightJourneyRouter.get("/day", handleGetDayOverview);
lightJourneyRouter.post(
  "/toggle",
  validateBody(toggleAmalanSchema),
  handleToggleAmalan,
);
lightJourneyRouter.post(
  "/amalans",
  validateBody(createAmalanSchema),
  handleCreateAmalan,
);
lightJourneyRouter.delete("/amalans/:id", handleDeleteAmalan);

lightJourneyRouter.post(
  "/haid/start",
  validateBody(haidDateSchema),
  handleStartHaid,
);
lightJourneyRouter.post(
  "/haid/end",
  validateBody(haidDateSchema),
  handleEndHaid,
);

lightJourneyRouter.post(
  "/kabar-hati",
  validateBody(kabarHatiSchema),
  handleSetKabarHati,
);
lightJourneyRouter.get("/recap", handleGetMonthlyRecap);

lightJourneyRouter.get("/taakhi", handleGetTaakhiGroups);
lightJourneyRouter.post(
  "/taakhi/groups",
  validateBody(createTaakhiSchema),
  handleCreateTaakhi,
);
lightJourneyRouter.post(
  "/taakhi/join",
  validateBody(joinTaakhiSchema),
  handleJoinTaakhi,
);
