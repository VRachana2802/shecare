// app/track/[token]/page.tsx
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/utils";

export default async function PublicTrackPage({ params }: { params: { token: string } }) {
  const trip = await prisma.trip.findUnique({
    where: { shareToken: params.token },
    include: {
      user: { select: { name: true, phone: true } },
      locationUpdates: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  if (!trip) return notFound();

  const lastPos = trip.locationUpdates[0];
  const mapsUrl = lastPos
    ? `https://www.google.com/maps?q=${lastPos.latitude},${lastPos.longitude}`
    : null;

  return (
    <div className="min-h-screen bg-navy flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md space-y-5">
        {/* Header */}
        <div className="text-center">
          <div className="font-syne font-black text-3xl gradient-text mb-1">SheCare</div>
          <p className="text-white/40 text-sm">Live Journey Tracker</p>
        </div>

        {/* User card */}
        <div className="glass-card p-5 text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-2xl font-black text-white font-syne mx-auto mb-3">
            {trip.user.name?.[0] || "?"}
          </div>
          <h2 className="font-syne font-bold text-white text-lg">{trip.user.name || "She"}</h2>
          <p className="text-sm text-white/40 mt-0.5">is on a tracked journey</p>
          <div className={`mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold ${trip.status === "ACTIVE" ? "bg-green-500/15 text-green-400 border border-green-500/25" : trip.status === "COMPLETED" ? "bg-blue-500/15 text-blue-400 border border-blue-500/25" : "bg-gray-500/15 text-gray-400 border border-gray-500/25"}`}>
            {trip.status === "ACTIVE" && <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />}
            {trip.status === "ACTIVE" ? "Journey Active" : trip.status === "COMPLETED" ? "✅ Arrived Safely" : trip.status}
          </div>
        </div>

        {/* Trip details */}
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-green-400">📍</span>
            <div>
              <p className="text-xs text-white/40">From</p>
              <p className="text-sm font-semibold text-white">{trip.startAddress || `${trip.startLatitude.toFixed(5)}, ${trip.startLongitude.toFixed(5)}`}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="mt-0.5 text-red-400">🏁</span>
            <div>
              <p className="text-xs text-white/40">To</p>
              <p className="text-sm font-semibold text-white">{trip.endAddress || "Destination"}</p>
            </div>
          </div>
          {trip.estimatedArrival && (
            <div className="flex items-start gap-3">
              <span className="mt-0.5">⏱️</span>
              <div>
                <p className="text-xs text-white/40">Expected Arrival</p>
                <p className="text-sm font-semibold text-white">{formatDate(trip.estimatedArrival, { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" })}</p>
              </div>
            </div>
          )}
          {lastPos && (
            <div className="flex items-start gap-3">
              <span className="mt-0.5">🛰️</span>
              <div>
                <p className="text-xs text-white/40">Last Location Update</p>
                <p className="text-sm font-semibold text-white">{lastPos.latitude.toFixed(5)}, {lastPos.longitude.toFixed(5)}</p>
                <p className="text-xs text-white/30">{formatDate(lastPos.createdAt, { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</p>
              </div>
            </div>
          )}
        </div>

        {/* Map CTA */}
        {mapsUrl && (
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="block gradient-btn py-3 rounded-xl text-center font-semibold text-sm">
            📍 View Live on Google Maps →
          </a>
        )}

        {trip.status === "COMPLETED" && trip.safelyArrived && (
          <div className="glass-card p-4 text-center border-green-500/25 bg-green-500/5">
            <p className="text-green-400 font-semibold">✅ {trip.user.name} has confirmed safe arrival!</p>
            <p className="text-xs text-white/40 mt-1">{trip.completedAt ? formatDate(trip.completedAt, { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" }) : ""}</p>
          </div>
        )}

        <p className="text-center text-xs text-white/20">This tracking link was shared via SheCare · shecare.in</p>
      </div>
    </div>
  );
}
