import { handleSchedule } from "@vercel/schedules";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Private Vercel Schedule target (runs daily via vercel.json) to keep
 * Supabase Free Tier PostgreSQL awake and clean up expired rate-limit rows.
 */
export const POST = handleSchedule(async (metadata) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    await prisma.rateLimitBucket.deleteMany({
      where: { resetAt: { lte: new Date() } },
    });
  } catch (error) {
    console.error("Supabase keepalive schedule failed", metadata.executionId, error);
    throw error;
  }
});
