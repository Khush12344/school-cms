import "server-only";
import { prisma } from "./prisma";

/**
 * Serverless-safe PostgreSQL fixed-window rate limiter using atomic upsert.
 * Safe across multiple serverless instances and cold starts.
 */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const safeKey = key.slice(0, 240);
  const resetAt = new Date(Date.now() + windowMs);

  try {
    const rows = await prisma.$queryRaw<{ count: number }[]>`
      INSERT INTO "RateLimitBucket" ("key", "count", "resetAt", "updatedAt")
      VALUES (${safeKey}, 1, ${resetAt}, NOW())
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE
          WHEN "RateLimitBucket"."resetAt" <= NOW() THEN 1
          ELSE "RateLimitBucket"."count" + 1
        END,
        "resetAt" = CASE
          WHEN "RateLimitBucket"."resetAt" <= NOW() THEN ${resetAt}
          ELSE "RateLimitBucket"."resetAt"
        END,
        "updatedAt" = NOW()
      RETURNING "count"
    `;

    // Opportunistic cleanup (~2% of calls) so expired keys do not accumulate.
    if (Math.random() < 0.02) {
      await prisma.rateLimitBucket.deleteMany({ where: { resetAt: { lte: new Date() } } }).catch(() => undefined);
    }

    const count = rows[0]?.count ?? 1;
    return count <= limit;
  } catch (error) {
    console.warn("Rate limit check failed, failing open:", error);
    return true;
  }
}

export async function clearRateLimit(key: string): Promise<void> {
  try {
    await prisma.rateLimitBucket.deleteMany({ where: { key: key.slice(0, 240) } });
  } catch {
    // ignore missing row
  }
}
