import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";

export default async function AdminPage() {
  const session = await auth();
  if ((session?.user as any)?.role !== "ADMIN") redirect("/dashboard");

  const [users, incidents, orders, drivers, sosAlerts, revenueData] = await Promise.all([
    prisma.user.count({ where: { role: "USER" } }),
    prisma.incident.count({ where: { isReviewed: false } }),
    prisma.order.count({ where: { createdAt: { gte: new Date(Date.now() - 30 * 86400000) } } }),
    prisma.driver.count({ where: { isVerified: false } }),
    prisma.sosAlert.count({ where: { status: "ACTIVE" } }),
    prisma.payment.aggregate({ where: { status: "SUCCESS" }, _sum: { amount: true } }),
  ]);

  const recentUsers = await prisma.user.findMany({
    where: { role: "USER" },
    select: { id: true, name: true, email: true, createdAt: true, isBanned: true, isActive: true },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const recentIncidents = await prisma.incident.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  const recentOrders = await prisma.order.findMany({
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  return (
    <AdminDashboard
      stats={{ users, incidents, orders, drivers, sosAlerts, revenue: revenueData._sum.amount ?? 0 }}
      recentUsers={recentUsers}
      recentIncidents={recentIncidents}
      recentOrders={recentOrders}
    />
  );
}
