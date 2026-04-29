// app/api/user/profile/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      profile: true,
      emergencyContacts: true,
      _count: { select: { orders: true, incidents: true, periodLogs: true } },
    },
  });

  return NextResponse.json({ success: true, data: user });
}

const profileSchema = z.object({
  name: z.string().optional(),
  bio: z.string().optional(),
  dateOfBirth: z.string().optional(),
  bloodGroup: z.string().optional(),
  medicalNotes: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = profileSchema.parse(await req.json());
  const { name, ...profileData } = body;

  const [user] = await Promise.all([
    name ? prisma.user.update({ where: { id: session.user.id }, data: { name } }) : null,
    prisma.profile.upsert({
      where: { userId: session.user.id },
      update: { ...profileData, ...(profileData.dateOfBirth ? { dateOfBirth: new Date(profileData.dateOfBirth) } : {}) },
      create: { userId: session.user.id, ...profileData },
    }),
  ]);

  return NextResponse.json({ success: true, message: "Profile updated" });
}

// Emergency contacts
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { action, contactId, data } = await req.json();

  if (action === "add-contact") {
    const count = await prisma.emergencyContact.count({ where: { userId: session.user.id } });
    if (count >= 5) return NextResponse.json({ error: "Max 5 emergency contacts allowed" }, { status: 400 });

    const contact = await prisma.emergencyContact.create({
      data: { userId: session.user.id, ...data },
    });
    return NextResponse.json({ success: true, data: contact });
  }

  if (action === "remove-contact") {
    await prisma.emergencyContact.delete({ where: { id: contactId, userId: session.user.id } });
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
