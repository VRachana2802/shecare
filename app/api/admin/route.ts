// app/api/admin/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function adminOnly(session: any) {
  if (!session?.user || session.user.role !== "ADMIN") return false;
  return true;
}

// Admin dashboard stats
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!adminOnly(session)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { searchParams } = new URL(req.url);
  const resource = searchParams.get("resource");

  if (resource === "stats") {
    const [users, activeAlerts, ordersToday, incidents, drivers, revenue] = await Promise.all([
      prisma.user.count({ where: { role: "USER" } }),
      prisma.sosAlert.count({ where: { status: "ACTIVE" } }),
      prisma.order.count({ where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } }),
      prisma.incident.count({ where: { isReviewed: false } }),
      prisma.driver.count({ where: { isVerified: true } }),
      prisma.payment.aggregate({ where: { status: "SUCCESS" }, _sum: { amount: true } }),
    ]);

    const weeklyUsers = await prisma.user.groupBy({
      by: ["createdAt"],
      where: { createdAt: { gte: new Date(Date.now() - 7 * 86400000) } },
      _count: true,
    });

    return NextResponse.json({
      success: true,
      data: {
        users, activeAlerts, ordersToday, incidents, drivers,
        totalRevenue: revenue._sum.amount || 0,
        weeklyUsers: weeklyUsers.length,
      },
    });
  }

  if (resource === "users") {
    const page = parseInt(searchParams.get("page") || "1");
    const search = searchParams.get("search") || "";
    const users = await prisma.user.findMany({
      where: search ? { OR: [{ name: { contains: search, mode: "insensitive" } }, { email: { contains: search, mode: "insensitive" } }] } : {},
      select: { id: true, name: true, email: true, phone: true, role: true, isActive: true, isBanned: true, createdAt: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * 20,
      take: 20,
    });
    const total = await prisma.user.count();
    return NextResponse.json({ success: true, data: users, total });
  }

  if (resource === "incidents") {
    const incidents = await prisma.incident.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ success: true, data: incidents });
  }

  if (resource === "orders") {
    const orders = await prisma.order.findMany({
      include: { user: { select: { name: true, email: true } }, payment: true },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ success: true, data: orders });
  }

  if (resource === "drivers") {
    const drivers = await prisma.driver.findMany({
      include: { user: { select: { name: true, email: true, phone: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ success: true, data: drivers });
  }

  if (resource === "sos") {
    const alerts = await prisma.sosAlert.findMany({
      include: { user: { select: { name: true, email: true, phone: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ success: true, data: alerts });
  }

  return NextResponse.json({ error: "Invalid resource" }, { status: 400 });
}

// Admin actions
export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!adminOnly(session)) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { action, targetId, data } = await req.json();

  switch (action) {
    case "ban-user":
      await prisma.user.update({ where: { id: targetId }, data: { isBanned: true } });
      return NextResponse.json({ success: true, message: "User banned" });

    case "unban-user":
      await prisma.user.update({ where: { id: targetId }, data: { isBanned: false } });
      return NextResponse.json({ success: true, message: "User unbanned" });

    case "verify-driver":
      await prisma.driver.update({ where: { id: targetId }, data: { isVerified: true } });
      return NextResponse.json({ success: true, message: "Driver verified" });

    case "review-incident":
      await prisma.incident.update({ where: { id: targetId }, data: { isReviewed: true, ...data } });
      return NextResponse.json({ success: true, message: "Incident reviewed" });

    case "update-order-status":
      await prisma.order.update({ where: { id: targetId }, data: { status: data.status } });
      return NextResponse.json({ success: true, message: "Order updated" });

    default:
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  }
}
