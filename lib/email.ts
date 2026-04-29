// lib/email.ts
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const brandColor = "#7c3aed";
const baseTemplate = (content: string, title: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#0a0a1a;font-family:'Segoe UI',sans-serif">
  <div style="max-width:560px;margin:0 auto;padding:40px 20px">
    <div style="text-align:center;margin-bottom:32px">
      <h1 style="margin:0;font-size:28px;font-weight:800;background:linear-gradient(135deg,#fff,#f472b6);-webkit-background-clip:text;color:transparent">SheCare</h1>
      <p style="margin:4px 0 0;color:#a78bfa;font-size:13px">Protecting Her. Empowering Her.</p>
    </div>
    <div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:32px">
      ${content}
    </div>
    <p style="text-align:center;color:#6b7280;font-size:12px;margin-top:24px">
      © 2026 SheCare Technologies Pvt. Ltd. · <a href="#" style="color:${brandColor}">Privacy Policy</a>
    </p>
  </div>
</body>
</html>`;

export async function sendWelcomeEmail(email: string, name: string) {
  const content = `
    <h2 style="color:#fff;margin:0 0 16px">Welcome, ${name}! 🌸</h2>
    <p style="color:#d1d5db;line-height:1.7">You're now part of the SheCare sisterhood — a community of 1M+ women staying safe and empowered together.</p>
    <div style="margin:24px 0;padding:16px;background:rgba(124,58,237,0.1);border-radius:10px;border-left:3px solid ${brandColor}">
      <p style="color:#a78bfa;margin:0;font-size:14px">💡 First step: Set up your emergency contacts in your dashboard.</p>
    </div>
    <a href="${process.env.NEXTAUTH_URL}/dashboard" style="display:inline-block;padding:12px 28px;background:linear-gradient(135deg,${brandColor},#ec4899);color:#fff;border-radius:50px;text-decoration:none;font-weight:600;margin-top:8px">Go to Dashboard →</a>
  `;
  await transporter.sendMail({
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to: email,
    subject: "Welcome to SheCare 🌸 — Your Safety Journey Begins",
    html: baseTemplate(content, "Welcome to SheCare"),
  });
}

export async function sendSosAlertEmail(email: string, userName: string, alertUserName: string, location: string, mapsLink: string) {
  const content = `
    <div style="text-align:center;margin-bottom:20px">
      <span style="font-size:48px">🚨</span>
    </div>
    <h2 style="color:#ef4444;margin:0 0 12px;text-align:center">SOS ALERT</h2>
    <p style="color:#d1d5db;text-align:center"><strong style="color:#fff">${alertUserName}</strong> has triggered an emergency SOS alert.</p>
    <div style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.3);border-radius:10px;padding:16px;margin:20px 0">
      <p style="margin:0;color:#fca5a5;font-size:14px">📍 <strong>Last Known Location:</strong><br>${location}</p>
    </div>
    <a href="${mapsLink}" style="display:block;text-align:center;padding:12px 28px;background:#ef4444;color:#fff;border-radius:50px;text-decoration:none;font-weight:700;margin:16px 0">View Live Location →</a>
    <p style="color:#9ca3af;font-size:12px;text-align:center">Please check on ${alertUserName} immediately or contact emergency services.</p>
  `;
  await transporter.sendMail({
    from: `"SheCare Emergency" <${process.env.FROM_EMAIL}>`,
    to: email,
    subject: `🚨 URGENT: ${alertUserName} sent an SOS Alert`,
    html: baseTemplate(content, "SOS Alert"),
  });
}

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  const content = `
    <h2 style="color:#fff;margin:0 0 16px">Reset Your Password</h2>
    <p style="color:#d1d5db;line-height:1.7">We received a request to reset your password. Click the button below to create a new password. This link expires in 1 hour.</p>
    <a href="${resetUrl}" style="display:inline-block;padding:12px 28px;background:linear-gradient(135deg,${brandColor},#ec4899);color:#fff;border-radius:50px;text-decoration:none;font-weight:600;margin:20px 0">Reset Password →</a>
    <p style="color:#6b7280;font-size:12px;margin-top:16px">If you didn't request this, please ignore this email. Your account is safe.</p>
  `;
  await transporter.sendMail({
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to: email,
    subject: "SheCare — Reset Your Password",
    html: baseTemplate(content, "Reset Password"),
  });
}

export async function sendOtpEmail(email: string, otp: string) {
  const content = `
    <h2 style="color:#fff;margin:0 0 16px">Your Login OTP</h2>
    <p style="color:#d1d5db">Use this OTP to verify your identity. Valid for 10 minutes.</p>
    <div style="text-align:center;margin:28px 0">
      <span style="font-size:40px;font-weight:800;letter-spacing:12px;color:#a78bfa">${otp}</span>
    </div>
    <p style="color:#6b7280;font-size:12px">Never share this OTP with anyone, including SheCare support.</p>
  `;
  await transporter.sendMail({
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to: email,
    subject: `SheCare OTP: ${otp}`,
    html: baseTemplate(content, "Login OTP"),
  });
}
