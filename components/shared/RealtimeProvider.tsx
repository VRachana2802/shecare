// components/shared/RealtimeProvider.tsx
"use client";
import { useEffect } from "react";
import { getPusherClient, CHANNELS, EVENTS } from "@/lib/pusher";
import { useNotifStore, useSosStore } from "@/lib/store";

interface Props {
  userId: string;
  children: React.ReactNode;
}

export function RealtimeProvider({ userId, children }: Props) {
  const { increment } = useNotifStore();
  const { activate } = useSosStore();

  useEffect(() => {
    const pusher = getPusherClient();
    if (!pusher) return;

    const notifChannel = pusher.subscribe(CHANNELS.NOTIFICATIONS(userId));
    notifChannel.bind(EVENTS.NOTIFICATION_NEW, (data: any) => {
      increment();
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(data.title, { body: data.message, icon: "/icon.svg" });
      }
    });

    const sosChannel = pusher.subscribe(CHANNELS.SOS(userId));
    sosChannel.bind(EVENTS.SOS_TRIGGERED, (data: any) => {
      activate(data.alertId);
    });

    // Request notification permission
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    return () => {
      pusher.unsubscribe(CHANNELS.NOTIFICATIONS(userId));
      pusher.unsubscribe(CHANNELS.SOS(userId));
    };
  }, [userId]);

  return <>{children}</>;
}
