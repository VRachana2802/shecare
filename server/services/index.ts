// server/services/dashboardService.ts
import { prisma } from "@/lib/prisma";

export async function getDashboardData(userId: string) {
  const [profile, contacts, orders, activeSos, periodLogs, rides, notifications, activeTrip] =
    await Promise.all([
      prisma.profile.findUnique({ where: { userId } }),
      prisma.emergencyContact.findMany({ where: { userId }, take: 5 }),
      prisma.order.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        take: 3,
        include: { items: { take: 1, include: { product: { select: { name: true } } } } },
      }),
      prisma.sosAlert.findFirst({ where: { userId, status: "ACTIVE" } }),
      prisma.periodLog.findMany({ where: { userId }, orderBy: { startDate: "desc" }, take: 3 }),
      prisma.ride.findMany({
        where: { passengerId: userId },
        orderBy: { requestedAt: "desc" },
        take: 3,
        include: { driver: { include: { user: { select: { name: true } } } } },
      }),
      prisma.notification.findMany({
        where: { userId, isRead: false },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
      prisma.trip.findFirst({ where: { userId, status: "ACTIVE" } }),
    ]);

  return { profile, contacts, orders, activeSos, periodLogs, rides, notifications, activeTrip };
}

// server/services/sosService.ts
export async function resolveSosById(alertId: string, userId: string) {
  return prisma.sosAlert.update({
    where: { id: alertId, userId },
    data: { status: "RESOLVED", resolvedAt: new Date() },
  });
}

export async function getActiveSos(userId: string) {
  return prisma.sosAlert.findFirst({ where: { userId, status: "ACTIVE" }, orderBy: { createdAt: "desc" } });
}

// server/services/userService.ts
export async function getUserWithProfile(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: true,
      emergencyContacts: true,
      _count: { select: { orders: true, incidents: true, periodLogs: true, rideBookings: true } },
    },
  });
}

export async function getSafetyScore(userId: string): Promise<number> {
  const [contactCount, hasProfile, hasPeriodLog] = await Promise.all([
    prisma.emergencyContact.count({ where: { userId } }),
    prisma.profile.findFirst({ where: { userId, bloodGroup: { not: null } } }),
    prisma.periodLog.count({ where: { userId } }),
  ]);
  let score = 60;
  score += Math.min(contactCount * 8, 24); // up to +24 for contacts
  if (hasProfile) score += 8;
  if (hasPeriodLog > 0) score += 8;
  return Math.min(score, 100);
}

// server/middleware/rateLimit.ts
const requestCounts = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(identifier: string, maxRequests = 10, windowMs = 60000): boolean {
  const now = Date.now();
  const record = requestCounts.get(identifier);

  if (!record || now > record.resetAt) {
    requestCounts.set(identifier, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (record.count >= maxRequests) return false;
  record.count++;
  return true;
}
