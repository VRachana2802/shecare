// app/api/incidents/report/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer, CHANNELS, EVENTS } from "@/lib/pusher";
import { z } from "zod";

const incidentSchema = z.object({
  type: z.enum(["HARASSMENT", "ASSAULT", "STALKING", "UNSAFE_AREA", "OTHER"]),
  description: z.string().min(20),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  address: z.string().optional(),
  evidence: z.array(z.string()).default([]),
  isAnonymous: z.boolean().default(false),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const data = incidentSchema.parse(await req.json());
    const incident = await prisma.incident.create({
      data: { userId: session.user.id, ...data },
    });

    // Alert admin
    await pusherServer.trigger(CHANNELS.ADMIN, EVENTS.ADMIN_ALERT, {
      type: "incident",
      incidentId: incident.id,
      incidentType: incident.type,
      message: `New ${incident.type} incident reported`,
    });

    return NextResponse.json({ success: true, data: { incidentId: incident.id } }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const isAdmin = session.user.role === "ADMIN";
  const incidents = await prisma.incident.findMany({
    where: isAdmin ? {} : { userId: session.user.id },
    include: {
      user: isAdmin ? { select: { name: true, email: true } } : false,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: incidents });
}
