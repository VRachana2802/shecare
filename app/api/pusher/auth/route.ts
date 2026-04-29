// app/api/pusher/auth/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { pusherServer } from "@/lib/pusher";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = await req.formData();
  const socketId = data.get("socket_id") as string;
  const channel = data.get("channel_name") as string;

  // Only allow users to subscribe to their own channels
  const allowedChannels = [
    `sos-${session.user.id}`,
    `notifications-${session.user.id}`,
  ];

  // Admins can subscribe to admin channel
  if (session.user.role === "ADMIN") allowedChannels.push("admin-dashboard");

  if (!allowedChannels.some((c) => channel === c || channel.startsWith("location-") || channel.startsWith("ride-"))) {
    return NextResponse.json({ error: "Forbidden channel" }, { status: 403 });
  }

  const authResponse = pusherServer.authorizeChannel(socketId, channel);
  return NextResponse.json(authResponse);
}
