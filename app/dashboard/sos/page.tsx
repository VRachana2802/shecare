import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { SosButton } from "@/components/dashboard/SosButton";
import { formatDate } from "@/lib/utils";

export default async function SosPage() {
  const session = await auth();
  const userId = session!.user.id;

  const [alerts, contacts] = await Promise.all([
    prisma.sosAlert.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.emergencyContact.findMany({ where: { userId } }),
  ]);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-cormorant text-3xl font-light text-white">SOS <em className="gradient-text">Emergency Center</em></h1>
        <p className="text-white/50 text-sm mt-1">One tap to alert all your trusted contacts with your live location.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-8 flex flex-col items-center gap-6">
          <SosButton />
          <div className="w-full pt-4 border-t border-white/8">
            <p className="text-xs text-white/40 mb-3 font-semibold uppercase tracking-widest">What happens when you press SOS:</p>
            <div className="space-y-2">
              {[
                "📍 Your live GPS location is captured instantly",
                "📱 Notification sent to all trusted contacts",
                "🗺️ Google Maps link shared with your location",
                "🚨 Admin dashboard alerted immediately",
              ].map((s) => (
                <div key={s} className="text-xs text-white/60">{s}</div>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-card p-6">
          <h3 className="font-syne font-semibold text-white mb-4">Will Be Notified</h3>
          {contacts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-white/30 text-sm">No emergency contacts added</p>
              <a href="/dashboard/profile" className="text-purple-400 text-xs mt-2 block">Add contacts now →</a>
            </div>
          ) : (
            <div className="space-y-3">
              {contacts.map((c) => (
                <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/4 border border-white/8">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center font-bold text-white text-sm">
                    {c.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{c.name}</p>
                    <p className="text-xs text-white/40">{c.phone} · {c.relationship}</p>
                  </div>
                  <div className="ml-auto text-xs text-green-400">✓ Active</div>
                </div>
              ))}
            </div>
          )}
          <a href="/dashboard/profile" className="mt-4 block text-center text-xs text-purple-400 hover:text-purple-300">Manage contacts →</a>
        </div>
      </div>

      <div className="glass-card p-6">
        <h3 className="font-syne font-semibold text-white mb-4">Alert History</h3>
        {alerts.length === 0 ? (
          <p className="text-white/30 text-sm text-center py-4">No alerts sent. Stay safe! 💜</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-white/40 uppercase tracking-widest border-b border-white/8">
                  <th className="pb-3 pr-4">Date & Time</th>
                  <th className="pb-3 pr-4">Location</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3">Map</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {alerts.map((a) => (
                  <tr key={a.id} className="text-white/70">
                    <td className="py-3 pr-4 text-xs">{formatDate(a.createdAt, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</td>
                    <td className="py-3 pr-4 text-xs">{a.address ?? `${a.latitude.toFixed(4)}, ${a.longitude.toFixed(4)}`}</td>
                    <td className="py-3 pr-4">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${a.status === "ACTIVE" ? "bg-red-500/20 text-red-400" : "bg-green-500/20 text-green-400"}`}>
                        {a.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <a href={`https://maps.google.com/?q=${a.latitude},${a.longitude}`} target="_blank" rel="noopener" className="text-xs text-purple-400 hover:text-purple-300">View →</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
