import crypto from "crypto";
import {
  AmalanCategory,
  Gender,
  KabarHatiMood,
} from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";

const DEFAULT_TEMPLATES: Array<{
  title: string;
  category: AmalanCategory;
  targetLink: string | null;
  sortOrder: number;
}> = [
  { title: "Shalat 5 Waktu (Tepat Waktu)", category: AmalanCategory.SHALAT, targetLink: null, sortOrder: 1 },
  { title: "Dzikir Pagi", category: AmalanCategory.DZIKIR, targetLink: "/doa", sortOrder: 2 },
  { title: "Dzikir Petang", category: AmalanCategory.DZIKIR, targetLink: "/doa", sortOrder: 3 },
  { title: "Tilawah Al-Qur'an", category: AmalanCategory.TILAWAH, targetLink: "/quran", sortOrder: 4 },
  { title: "Shalat Dhuha", category: AmalanCategory.SHALAT, targetLink: null, sortOrder: 5 },
  { title: "Sedekah Harian", category: AmalanCategory.SEDEKAH, targetLink: null, sortOrder: 6 },
  { title: "Muraja'ah Hafalan", category: AmalanCategory.HAFALAN, targetLink: "/gotl", sortOrder: 7 },
];

function parseDateOnly(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

function toDateStr(d: Date): string {
  return d.toISOString().slice(0, 10);
}

async function ensureDefaultTemplates() {
  const count = await prisma.amalanTemplate.count();
  if (count === 0) {
    await prisma.amalanTemplate.createMany({
      data: DEFAULT_TEMPLATES.map((t) => ({
        title: t.title,
        category: t.category,
        targetLink: t.targetLink,
        sortOrder: t.sortOrder,
        isDefault: true,
      })),
    });
  }
}

async function isDateInHaid(userId: string, date: Date): Promise<boolean> {
  const activeCycle = await prisma.menstruationCycle.findFirst({
    where: {
      userId,
      startDate: { lte: date },
      OR: [{ endDate: null }, { endDate: { gte: date } }],
    },
  });
  return Boolean(activeCycle);
}

export async function updateGender(userId: string, gender: Gender) {
  const profile = await prisma.profile.update({
    where: { userId },
    data: { gender },
    select: { gender: true, fullName: true },
  });
  return profile;
}

export async function applyDefaultAmalans(userId: string) {
  await ensureDefaultTemplates();
  const existingCount = await prisma.userAmalan.count({ where: { userId } });
  if (existingCount > 0) {
    return prisma.userAmalan.findMany({
      where: { userId, isActive: true },
      orderBy: { sortOrder: "asc" },
    });
  }

  const templates = await prisma.amalanTemplate.findMany({
    where: { isDefault: true },
    orderBy: { sortOrder: "asc" },
  });

  await prisma.userAmalan.createMany({
    data: templates.map((t) => ({
      userId,
      templateId: t.id,
      customTitle: t.title,
      category: t.category,
      targetType: t.targetType,
      targetLink: t.targetLink,
      sortOrder: t.sortOrder,
    })),
  });

  return prisma.userAmalan.findMany({
    where: { userId, isActive: true },
    orderBy: { sortOrder: "asc" },
  });
}

export async function getDayOverview(userId: string, dateStr: string) {
  const date = parseDateOnly(dateStr);

  const [profile, amalans, logs, isHaidActive, kabarHati] =
    await Promise.all([
      prisma.profile.findUnique({
        where: { userId },
        select: { gender: true },
      }),
      prisma.userAmalan.findMany({
        where: { userId, isActive: true },
        orderBy: { sortOrder: "asc" },
      }),
      prisma.dailyAmalanLog.findMany({
        where: { userId, dateGregorian: date, isCompleted: true },
      }),
      isDateInHaid(userId, date),
      prisma.kabarHatiLog.findUnique({
        where: { userId_dateGregorian: { userId, dateGregorian: date } },
      }),
    ]);

  const completedSet = new Set(logs.map((l) => l.userAmalanId));

  const items = amalans.map((a) => {
    const isExempted =
      isHaidActive &&
      (a.category === AmalanCategory.SHALAT ||
        a.category === AmalanCategory.PUASA);

    return {
      id: a.id,
      customTitle: a.customTitle,
      category: a.category,
      targetLink: a.targetLink,
      sortOrder: a.sortOrder,
      isCompleted: completedSet.has(a.id),
      isExempted,
    };
  });

  const requiredItems = items.filter((i) => !i.isExempted);
  const completedRequired = requiredItems.filter((i) => i.isCompleted).length;

  // Calculate consecutive daily streak up to dateStr from dailyAmalanLog
  const windowStart = new Date(date);
  windowStart.setUTCDate(windowStart.getUTCDate() - 59);
  const recentLogs = await prisma.dailyAmalanLog.findMany({
    where: {
      userId,
      isCompleted: true,
      dateGregorian: { gte: windowStart, lte: date },
    },
    select: { dateGregorian: true, userAmalanId: true },
  });

  const completedByDate = new Map<string, Set<string>>();
  for (const log of recentLogs) {
    const key = toDateStr(log.dateGregorian);
    const set = completedByDate.get(key) ?? new Set<string>();
    set.add(log.userAmalanId);
    completedByDate.set(key, set);
  }

  const activeIds = amalans.map((a) => a.id);
  const completedDateStrings = new Set<string>();
  if (activeIds.length > 0) {
    for (const [key, set] of completedByDate.entries()) {
      if (activeIds.every((id) => set.has(id))) {
        completedDateStrings.add(key);
      }
    }
  }
  if (requiredItems.length > 0 && completedRequired >= requiredItems.length) {
    completedDateStrings.add(dateStr);
  }

  let streak = 0;
  const cursor = new Date(date);
  for (let i = 0; i < 60; i++) {
    const key = toDateStr(cursor);
    if (completedDateStrings.has(key)) {
      streak++;
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else if (i === 0) {
      // If today isn't completed yet, still check yesterday's streak
      cursor.setUTCDate(cursor.getUTCDate() - 1);
    } else {
      break;
    }
  }

  const kabarHatiQuote = kabarHati?.mood
    ? await getQuoteForMood(kabarHati.mood, dateStr)
    : null;

  return {
    date: dateStr,
    gender: profile?.gender ?? null,
    hasConfiguredAmalans: amalans.length > 0,
    isHaidActive,
    kabarHati: kabarHati?.mood ?? null,
    kabarHatiQuote,
    streak,
    summary: {
      completedCount: completedRequired,
      totalRequired: requiredItems.length,
    },
    items,
  };
}

export async function toggleAmalanLog(
  userId: string,
  userAmalanId: string,
  dateStr: string,
  hijriDate: string,
) {
  const date = parseDateOnly(dateStr);

  const amalan = await prisma.userAmalan.findFirst({
    where: { id: userAmalanId, userId, isActive: true },
  });
  if (!amalan) {
    throw new AppError("Amalan tidak ditemukan", 404);
  }

  const existing = await prisma.dailyAmalanLog.findUnique({
    where: {
      userId_userAmalanId_dateGregorian: {
        userId,
        userAmalanId,
        dateGregorian: date,
      },
    },
  });

  const nextCompleted = !(existing?.isCompleted ?? false);

  await prisma.dailyAmalanLog.upsert({
    where: {
      userId_userAmalanId_dateGregorian: {
        userId,
        userAmalanId,
        dateGregorian: date,
      },
    },
    create: {
      userId,
      userAmalanId,
      dateGregorian: date,
      dateHijri: hijriDate,
      isCompleted: true,
      completedAt: new Date(),
    },
    update: {
      isCompleted: nextCompleted,
      completedAt: nextCompleted ? new Date() : null,
      dateHijri: hijriDate,
    },
  });

  return { isCompleted: nextCompleted };
}

export async function createCustomAmalan(
  userId: string,
  input: { customTitle: string; category: AmalanCategory; targetLink?: string },
) {
  const maxOrder = await prisma.userAmalan.aggregate({
    where: { userId },
    _max: { sortOrder: true },
  });

  return prisma.userAmalan.create({
    data: {
      userId,
      customTitle: input.customTitle,
      category: input.category,
      targetLink: input.targetLink ?? null,
      sortOrder: (maxOrder._max.sortOrder ?? 0) + 1,
    },
  });
}

export async function deleteCustomAmalan(userId: string, amalanId: string) {
  const existing = await prisma.userAmalan.findFirst({
    where: { id: amalanId, userId },
  });
  if (!existing) {
    throw new AppError("Amalan tidak ditemukan", 404);
  }
  await prisma.userAmalan.update({
    where: { id: amalanId },
    data: { isActive: false },
  });
}

export async function startHaidMode(userId: string, dateStr: string) {
  const date = parseDateOnly(dateStr);
  const openCycle = await prisma.menstruationCycle.findFirst({
    where: { userId, endDate: null },
  });
  if (openCycle) {
    return openCycle;
  }
  return prisma.menstruationCycle.create({
    data: { userId, startDate: date },
  });
}

export async function endHaidMode(userId: string, dateStr: string) {
  const date = parseDateOnly(dateStr);
  const openCycle = await prisma.menstruationCycle.findFirst({
    where: { userId, endDate: null },
    orderBy: { startDate: "desc" },
  });
  if (!openCycle) {
    throw new AppError("Tidak ada siklus haid aktif", 400);
  }
  return prisma.menstruationCycle.update({
    where: { id: openCycle.id },
    data: { endDate: date },
  });
}

async function getQuoteForMood(mood: KabarHatiMood, dateStr: string) {
  const quotes = await prisma.moodQuote.findMany({
    where: { mood, isActive: true },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      mood: true,
      motivationText: true,
      hadithText: true,
      hadithSource: true,
    },
  });

  if (quotes.length === 0) return null;
  // Deterministic daily pick so it stays consistent on that day
  const seed = dateStr
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return quotes[seed % quotes.length] ?? quotes[0];
}

export async function setKabarHati(
  userId: string,
  dateStr: string,
  mood: KabarHatiMood,
  source: "dashboard" | "light-journey" = "dashboard",
) {
  const date = parseDateOnly(dateStr);

  if (source === "light-journey") {
    const existing = await prisma.kabarHatiLog.findUnique({
      where: { userId_dateGregorian: { userId, dateGregorian: date } },
    });
    if (existing) {
      throw new AppError(
        "Mood hari ini sudah dipilih. Kamu dapat mengubahnya di halaman Dashboard.",
        400,
      );
    }
  }

  const [log, quote] = await Promise.all([
    prisma.kabarHatiLog.upsert({
      where: { userId_dateGregorian: { userId, dateGregorian: date } },
      create: { userId, dateGregorian: date, mood },
      update: { mood },
    }),
    getQuoteForMood(mood, dateStr),
  ]);
  return { log, quote };
}

export async function getMonthlyRecap(userId: string, monthStr: string) {
  const [year, month] = monthStr.split("-").map(Number);
  const startDate = new Date(Date.UTC(year!, month! - 1, 1));
  const endDate = new Date(Date.UTC(year!, month!, 0));

  const [amalansCount, logs, moods, cycles] = await Promise.all([
    prisma.userAmalan.count({ where: { userId, isActive: true } }),
    prisma.dailyAmalanLog.findMany({
      where: {
        userId,
        isCompleted: true,
        dateGregorian: { gte: startDate, lte: endDate },
      },
    }),
    prisma.kabarHatiLog.findMany({
      where: {
        userId,
        dateGregorian: { gte: startDate, lte: endDate },
      },
    }),
    prisma.menstruationCycle.findMany({
      where: {
        userId,
        startDate: { lte: endDate },
        OR: [{ endDate: null }, { endDate: { gte: startDate } }],
      },
    }),
  ]);

  const countsByDate = new Map<string, number>();
  for (const log of logs) {
    const key = toDateStr(log.dateGregorian);
    countsByDate.set(key, (countsByDate.get(key) ?? 0) + 1);
  }

  const moodByDate = new Map<string, KabarHatiMood>();
  for (const m of moods) {
    moodByDate.set(toDateStr(m.dateGregorian), m.mood);
  }

  const daysInMonth = endDate.getUTCDate();
  const days = [];
  for (let d = 1; d <= daysInMonth; d++) {
    const current = new Date(Date.UTC(year!, month! - 1, d));
    const key = toDateStr(current);
    const isHaid = cycles.some(
      (c) => c.startDate <= current && (!c.endDate || c.endDate >= current),
    );
    days.push({
      date: key,
      completedCount: countsByDate.get(key) ?? 0,
      totalCount: amalansCount,
      mood: moodByDate.get(key) ?? null,
      isHaid,
    });
  }

  return { month: monthStr, days };
}

export async function createTaakhiGroup(userId: string, name: string) {
  const inviteCode = crypto.randomBytes(4).toString("hex").toUpperCase();
  return prisma.taakhiGroup.create({
    data: {
      name,
      inviteCode,
      members: {
        create: { userId },
      },
    },
  });
}

export async function joinTaakhiGroup(userId: string, inviteCode: string) {
  const group = await prisma.taakhiGroup.findUnique({
    where: { inviteCode: inviteCode.toUpperCase() },
  });
  if (!group) {
    throw new AppError("Grup Ta'akhi tidak ditemukan", 404);
  }

  await prisma.taakhiMember.upsert({
    where: { groupId_userId: { groupId: group.id, userId } },
    create: { groupId: group.id, userId },
    update: {},
  });

  return group;
}

export async function getMyTaakhiGroups(userId: string, dateStr: string) {
  const date = parseDateOnly(dateStr);
  const memberships = await prisma.taakhiMember.findMany({
    where: { userId },
    include: {
      group: {
        include: {
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  profile: { select: { fullName: true } },
                  userAmalans: {
                    where: { isActive: true },
                    select: { id: true },
                  },
                  dailyAmalanLogs: {
                    where: { dateGregorian: date, isCompleted: true },
                    select: { id: true },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  // Privacy-preserving: return ONLY completion counts, never amalan names or haid status
  return memberships.map((m) => ({
    id: m.group.id,
    name: m.group.name,
    inviteCode: m.group.inviteCode,
    members: m.group.members.map((member) => ({
      userId: member.user.id,
      fullName: member.user.profile?.fullName ?? "Sahabat",
      completedCount: member.user.dailyAmalanLogs.length,
      totalCount: member.user.userAmalans.length,
    })),
  }));
}
