// hooks/useLocation.ts
import { useState, useEffect, useCallback } from "react";

export function useLocation(opts?: { watch?: boolean; onUpdate?: (pos: GeolocationPosition) => void }) {
  const [position, setPosition] = useState<GeolocationPosition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const getPosition = useCallback(async () => {
    if (!navigator.geolocation) { setError("Geolocation not supported"); return null; }
    setLoading(true);
    return new Promise<GeolocationPosition | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => { setPosition(pos); setError(null); setLoading(false); resolve(pos); opts?.onUpdate?.(pos); },
        (err) => { setError(err.message); setLoading(false); resolve(null); },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  }, [opts]);

  useEffect(() => {
    if (!opts?.watch) return;
    const id = navigator.geolocation.watchPosition(
      (pos) => { setPosition(pos); setError(null); opts?.onUpdate?.(pos); },
      (err) => setError(err.message),
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [opts?.watch]);

  return { position, error, loading, getPosition };
}

// hooks/useRealtime.ts
import { useEffect, useRef } from "react";
import { getPusherClient } from "@/lib/pusher";
import type PusherClient from "pusher-js";

export function useChannel(channelName: string, events: Record<string, (data: any) => void>) {
  const channelRef = useRef<ReturnType<PusherClient["subscribe"]> | null>(null);

  useEffect(() => {
    if (!channelName) return;
    const pusher = getPusherClient();
    if (!pusher) return;

    const channel = pusher.subscribe(channelName);
    channelRef.current = channel;

    Object.entries(events).forEach(([event, handler]) => {
      channel.bind(event, handler);
    });

    return () => {
      Object.keys(events).forEach((event) => channel.unbind(event));
      pusher.unsubscribe(channelName);
    };
  }, [channelName]);
}

// hooks/useProfile.ts
import { useState, useEffect } from "react";

export function useProfile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => r.json())
      .then((d) => { if (d.success) setProfile(d.data); else setError(d.error); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function updateProfile(data: any) {
    const res = await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const d = await res.json();
    if (d.success) setProfile((p: any) => ({ ...p, ...data }));
    return d;
  }

  return { profile, loading, error, updateProfile };
}

// hooks/useSos.ts
import { useState } from "react";
import { useLocation } from "./useLocation";

export function useSos() {
  const { getPosition } = useLocation();
  const [triggering, setTriggering] = useState(false);
  const [resolving, setResolving] = useState(false);

  async function triggerSos(address?: string) {
    setTriggering(true);
    try {
      const pos = await getPosition();
      const body = pos
        ? { latitude: pos.coords.latitude, longitude: pos.coords.longitude, accuracy: pos.coords.accuracy, address }
        : { latitude: 0, longitude: 0, address: address || "Location unavailable" };

      const res = await fetch("/api/sos/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return await res.json();
    } finally { setTriggering(false); }
  }

  async function resolveSos(alertId: string, notes?: string) {
    setResolving(true);
    try {
      const res = await fetch("/api/sos/create", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId, notes }),
      });
      return await res.json();
    } finally { setResolving(false); }
  }

  return { triggerSos, resolveSos, triggering, resolving };
}
