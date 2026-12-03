import type { Response } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";
import { monthQuerySchema } from "./light-journey.schema";
import {
  applyDefaultAmalans,
  createCustomAmalan,
  createTaakhiGroup,
  deleteCustomAmalan,
  endHaidMode,
  getDayOverview,
  getMonthlyRecap,
  getMyTaakhiGroups,
  joinTaakhiGroup,
  setKabarHati,
  startHaidMode,
  toggleAmalanLog,
  updateGender,
} from "./light-journey.service";

function getUserId(req: AuthenticatedRequest): string {
  if (!req.user) {
    throw new AppError("Tidak terautentikasi", 401);
  }
  return req.user.id;
}

function getTodayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function handleUpdateGender(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const profile = await updateGender(userId, req.body.gender);
  res.json({ success: true, data: { profile } });
}

export async function handleApplyDefaults(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const amalans = await applyDefaultAmalans(userId);
  res.status(201).json({ success: true, data: { amalans } });
}

export async function handleGetDayOverview(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const dateStr =
    typeof req.query.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
      ? req.query.date
      : getTodayDateString();

  const overview = await getDayOverview(userId, dateStr);
  res.json({ success: true, data: overview });
}

export async function handleToggleAmalan(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const { userAmalanId, date, hijriDate } = req.body;
  const result = await toggleAmalanLog(userId, userAmalanId, date, hijriDate);
  res.json({ success: true, data: result });
}

export async function handleCreateAmalan(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const amalan = await createCustomAmalan(userId, req.body);
  res.status(201).json({ success: true, data: { amalan } });
}

export async function handleDeleteAmalan(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const amalanId = String(req.params.id ?? "");
  await deleteCustomAmalan(userId, amalanId);
  res.json({ success: true, message: "Amalan dinonaktifkan" });
}

export async function handleStartHaid(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const cycle = await startHaidMode(userId, req.body.date);
  res.json({ success: true, data: { cycle } });
}

export async function handleEndHaid(req: AuthenticatedRequest, res: Response) {
  const userId = getUserId(req);
  const cycle = await endHaidMode(userId, req.body.date);
  res.json({ success: true, data: { cycle } });
}

export async function handleSetKabarHati(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const { log, quote } = await setKabarHati(
    userId,
    req.body.date,
    req.body.mood,
    req.body.source,
  );
  res.json({ success: true, data: { log, quote } });
}

export async function handleGetMonthlyRecap(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const parsed = monthQuerySchema.parse({
    month:
      typeof req.query.month === "string"
        ? req.query.month
        : getTodayDateString().slice(0, 7),
  });
  const recap = await getMonthlyRecap(userId, parsed.month);
  res.json({ success: true, data: recap });
}

export async function handleCreateTaakhi(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const group = await createTaakhiGroup(userId, req.body.name);
  res.status(201).json({ success: true, data: { group } });
}

export async function handleJoinTaakhi(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const group = await joinTaakhiGroup(userId, req.body.inviteCode);
  res.json({ success: true, data: { group } });
}

export async function handleGetTaakhiGroups(
  req: AuthenticatedRequest,
  res: Response,
) {
  const userId = getUserId(req);
  const dateStr =
    typeof req.query.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
      ? req.query.date
      : getTodayDateString();
  const groups = await getMyTaakhiGroups(userId, dateStr);
  res.json({ success: true, data: { groups } });
}
