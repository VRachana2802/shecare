// app/api/sos/create/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer, CHANNELS, EVENTS } from "@/lib/pusher";
import { sendSosAlertEmail } from "@/lib/email";
import { getGoogleMapsLink } from "@/lib/utils";
import { z } from "zod";

const sosSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = sosSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: "Invalid data" }, { status: 400 });
    }

    const { latitude, longitude, address } = parsed.data;

    // Create SOS alert in database
    const alert = await prisma.sosAlert.create({
      data: {
        userId: session.user.id,
        latitude,
        longitude,
        address,
        status: "ACTIVE",
      },
    });

    // Get user + emergency contacts
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        emergencyContacts: { where: { notifyOnSos: true } },
      },
    });

    const mapsLink = getGoogleMapsLink(latitude, longitude);

    // Send email to each emergency contact
    if (user) {
      for (const contact of user.emergencyContacts) {
        try {
          // In production, use contact.phone for SMS via Twilio
          // Here we'll use email if available
          await sendSosAlertEmail(
            `${contact.phone}@placeholder.com`, // Replace with actual logic
            contact.name,
            user.name || "She",
            address || `${latitude}, ${longitude}`,
            mapsLink
          );
        } catch (e) {
          console.error("Failed to notify contact:", contact.name, e);
        }
      }
    }

    // Realtime alert to admin dashboard
    await pusherServer.trigger(CHANNELS.SOS(session.user.id), EVENTS.SOS_TRIGGERED, {
      alertId: alert.id,
      userId: session.user.id,
      userName: session.user.name,
      latitude,
      longitude,
      address,
      mapsLink,
      createdAt: alert.createdAt,
    });

    // Admin channel notification
    await pusherServer.trigger(CHANNELS.ADMIN, EVENTS.ADMIN_ALERT, {
      type: "sos",
      message: `SOS Alert from ${session.user.name}`,
      alertId: alert.id,
    });

    // Create notification for user
    await prisma.notification.create({
      data: {
        userId: session.user.id,
        title: "SOS Alert Sent 🚨",
        message: `Emergency contacts notified. Help is on the way. Stay calm.`,
        type: "sos",
        data: { alertId: alert.id },
      },
    });

    return NextResponse.json({
      success: true,
      data: { alertId: alert.id, mapsLink },
      message: "SOS alert sent successfully",
    });
  } catch (error) {
    console.error("SOS creation error:", error);
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 });
  }
}

// Resolve SOS
export async function PATCH(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { alertId, notes } = await req.json();
    const alert = await prisma.sosAlert.update({
      where: { id: alertId, userId: session.user.id },
      data: { status: "RESOLVED", resolvedAt: new Date(), notes },
    });

    await pusherServer.trigger(CHANNELS.SOS(session.user.id), EVENTS.SOS_RESOLVED, { alertId });

    return NextResponse.json({ success: true, data: alert });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Failed to resolve" }, { status: 500 });
  }
}
