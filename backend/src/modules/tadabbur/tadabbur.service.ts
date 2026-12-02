import {
  TadabburStatus,
  TadabburVisibility,
} from "@prisma/client";
import { prisma } from "../../config/prisma";
import { AppError } from "../../middlewares/error.middleware";
import type {
  CreateTadabburInput,
  UpdateTadabburInput,
} from "./tadabbur.schema";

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

  return { entry };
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

  return { entry };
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
