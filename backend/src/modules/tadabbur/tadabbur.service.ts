import {
  StarSourceType,
  TadabburStatus,
  TadabburVisibility,
} from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";
import type {
  CreateTadabburInput,
  UpdateTadabburInput,
} from "./tadabbur.schema";

async function maybeAwardTadabburStar(params: {
  userId: string;
  visibility: TadabburVisibility;
  status: TadabburStatus;
  content: string;
  localDate?: string;
}): Promise<boolean> {
  if (
    params.visibility !== TadabburVisibility.PUBLIC ||
    params.status !== TadabburStatus.PUBLISHED ||
    params.content.trim().length < 100
  ) {
    return false;
  }

  const dateKey = params.localDate ?? new Date().toISOString().slice(0, 10);
  const referenceId = `TADABBUR_PUBLIC_${dateKey}_${params.userId}`;

  const existing = await prisma.starLedger.findUnique({
    where: { referenceId },
  });
  if (existing) {
    return false;
  }

  await prisma.starLedger.create({
    data: {
      userId: params.userId,
      amount: 3,
      sourceType: StarSourceType.TADABBUR_PUBLIC,
      referenceId,
      monthKey: dateKey.slice(0, 7),
    },
  });

  return true;
}

export async function listMyTadabbur(userId: string) {
  return prisma.tadabburEntry.findMany({
    where: { userId },
    orderBy: { updatedAt: "desc" },
  });
}

export async function listPublicTadabbur() {
  return prisma.tadabburEntry.findMany({
    where: {
      visibility: TadabburVisibility.PUBLIC,
      status: TadabburStatus.PUBLISHED,
    },
    orderBy: { createdAt: "desc" },
    take: 30,
    include: {
      user: {
        select: {
          id: true,
          profile: {
            select: {
              fullName: true,
              username: true,
              avatarUrl: true,
            },
          },
        },
      },
    },
  });
}

export async function createTadabbur(
  userId: string,
  input: CreateTadabburInput,
) {
  const entry = await prisma.tadabburEntry.create({
    data: {
      userId,
      ayahRefs: input.ayahRefs,
      content: input.content,
      whatToCarry: input.whatToCarry || null,
      visibility: input.visibility,
      status: input.status,
    },
  });

  const starAwarded = await maybeAwardTadabburStar({
    userId,
    visibility: entry.visibility,
    status: entry.status,
    content: entry.content,
    localDate: input.localDate,
  });

  return { entry, starAwarded };
}

export async function updateTadabbur(
  userId: string,
  entryId: string,
  input: UpdateTadabburInput,
) {
  const existing = await prisma.tadabburEntry.findFirst({
    where: { id: entryId, userId },
  });
  if (!existing) {
    throw new AppError("Catatan tadabbur tidak ditemukan", 404);
  }

  const entry = await prisma.tadabburEntry.update({
    where: { id: entryId },
    data: {
      ayahRefs: input.ayahRefs ?? undefined,
      content: input.content ?? undefined,
      whatToCarry:
        input.whatToCarry === undefined ? undefined : input.whatToCarry || null,
      visibility: input.visibility ?? undefined,
      status: input.status ?? undefined,
    },
  });

  const starAwarded = await maybeAwardTadabburStar({
    userId,
    visibility: entry.visibility,
    status: entry.status,
    content: entry.content,
    localDate: input.localDate,
  });

  return { entry, starAwarded };
}

export async function deleteTadabbur(userId: string, entryId: string) {
  const existing = await prisma.tadabburEntry.findFirst({
    where: { id: entryId, userId },
  });
  if (!existing) {
    throw new AppError("Catatan tadabbur tidak ditemukan", 404);
  }

  await prisma.tadabburEntry.delete({ where: { id: entryId } });
}
