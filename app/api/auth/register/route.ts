// app/api/auth/register/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(100),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const { name, email, password, phone } = parsed.data;

    // Check if email already exists
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      return NextResponse.json(
        { success: false, error: "This email is already registered. Please sign in." },
        { status: 400 }
      );
    }

    // Hash password
    const hash = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hash,
        phone: phone || null,
        role: "USER",
        emailVerified: new Date(),
        profile: {
          create: {},
        },
        notifications: {
          create: {
            title: "Welcome to SheCare! 🌸",
            message: "Your safety journey starts here. Add emergency contacts to get started.",
            type: "system",
          },
        },
      },
    });

    return NextResponse.json(
      { success: true, data: { userId: user.id } },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Register error:", error);
    // Handle unique constraint violation
    if (error.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "This email is already registered." },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: "Registration failed. Please try again." },
      { status: 500 }
    );
  }
}
