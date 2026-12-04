import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";
import {
  createOfficialArticle,
  getAdminHomeModal,
  getAdminStats,
  getArticleByIdForAdmin,
  listAllArticlesForAdmin,
  updateAdminHomeModal,
  updateOfficialArticle,
} from "./admin.service";
import {
  createAdminCourse,
  createAdminEvent,
  createAdminLesson,
  createAdminQuota,
  deleteAdminCourse,
  deleteAdminEvent,
  deleteAdminLesson,
  deleteAdminQuota,
  getAdminCourseById,
  getAdminEventById,
  listAdminCourses,
  listAdminEvents,
  listCourseEnrollmentsForAdmin,
  listEventTicketsForAdmin,
  updateAdminCourse,
  updateAdminEvent,
  updateAdminLesson,
  updateTicketStatusForAdmin,
} from "./admin-programs.service";
import {
  listAdminInvoices,
  verifyInvoice,
} from "../invoices/invoices.service";
import {
  createAmalanTemplateForAdmin,
  createMemberForAdmin,
  deleteAmalanTemplateForAdmin,
  listAmalanTemplatesForAdmin,
  listUsersForAdmin,
  updateMemberForAdmin,
  updateUserRoleForAdmin,
} from "./admin-users.service";
import {
  createMoodQuoteForAdmin,
  deleteMoodQuoteForAdmin,
  listMoodQuotesForAdmin,
  updateMoodQuoteForAdmin,
} from "./admin-moods.service";

export async function handleGetStats(_req: Request, res: Response) {
  const data = await getAdminStats();
  res.json({ success: true, data });
}

export async function handleListAllArticles(req: Request, res: Response) {
  const status =
    typeof req.query.status === "string" ? req.query.status : undefined;
  const articles = await listAllArticlesForAdmin(status);
  res.json({ success: true, data: { articles } });
}

export async function handleCreateOfficialArticle(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) {
    throw new AppError("Tidak terautentikasi", 401);
  }
  const article = await createOfficialArticle(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: "Artikel Official berhasil diterbitkan",
    data: { article },
  });
}

// Courses & Lessons
export async function handleListCourses(_req: Request, res: Response) {
  const courses = await listAdminCourses();
  res.json({ success: true, data: { courses } });
}

export async function handleCreateCourse(req: Request, res: Response) {
  const course = await createAdminCourse(req.body);
  res.status(201).json({ success: true, data: { course } });
}

export async function handleUpdateCourse(req: Request, res: Response) {
  const course = await updateAdminCourse(String(req.params.id ?? ""), req.body);
  res.json({ success: true, data: { course } });
}

export async function handleDeleteCourse(req: Request, res: Response) {
  await deleteAdminCourse(String(req.params.id ?? ""));
  res.json({ success: true, message: "Kelas dihapus" });
}

export async function handleCreateLesson(req: Request, res: Response) {
  const lesson = await createAdminLesson(
    String(req.params.courseId ?? ""),
    req.body,
  );
  res.status(201).json({ success: true, data: { lesson } });
}

export async function handleDeleteLesson(req: Request, res: Response) {
  await deleteAdminLesson(String(req.params.lessonId ?? ""));
  res.json({ success: true, message: "Materi dihapus" });
}

// Events, Quotas & Tickets
export async function handleListEvents(_req: Request, res: Response) {
  const events = await listAdminEvents();
  res.json({ success: true, data: { events } });
}

export async function handleCreateEvent(req: Request, res: Response) {
  const event = await createAdminEvent(req.body);
  res.status(201).json({ success: true, data: { event } });
}

export async function handleUpdateEvent(req: Request, res: Response) {
  const event = await updateAdminEvent(String(req.params.id ?? ""), req.body);
  res.json({ success: true, data: { event } });
}

export async function handleDeleteEvent(req: Request, res: Response) {
  await deleteAdminEvent(String(req.params.id ?? ""));
  res.json({ success: true, message: "Kegiatan dihapus" });
}

export async function handleCreateQuota(req: Request, res: Response) {
  const quota = await createAdminQuota(
    String(req.params.eventId ?? ""),
    req.body,
  );
  res.status(201).json({ success: true, data: { quota } });
}

export async function handleDeleteQuota(req: Request, res: Response) {
  await deleteAdminQuota(String(req.params.quotaId ?? ""));
  res.json({ success: true, message: "Kuota dihapus" });
}

export async function handleListEventTickets(req: Request, res: Response) {
  const tickets = await listEventTicketsForAdmin(
    String(req.params.eventId ?? ""),
  );
  res.json({ success: true, data: { tickets } });
}

export async function handleUpdateTicketStatus(req: Request, res: Response) {
  const ticket = await updateTicketStatusForAdmin(
    String(req.params.ticketId ?? ""),
    req.body.status,
  );
  res.json({ success: true, data: { ticket } });
}

// Users & AmalanTemplates
export async function handleListUsers(req: Request, res: Response) {
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const users = await listUsersForAdmin(q);
  res.json({ success: true, data: { users } });
}

export async function handleCreateUser(req: Request, res: Response) {
  const user = await createMemberForAdmin(req.body);
  res.status(201).json({ success: true, data: { user } });
}

export async function handleUpdateUser(req: Request, res: Response) {
  const user = await updateMemberForAdmin(
    String(req.params.id ?? ""),
    req.body,
  );
  res.json({ success: true, data: { user } });
}

export async function handleUpdateUserRole(
  req: AuthenticatedRequest,
  res: Response,
) {
  if (!req.user) throw new AppError("Tidak terautentikasi", 401);
  const user = await updateUserRoleForAdmin(
    req.user.id,
    String(req.params.id ?? ""),
    req.body.role,
  );
  res.json({ success: true, data: { user } });
}

export async function handleListAmalanTemplates(_req: Request, res: Response) {
  const templates = await listAmalanTemplatesForAdmin();
  res.json({ success: true, data: { templates } });
}

export async function handleCreateAmalanTemplate(req: Request, res: Response) {
  const template = await createAmalanTemplateForAdmin(req.body);
  res.status(201).json({ success: true, data: { template } });
}

export async function handleDeleteAmalanTemplate(req: Request, res: Response) {
  await deleteAmalanTemplateForAdmin(String(req.params.id ?? ""));
  res.json({ success: true, message: "Template amalan dihapus" });
}

// Mood Quotes
export async function handleListMoodQuotes(req: Request, res: Response) {
  const moodParam =
    typeof req.query.mood === "string" &&
    ["HAPPY", "SAD", "ANXIOUS", "ANGRY", "TIRED"].includes(req.query.mood)
      ? (req.query.mood as "HAPPY" | "SAD" | "ANXIOUS" | "ANGRY" | "TIRED")
      : undefined;
  const quotes = await listMoodQuotesForAdmin(moodParam);
  res.json({ success: true, data: { quotes } });
}

export async function handleCreateMoodQuote(req: Request, res: Response) {
  const quote = await createMoodQuoteForAdmin(req.body);
  res.status(201).json({ success: true, data: { quote } });
}

export async function handleUpdateMoodQuote(req: Request, res: Response) {
  const quote = await updateMoodQuoteForAdmin(
    String(req.params.id ?? ""),
    req.body,
  );
  res.json({ success: true, data: { quote } });
}

export async function handleDeleteMoodQuote(req: Request, res: Response) {
  await deleteMoodQuoteForAdmin(String(req.params.id ?? ""));
  res.json({ success: true, message: "Konten mood dihapus" });
}

export async function handleGetArticleById(req: Request, res: Response) {
  const article = await getArticleByIdForAdmin(String(req.params.id ?? ""));
  res.json({ success: true, data: { article } });
}

export async function handleUpdateOfficialArticle(req: Request, res: Response) {
  const article = await updateOfficialArticle(
    String(req.params.id ?? ""),
    req.body,
  );
  res.json({ success: true, data: { article } });
}

export async function handleGetCourseById(req: Request, res: Response) {
  const course = await getAdminCourseById(String(req.params.id ?? ""));
  res.json({ success: true, data: { course } });
}

export async function handleListCourseEnrollments(req: Request, res: Response) {
  const enrollments = await listCourseEnrollmentsForAdmin(
    String(req.params.id ?? ""),
  );
  res.json({ success: true, data: { enrollments } });
}

export async function handleUpdateLesson(req: Request, res: Response) {
  const lesson = await updateAdminLesson(
    String(req.params.lessonId ?? ""),
    req.body,
  );
  res.json({ success: true, data: { lesson } });
}

export async function handleGetEventById(req: Request, res: Response) {
  const event = await getAdminEventById(String(req.params.id ?? ""));
  res.json({ success: true, data: { event } });
}

export async function handleListAdminInvoices(req: Request, res: Response) {
  const status =
    typeof req.query.status === "string" ? req.query.status : undefined;
  const q = typeof req.query.q === "string" ? req.query.q : undefined;
  const invoices = await listAdminInvoices({ status, q });
  res.json({ success: true, data: { invoices } });
}

export async function handleVerifyInvoice(req: Request, res: Response) {
  const invoice = await verifyInvoice(String(req.params.id ?? ""), req.body);
  res.json({
    success: true,
    message: "Status invoice diperbarui",
    data: { invoice },
  });
}

export async function handleGetHomeModal(_req: Request, res: Response) {
  const modal = await getAdminHomeModal();
  res.json({ success: true, data: { modal } });
}

export async function handleUpdateHomeModal(req: Request, res: Response) {
  const modal = await updateAdminHomeModal(req.body);
  res.json({
    success: true,
    message: "Pengaturan modal halaman utama diperbarui",
    data: { modal },
  });
}
