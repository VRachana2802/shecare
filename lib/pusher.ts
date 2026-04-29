// lib/pusher.ts
import Pusher from "pusher";
import PusherClient from "pusher-js";

// Server-side Pusher
export const pusherServer = new Pusher({
  appId: process.env.PUSHER_APP_ID!,
  key: process.env.PUSHER_KEY!,
  secret: process.env.PUSHER_SECRET!,
  cluster: process.env.PUSHER_CLUSTER!,
  useTLS: true,
});

// Client-side Pusher singleton
let pusherClientInstance: PusherClient | null = null;

export function getPusherClient(): PusherClient {
  if (!pusherClientInstance && typeof window !== "undefined") {
    pusherClientInstance = new PusherClient(process.env.NEXT_PUBLIC_PUSHER_KEY!, {
      cluster: process.env.NEXT_PUBLIC_PUSHER_CLUSTER!,
    });
  }
  return pusherClientInstance!;
}

// Channel names
export const CHANNELS = {
  SOS: (userId: string) => `sos-${userId}`,
  LOCATION: (tripId: string) => `location-${tripId}`,
  RIDE: (rideId: string) => `ride-${rideId}`,
  NOTIFICATIONS: (userId: string) => `notifications-${userId}`,
  ADMIN: "admin-dashboard",
};

// Event names
export const EVENTS = {
  SOS_TRIGGERED: "sos:triggered",
  SOS_RESOLVED: "sos:resolved",
  LOCATION_UPDATED: "location:updated",
  RIDE_STATUS_CHANGED: "ride:status",
  NOTIFICATION_NEW: "notification:new",
  ADMIN_ALERT: "admin:alert",
};
