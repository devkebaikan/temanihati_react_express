import { ArticleStatus } from "@prisma/client";
import { Router } from "express";
import { env } from "../../config/env";
import { prisma } from "../../config/prisma";

export const seoRouter = Router();

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

seoRouter.get("/sitemap.xml", async (_req, res) => {
  const baseUrl = env.FRONTEND_URL.replace(/\/+$/, "");

  const [articles, courses, events] = await Promise.all([
    prisma.article.findMany({
      where: { status: ArticleStatus.PUBLISHED },
      select: { slug: true, updatedAt: true },
      orderBy: { publishedAt: "desc" },
    }),
    prisma.course.findMany({
      where: { isPublished: true },
      select: { slug: true, createdAt: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.event.findMany({
      where: { isPublished: true },
      select: { slug: true, startDate: true },
      orderBy: { startDate: "desc" },
    }),
  ]);

  const staticRoutes = [
    { path: "/", priority: "1.0", changefreq: "daily" },
    { path: "/teman-langkah", priority: "0.9", changefreq: "weekly" },
    { path: "/courses", priority: "0.9", changefreq: "daily" },
    { path: "/events", priority: "0.9", changefreq: "daily" },
    { path: "/articles", priority: "0.9", changefreq: "daily" },
    { path: "/quran", priority: "0.8", changefreq: "monthly" },
    { path: "/doa", priority: "0.8", changefreq: "monthly" },
    { path: "/kiblat", priority: "0.7", changefreq: "monthly" },
    { path: "/tentang", priority: "0.6", changefreq: "monthly" },
    { path: "/komunitas", priority: "0.6", changefreq: "monthly" },
  ];

  const urls: string[] = staticRoutes.map(
    (r) => `  <url>
    <loc>${escapeXml(`${baseUrl}${r.path}`)}</loc>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`,
  );

  for (const a of articles) {
    urls.push(`  <url>
    <loc>${escapeXml(`${baseUrl}/articles/${a.slug}`)}</loc>
    <lastmod>${a.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`);
  }

  for (const c of courses) {
    urls.push(`  <url>
    <loc>${escapeXml(`${baseUrl}/courses/${c.slug}`)}</loc>
    <lastmod>${c.createdAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`);
  }

  for (const e of events) {
    urls.push(`  <url>
    <loc>${escapeXml(`${baseUrl}/events/${e.slug}`)}</loc>
    <lastmod>${e.startDate.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`);
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.send(xml);
});
