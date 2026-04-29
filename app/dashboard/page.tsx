import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SosButton } from "@/components/dashboard/SosButton";
import { SafetyScoreWidget, QuickActions, RecentNotifications, WellnessWidget, RideHistoryWidget, OrdersWidget, PeriodWidget, EmergencyContactsWidget } from "@/components/dashboard/widgets";
import { calculatePeriodInsights } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [profile, contacts, recentOrders, activeSos, periodLogs, recentRides, notifications] =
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
      }),
      prisma.notification.findMany({
        where: { userId, isRead: false },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  const periodInsights = calculatePeriodInsights(
    periodLogs.map((l) => ({ startDate: l.startDate, cycleLength: l.cycleLength }))
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="font-cormorant text-3xl font-light text-white">
            Good {greeting},{" "}
            <em className="gradient-text">{session!.user.name?.split(" ")[0] ?? "there"}</em> 👋
          </h1>
          <p className="text-sm text-white/50 mt-1">Here&apos;s your safety overview for today</p>
        </div>
        {activeSos && (
          <div className="px-4 py-2 rounded-full bg-red-500/20 border border-red-500/40 text-red-400 text-sm font-semibold animate-pulse">
            🚨 SOS Active
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <SosButton />
        <SafetyScoreWidget score={profile?.safetyScore ?? 80} contactCount={contacts.length} />
        <QuickActions />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <PeriodWidget insights={periodInsights} />
        <WellnessWidget />
        <EmergencyContactsWidget contacts={contacts} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <RideHistoryWidget rides={recentRides as any} />
        <OrdersWidget orders={recentOrders as any} />
        <RecentNotifications notifications={notifications} />
      </div>
    </div>
  );
}
