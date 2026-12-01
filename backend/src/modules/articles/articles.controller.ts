import type { Request, Response } from "express";
import type { AuthenticatedRequest } from "../../middlewares/auth.middleware";
import { AppError } from "../../middlewares/error.middleware";
import {
  createArticle,
  deleteArticle,
  getPublicArticleBySlug,
  listMyArticles,
  listPublicArticles,
  reviewArticle,
  updateArticle,
} from "./articles.service";

function getUserId(req: AuthenticatedRequest): string {
  if (!req.user) {
    throw new AppError("Tidak terautentikasi", 401);
  }
  return req.user.id;
}

export async function handleListPublic(req: Request, res: Response) {
  const source =
    typeof req.query.source === "string" ? req.query.source : undefined;
  const tag = typeof req.query.tag === "string" ? req.query.tag : undefined;
  const q = typeof req.query.q === "string" ? req.query.q : undefined;

  const articles = await listPublicArticles({ source, tag, q });
  res.json({ success: true, data: { articles } });
}

export async function handleGetBySlug(req: Request, res: Response) {
  const slug = String(req.params.slug ?? "");
  const article = await getPublicArticleBySlug(slug);
  res.json({ success: true, data: { article } });
}

export async function handleListMine(req: AuthenticatedRequest, res: Response) {
  const userId = getUserId(req);
  const result = await listMyArticles(userId);
  res.json({ success: true, data: result });
}

export async function handleCreate(req: AuthenticatedRequest, res: Response) {
  const userId = getUserId(req);
  const article = await createArticle(userId, req.body);
  res.status(201).json({ success: true, data: { article } });
}

export async function handleUpdate(req: AuthenticatedRequest, res: Response) {
  const userId = getUserId(req);
  const id = String(req.params.id ?? "");
  const article = await updateArticle(userId, id, req.body);
  res.json({ success: true, data: { article } });
}

export async function handleDelete(req: AuthenticatedRequest, res: Response) {
  const userId = getUserId(req);
  const id = String(req.params.id ?? "");
  await deleteArticle(userId, id);
  res.json({ success: true, message: "Artikel dihapus" });
}

export async function handleAdminReview(req: Request, res: Response) {
  const id = String(req.params.id ?? "");
  const result = await reviewArticle(id, req.body);
  res.json({ success: true, data: result });
}
