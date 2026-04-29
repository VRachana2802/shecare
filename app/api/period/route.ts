// app/api/period/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculatePeriodInsights } from "@/lib/utils";
import { z } from "zod";

const periodSchema = z.object({
  startDate: z.string().transform((s) => new Date(s)),
  endDate: z.string().transform((s) => new Date(s)).optional(),
  cycleLength: z.number().int().min(21).max(40).default(28),
  symptoms: z.array(z.string()).default([]),
  mood: z.string().optional(),
  flow: z.enum(["light", "medium", "heavy"]).optional(),
  notes: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const logs = await prisma.periodLog.findMany({
    where: { userId: session.user.id },
    orderBy: { startDate: "desc" },
    take: 12,
  });

  const insights = calculatePeriodInsights(logs.map((l) => ({
    startDate: l.startDate,
    cycleLength: l.cycleLength,
  })));

  // Generate calendar events for next 3 months
  const calendarEvents: { date: string; type: string; label: string }[] = [];
  if (insights) {
    const { nextPeriod, ovulation } = insights;
    for (let i = 0; i < 3; i++) {
      const periodStart = new Date(nextPeriod);
      periodStart.setDate(periodStart.getDate() + i * insights.cycleLength);
      for (let d = 0; d < 5; d++) {
        const day = new Date(periodStart);
        day.setDate(day.getDate() + d);
        calendarEvents.push({ date: day.toISOString().split("T")[0], type: "period", label: d === 0 ? "Period Start" : "Period" });
      }
      const ovDay = new Date(ovulation);
      ovDay.setDate(ovDay.getDate() + i * insights.cycleLength);
      calendarEvents.push({ date: ovDay.toISOString().split("T")[0], type: "ovulation", label: "Ovulation" });
    }
  }

  return NextResponse.json({ success: true, data: { logs, insights, calendarEvents } });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = periodSchema.parse(await req.json());
  const log = await prisma.periodLog.create({ data: { userId: session.user.id, ...body } });

  return NextResponse.json({ success: true, data: log }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, ...data } = await req.json();
  const log = await prisma.periodLog.update({
    where: { id, userId: session.user.id },
    data,
  });
  return NextResponse.json({ success: true, data: log });
}
