import crypto from "crypto";
import { prisma } from "@/lib/db";

const CODE_TTL_MS = 5 * 60 * 1000; // 5 minutes

export interface PendingVerification {
  userId: string;
  role: string;
  organizationId: string | null;
}

/**
 * Generate a random 6-digit login/verification code for a user and persist
 * it (DB-backed, unlike an in-memory store, so it survives multi-instance
 * deploys and server restarts). Does not invalidate prior pending codes —
 * `verifyCode` only ever accepts the most recent one.
 */
export async function createVerificationCode(
  userId: string,
  role: string,
  organizationId: string | null
): Promise<string> {
  const code = String(crypto.randomInt(100000, 999999));
  await prisma.loginOtp.create({
    data: {
      userId,
      code,
      role,
      organizationId,
      expiresAt: new Date(Date.now() + CODE_TTL_MS),
    },
  });
  return code;
}

/**
 * Verify a code for a given user. Returns the role/org it was issued for on
 * success, null on failure. The code is consumed (marked used) on success.
 */
export async function verifyCode(
  userId: string,
  code: string
): Promise<PendingVerification | null> {
  const pending = await prisma.loginOtp.findFirst({
    where: { userId, code, consumedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!pending) return null;

  await prisma.loginOtp.update({
    where: { id: pending.id },
    data: { consumedAt: new Date() },
  });

  return { userId: pending.userId, role: pending.role, organizationId: pending.organizationId };
}

/** Peek at the most recent still-valid pending code for a user (for resend). */
export async function getPendingVerification(
  userId: string
): Promise<PendingVerification | null> {
  const pending = await prisma.loginOtp.findFirst({
    where: { userId, consumedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!pending) return null;
  return { userId: pending.userId, role: pending.role, organizationId: pending.organizationId };
}

/** Consume the most recent pending code regardless of its value (dev bypass only). */
export async function consumePendingVerification(
  userId: string
): Promise<PendingVerification | null> {
  const pending = await prisma.loginOtp.findFirst({
    where: { userId, consumedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!pending) return null;

  await prisma.loginOtp.update({
    where: { id: pending.id },
    data: { consumedAt: new Date() },
  });

  return { userId: pending.userId, role: pending.role, organizationId: pending.organizationId };
}
