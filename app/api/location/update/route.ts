// app/api/location/update/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer, CHANNELS, EVENTS } from "@/lib/pusher";
import { z } from "zod";

const locationSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracy: z.number().optional(),
  tripId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const data = locationSchema.parse(await req.json());

    const update = await prisma.locationUpdate.create({
      data: { userId: session.user.id, ...data },
    });

    // Broadcast to trip watchers
    if (data.tripId) {
      await pusherServer.trigger(CHANNELS.LOCATION(data.tripId), EVENTS.LOCATION_UPDATED, {
        latitude: data.latitude,
        longitude: data.longitude,
        accuracy: data.accuracy,
        updatedAt: update.createdAt,
      });

      // Check for route deviation (simplified: if moved more than 500m from expected)
      // In production, compare against saved route waypoints
    }

    return NextResponse.json({ success: true, data: update });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to update location" }, { status: 500 });
  }
}

// Start a new trip
export async function PUT(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { startLat, startLng, endLat, endLng, startAddress, endAddress, estimatedMinutes } =
      await req.json();

    // End any active trips
    await prisma.trip.updateMany({
      where: { userId: session.user.id, status: "ACTIVE" },
      data: { status: "CANCELLED" },
    });

    const estimatedArrival = new Date(Date.now() + (estimatedMinutes || 30) * 60000);

    const trip = await prisma.trip.create({
      data: {
        userId: session.user.id,
        startLatitude: startLat,
        startLongitude: startLng,
        endLatitude: endLat,
        endLongitude: endLng,
        startAddress,
        endAddress,
        estimatedArrival,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ success: true, data: trip });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to start trip" }, { status: 500 });
  }
}

// Complete trip (safe arrival)
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { tripId } = await req.json();
    const trip = await prisma.trip.update({
      where: { id: tripId, userId: session.user.id },
      data: { status: "COMPLETED", safelyArrived: true, completedAt: new Date() },
    });

    // Notify emergency contacts via notification
    await prisma.notification.create({
      data: {
        userId: session.user.id,
        title: "Safe Arrival Confirmed ✅",
        message: `You've safely arrived at ${trip.endAddress || "your destination"}.`,
        type: "system",
      },
    });

    return NextResponse.json({ success: true, data: trip });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to complete trip" }, { status: 500 });
  }
}
