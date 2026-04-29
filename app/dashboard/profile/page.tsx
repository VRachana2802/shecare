// app/dashboard/profile/page.tsx
"use client";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { toast } from "@/components/ui/Toaster";

export default function ProfilePage() {
  const { data: session } = useSession();
  const [profile, setProfile] = useState<any>(null);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newContact, setNewContact] = useState({ name: "", phone: "", relationship: "" });
  const [showAddContact, setShowAddContact] = useState(false);
  const [form, setForm] = useState({ name: "", bio: "", bloodGroup: "", medicalNotes: "", city: "", state: "" });

  useEffect(() => {
    fetch("/api/user/profile")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setProfile(d.data);
          setContacts(d.data.emergencyContacts || []);
          setForm({
            name: d.data.name || "",
            bio: d.data.profile?.bio || "",
            bloodGroup: d.data.profile?.bloodGroup || "",
            medicalNotes: d.data.profile?.medicalNotes || "",
            city: d.data.profile?.city || "",
            state: d.data.profile?.state || "",
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function saveProfile() {
    setSaving(true);
    const res = await fetch("/api/user/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const d = await res.json();
    setSaving(false);
    if (d.success) toast("Profile updated!", "success");
    else toast("Failed to save", "error");
  }

  async function addContact() {
    if (!newContact.name || !newContact.phone || !newContact.relationship) return;
    const res = await fetch("/api/user/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "add-contact", data: newContact }) });
    const d = await res.json();
    if (d.success) {
      setContacts((c) => [...c, d.data]);
      setNewContact({ name: "", phone: "", relationship: "" });
      setShowAddContact(false);
      toast("Contact added!", "success");
    } else toast(d.error, "error");
  }

  async function removeContact(id: string) {
    await fetch("/api/user/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "remove-contact", contactId: id }) });
    setContacts((c) => c.filter((x) => x.id !== id));
    toast("Contact removed", "info");
  }

  const avatarColors = ["from-purple-500 to-pink-500", "from-blue-500 to-purple-500", "from-green-500 to-blue-500", "from-amber-500 to-orange-500"];

  if (loading) return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => <div key={i} className="glass-card h-32 shimmer" />)}
    </div>
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <h1 className="font-cormorant text-3xl font-light text-white">My <em className="gradient-text">Profile</em></h1>

      {/* Avatar + Basic Info */}
      <div className="glass-card p-6 flex items-start gap-5 flex-wrap">
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-3xl font-black text-white font-syne flex-shrink-0">
          {form.name?.[0] || session?.user?.name?.[0] || "U"}
        </div>
        <div className="flex-1">
          <h3 className="font-syne font-bold text-xl text-white">{form.name || session?.user?.name}</h3>
          <p className="text-sm text-white/50">{session?.user?.email}</p>
          <div className="flex gap-2 mt-2 flex-wrap">
            {profile?.profile?.city && <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-300 border border-purple-500/20">📍 {profile.profile.city}</span>}
            {profile?.profile?.bloodGroup && <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/10 text-red-300 border border-red-500/20">🩸 {profile.profile.bloodGroup}</span>}
            <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-300 border border-green-500/20">✓ Verified</span>
          </div>
        </div>
      </div>

      {/* Profile Form */}
      <div className="glass-card p-6 space-y-4">
        <h3 className="font-syne font-semibold text-white">Personal Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { label: "Full Name", key: "name", placeholder: "Your full name" },
            { label: "City", key: "city", placeholder: "Chennai" },
            { label: "State", key: "state", placeholder: "Tamil Nadu" },
            { label: "Blood Group", key: "bloodGroup", placeholder: "O+, A-, B+…" },
          ].map((f) => (
            <div key={f.key}>
              <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">{f.label}</label>
              <input
                value={(form as any)[f.key]}
                onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                className="w-full px-4 py-2.5 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 transition-all"
              />
            </div>
          ))}
        </div>
        <div>
          <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Bio</label>
          <textarea value={form.bio} onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))} rows={2} placeholder="A little about yourself…" className="w-full px-4 py-2.5 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 resize-none transition-all" />
        </div>
        <div>
          <label className="block text-xs text-white/40 uppercase tracking-widest mb-1.5">Medical Notes (visible to emergency contacts)</label>
          <textarea value={form.medicalNotes} onChange={(e) => setForm((p) => ({ ...p, medicalNotes: e.target.value }))} rows={2} placeholder="Allergies, medications, conditions…" className="w-full px-4 py-2.5 rounded-xl bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50 resize-none transition-all" />
        </div>
        <button onClick={saveProfile} disabled={saving} className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60">
          {saving ? "Saving…" : "Save Changes →"}
        </button>
      </div>

      {/* Emergency Contacts */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-syne font-semibold text-white">Emergency Contacts <span className="text-white/30 text-sm font-normal">({contacts.length}/5)</span></h3>
          {contacts.length < 5 && (
            <button onClick={() => setShowAddContact(!showAddContact)} className="text-xs text-purple-400 hover:text-purple-300 font-semibold">+ Add Contact</button>
          )}
        </div>

        {showAddContact && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-white/3 border border-white/10">
            {[
              { key: "name", placeholder: "Full name" },
              { key: "phone", placeholder: "+91 98765 43210" },
              { key: "relationship", placeholder: "Mother, Sister, Friend…" },
            ].map((f) => (
              <input key={f.key} value={(newContact as any)[f.key]} onChange={(e) => setNewContact((p) => ({ ...p, [f.key]: e.target.value }))} placeholder={f.placeholder} className="px-3 py-2.5 rounded-lg bg-white/4 border border-white/10 text-white text-sm placeholder-white/20 outline-none focus:border-purple-500/50" />
            ))}
            <div className="sm:col-span-3 flex gap-2">
              <button onClick={addContact} className="gradient-btn px-4 py-2 rounded-lg text-xs font-semibold flex-1">Add →</button>
              <button onClick={() => setShowAddContact(false)} className="px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-xs text-white/50 hover:text-white transition-all">Cancel</button>
            </div>
          </motion.div>
        )}

        {contacts.length === 0 ? (
          <p className="text-white/30 text-sm text-center py-4">No emergency contacts. Add at least one for SOS alerts.</p>
        ) : (
          <div className="space-y-3">
            {contacts.map((c, i) => (
              <div key={c.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/4 border border-white/8">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatarColors[i % avatarColors.length]} flex items-center justify-center text-sm font-bold text-white flex-shrink-0`}>
                  {c.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white">{c.name}</p>
                  <p className="text-xs text-white/40">{c.phone} · {c.relationship}</p>
                </div>
                <button onClick={() => removeContact(c.id)} className="text-white/20 hover:text-red-400 transition-all text-sm px-2">✕</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
