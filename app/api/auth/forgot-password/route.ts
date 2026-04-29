// app/api/auth/forgot-password/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendOtpEmail } from "@/lib/email";
import { generateOtp } from "@/lib/utils";
import bcrypt from "bcryptjs";
import { z } from "zod";

// In-memory OTP store (use Redis in production)
const otpStore = new Map<string, { otp: string; expires: number }>();

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    if (!email) return NextResponse.json({ success: false, error: "Email is required" }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ success: false, error: "No account found with this email" }, { status: 404 });

    const otp = generateOtp(6);
    otpStore.set(email, { otp, expires: Date.now() + 10 * 60 * 1000 }); // 10 min TTL

    await sendOtpEmail(email, otp);

    return NextResponse.json({ success: true, message: "OTP sent to your email" });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ success: false, error: "Failed to send OTP" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const schema = z.object({
      email: z.string().email(),
      otp: z.string().length(6),
      newPassword: z.string().min(8),
    });
    const { email, otp, newPassword } = schema.parse(await req.json());

    const stored = otpStore.get(email);
    if (!stored) return NextResponse.json({ success: false, error: "OTP not found. Please request a new one." }, { status: 400 });
    if (Date.now() > stored.expires) {
      otpStore.delete(email);
      return NextResponse.json({ success: false, error: "OTP has expired. Please request a new one." }, { status: 400 });
    }
    if (stored.otp !== otp) return NextResponse.json({ success: false, error: "Invalid OTP" }, { status: 400 });

    const hash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({ where: { email }, data: { passwordHash: hash } });
    otpStore.delete(email);

    return NextResponse.json({ success: true, message: "Password reset successfully" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || "Reset failed" }, { status: 500 });
  }
}
