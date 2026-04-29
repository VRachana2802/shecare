// app/api/safezones/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const lat = parseFloat(searchParams.get("lat") || "0");
  const lng = parseFloat(searchParams.get("lng") || "0");

  const zones = await prisma.safeZone.findMany({
    where: { isVerified: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return NextResponse.json({ success: true, data: zones });
}

// Report unsafe area (creates incident + returns heatmap data)
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { latitude, longitude, address, description } = await req.json();

  await prisma.incident.create({
    data: {
      userId: session.user.id,
      type: "UNSAFE_AREA",
      description: description || "User reported unsafe area",
      latitude,
      longitude,
      address,
      isAnonymous: true,
    },
  });

  // Get all unsafe area incidents as heatmap data
  const incidents = await prisma.incident.findMany({
    where: { type: "UNSAFE_AREA", latitude: { not: null }, longitude: { not: null } },
    select: { latitude: true, longitude: true, createdAt: true },
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return NextResponse.json({ success: true, data: incidents });
}
