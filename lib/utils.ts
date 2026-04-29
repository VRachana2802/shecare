// lib/utils.ts
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateOtp(length = 6): string {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");
}

export function generateRideOtp(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

export function formatCurrency(amount: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency }).format(amount);
}

export function formatDate(date: Date | string, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric", month: "short", year: "numeric", ...options,
  }).format(new Date(date));
}

export function getRelativeTime(date: Date | string): string {
  const diff = Date.now() - new Date(date).getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function calculatePeriodInsights(logs: { startDate: Date; cycleLength: number }[]) {
  if (!logs.length) return null;
  const last = logs[0];
  const nextPeriod = new Date(last.startDate);
  nextPeriod.setDate(nextPeriod.getDate() + last.cycleLength);
  const ovulation = new Date(last.startDate);
  ovulation.setDate(ovulation.getDate() + last.cycleLength - 14);
  const daysUntil = Math.ceil((nextPeriod.getTime() - Date.now()) / 86400000);
  
  let phase: "menstrual" | "follicular" | "ovulation" | "luteal" = "follicular";
  const dayInCycle = Math.floor((Date.now() - last.startDate.getTime()) / 86400000);
  if (dayInCycle <= 5) phase = "menstrual";
  else if (dayInCycle <= 13) phase = "follicular";
  else if (dayInCycle <= 16) phase = "ovulation";
  else phase = "luteal";

  return { nextPeriod, ovulation, daysUntil, phase, cycleLength: last.cycleLength };
}

export function getGoogleMapsLink(lat: number, lng: number): string {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export async function getCurrentPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 })
  );
}

export const PHASE_COLORS = {
  menstrual: "from-red-500 to-pink-500",
  follicular: "from-purple-500 to-blue-500",
  ovulation: "from-green-500 to-teal-500",
  luteal: "from-amber-500 to-orange-500",
};

export const PHASE_LABELS = {
  menstrual: "Menstrual Phase",
  follicular: "Follicular Phase",
  ovulation: "Ovulation Phase",
  luteal: "Luteal Phase",
};
