import { UserRole } from "@prisma/client";
import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  handleCreateCourse,
  handleCreateEvent,
  handleCreateLesson,
  handleCreateOfficialArticle,
  handleCreateQuota,
  handleDeleteCourse,
  handleDeleteEvent,
  handleDeleteLesson,
  handleDeleteQuota,
  handleGetStats,
  handleListAllArticles,
  handleListCourses,
  handleListEventTickets,
  handleListEvents,
  handleUpdateCourse,
  handleUpdateEvent,
  handleUpdateTicketStatus,
  handleListUsers,
  handleCreateUser,
  handleUpdateUser,
  handleUpdateUserRole,
  handleListAmalanTemplates,
  handleCreateAmalanTemplate,
  handleDeleteAmalanTemplate,
  handleListMoodQuotes,
  handleCreateMoodQuote,
  handleUpdateMoodQuote,
  handleDeleteMoodQuote,
  handleGetArticleById,
  handleUpdateOfficialArticle,
  handleGetCourseById,
  handleListCourseEnrollments,
  handleUpdateLesson,
  handleGetEventById,
  handleListAdminInvoices,
  handleVerifyInvoice,
  handleGetHomeModal,
  handleUpdateHomeModal,
} from "./admin.controller";
import { verifyInvoiceSchema } from "../invoices/invoices.schema";
import {
  createMemberSchema,
  createTemplateSchema,
  updateMemberSchema,
  updateUserRoleSchema,
} from "./admin-users.service";
import { moodQuoteSchema } from "./admin-moods.service";
import {
  adminHomeModalSchema,
  createOfficialArticleSchema,
} from "./admin.service";
import {
  adminCourseSchema,
  adminEventSchema,
  adminLessonSchema,
  adminQuotaSchema,
  adminTicketStatusSchema,
} from "./admin-programs.service";

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole(UserRole.ADMIN));

adminRouter.get("/stats", handleGetStats);
adminRouter.get("/articles", handleListAllArticles);
adminRouter.post(
  "/articles",
  validateBody(createOfficialArticleSchema),
  handleCreateOfficialArticle,
);

// Courses & Lessons
adminRouter.get("/courses", handleListCourses);
adminRouter.post(
  "/courses",
  validateBody(adminCourseSchema),
  handleCreateCourse,
);
adminRouter.patch(
  "/courses/:id",
  validateBody(adminCourseSchema.partial()),
  handleUpdateCourse,
);
adminRouter.delete("/courses/:id", handleDeleteCourse);
adminRouter.post(
  "/courses/:courseId/lessons",
  validateBody(adminLessonSchema),
  handleCreateLesson,
);
adminRouter.delete("/courses/lessons/:lessonId", handleDeleteLesson);

// Events, Quotas & Tickets
adminRouter.get("/events", handleListEvents);
adminRouter.post(
  "/events",
  validateBody(adminEventSchema),
  handleCreateEvent,
);
adminRouter.patch(
  "/events/:id",
  validateBody(adminEventSchema.partial()),
  handleUpdateEvent,
);
adminRouter.delete("/events/:id", handleDeleteEvent);
adminRouter.post(
  "/events/:eventId/quotas",
  validateBody(adminQuotaSchema),
  handleCreateQuota,
);
adminRouter.delete("/events/quotas/:quotaId", handleDeleteQuota);
adminRouter.get("/events/:eventId/tickets", handleListEventTickets);
adminRouter.patch(
  "/tickets/:ticketId/status",
  validateBody(adminTicketStatusSchema),
  handleUpdateTicketStatus,
);

// Users & AmalanTemplates
adminRouter.get("/users", handleListUsers);
adminRouter.post(
  "/users",
  validateBody(createMemberSchema),
  handleCreateUser,
);
adminRouter.patch(
  "/users/:id",
  validateBody(updateMemberSchema),
  handleUpdateUser,
);
adminRouter.patch(
  "/users/:id/role",
  validateBody(updateUserRoleSchema),
  handleUpdateUserRole,
);
adminRouter.get("/amalans", handleListAmalanTemplates);
adminRouter.post(
  "/amalans",
  validateBody(createTemplateSchema),
  handleCreateAmalanTemplate,
);
adminRouter.delete("/amalans/:id", handleDeleteAmalanTemplate);

// Mood Quotes
adminRouter.get("/mood-quotes", handleListMoodQuotes);
adminRouter.post(
  "/mood-quotes",
  validateBody(moodQuoteSchema),
  handleCreateMoodQuote,
);
adminRouter.patch(
  "/mood-quotes/:id",
  validateBody(moodQuoteSchema.partial()),
  handleUpdateMoodQuote,
);
adminRouter.delete("/mood-quotes/:id", handleDeleteMoodQuote);

// Article detail/edit
adminRouter.get("/articles/:id", handleGetArticleById);
adminRouter.patch(
  "/articles/:id",
  validateBody(createOfficialArticleSchema.partial()),
  handleUpdateOfficialArticle,
);

// Course detail, enrollments, lesson update
adminRouter.get("/courses/:id", handleGetCourseById);
adminRouter.get("/courses/:id/enrollments", handleListCourseEnrollments);
adminRouter.patch(
  "/courses/lessons/:lessonId",
  validateBody(adminLessonSchema),
  handleUpdateLesson,
);

// Event detail
adminRouter.get("/events/:id", handleGetEventById);

// Invoices / Payment Verification
adminRouter.get("/invoices", handleListAdminInvoices);
adminRouter.patch(
  "/invoices/:id/verify",
  validateBody(verifyInvoiceSchema),
  handleVerifyInvoice,
);

// Home Event Modal Setting
adminRouter.get("/home-modal", handleGetHomeModal);
adminRouter.put(
  "/home-modal",
  validateBody(adminHomeModalSchema),
  handleUpdateHomeModal,
);
