import { Router, type Request, type Response } from "express";
import { AppError } from "../../middlewares/error.middleware";

export interface EquranDoaItem {
  id: number;
  grup: string;
  nama: string;
  ar: string;
  tr: string;
  idn: string;
  tentang: string;
  tag?: string[];
}

const EQURAN_DOA_URL = "https://equran.id/api/doa";
const CACHE_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

let cachedDoa: EquranDoaItem[] = [];
let cachedAt = 0;

async function getAllDoaFromUpstream(): Promise<EquranDoaItem[]> {
  if (cachedDoa.length > 0 && Date.now() - cachedAt < CACHE_TTL_MS) {
    return cachedDoa;
  }

  const res = await fetch(EQURAN_DOA_URL);
  if (!res.ok) {
    if (cachedDoa.length > 0) return cachedDoa;
    throw new AppError("Gagal mengambil data doa dari EQuran.id", 502);
  }

  const json = (await res.json()) as { data?: EquranDoaItem[] };
  cachedDoa = json.data ?? [];
  cachedAt = Date.now();
  return cachedDoa;
}

export const doaRouter = Router();

doaRouter.get("/", async (req: Request, res: Response) => {
  const allDoa = await getAllDoaFromUpstream();

  const pageRaw = Number(req.query.page ?? 1);
  const limitRaw = Number(req.query.limit ?? 12);
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;
  const limit =
    Number.isFinite(limitRaw) && limitRaw >= 1
      ? Math.min(50, Math.floor(limitRaw))
      : 12;

  const q = typeof req.query.q === "string" ? req.query.q.trim().toLowerCase() : "";
  const grup = typeof req.query.grup === "string" ? req.query.grup.trim() : "";

  const groupsSet = new Set<string>();
  for (const item of allDoa) {
    if (item.grup) groupsSet.add(item.grup);
  }
  const groups = Array.from(groupsSet).sort((a, b) => a.localeCompare(b, "id"));

  const filtered = allDoa.filter((d) => {
    if (grup && grup !== "ALL" && d.grup !== grup) {
      return false;
    }
    if (!q) return true;
    return (
      d.nama.toLowerCase().includes(q) ||
      d.idn.toLowerCase().includes(q) ||
      d.tr.toLowerCase().includes(q) ||
      d.grup.toLowerCase().includes(q) ||
      d.tentang.toLowerCase().includes(q)
    );
  });

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * limit;
  const items = filtered.slice(start, start + limit);

  res.json({
    success: true,
    data: {
      items,
      groups,
      totalAll: allDoa.length,
      meta: {
        page: safePage,
        limit,
        total,
        totalPages,
      },
    },
  });
});
