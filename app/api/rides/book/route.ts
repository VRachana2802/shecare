import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateRideOtp, calculateDistance } from "@/lib/utils";
import { z } from "zod";

const rideSchema = z.object({
  pickupLat: z.number(),
  pickupLng: z.number(),
  dropLat: z.number(),
  dropLng: z.number(),
  pickupAddress: z.string().optional(),
  dropAddress: z.string().optional(),
});

const RATE_PER_KM = 12;

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const data = rideSchema.parse(await req.json());

    const availableDrivers = await prisma.driver.findMany({
      where: { isVerified: true, isAvailable: true },
    });

    let nearestDriver: typeof availableDrivers[0] | null = null;
    let minDist = Infinity;
    for (const d of availableDrivers) {
      if (d.currentLat && d.currentLng) {
        const dist = calculateDistance(data.pickupLat, data.pickupLng, d.currentLat, d.currentLng);
        if (dist < minDist) { minDist = dist; nearestDriver = d; }
      }
    }

    const dist = calculateDistance(data.pickupLat, data.pickupLng, data.dropLat, data.dropLng);
    const fareEstimate = Math.round(dist * RATE_PER_KM + 30);
    const otp = generateRideOtp();

    const ride = await prisma.ride.create({
      data: {
        passengerId: session.user.id,
        driverId: nearestDriver?.id,
        pickupLat: data.pickupLat,
        pickupLng: data.pickupLng,
        dropLat: data.dropLat,
        dropLng: data.dropLng,
        pickupAddress: data.pickupAddress,
        dropAddress: data.dropAddress,
        fareEstimate,
        otp,
        status: nearestDriver ? "ACCEPTED" : "REQUESTED",
      },
    });

    await prisma.notification.create({
      data: {
        userId: session.user.id,
        title: nearestDriver ? "Ride Matched! 🚗" : "Finding Driver...",
        message: nearestDriver ? `Driver matched. OTP: ${otp}` : "We're finding the nearest verified female driver.",
        type: "ride",
        data: { rideId: ride.id },
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        rideId: ride.id,
        fareEstimate,
        otp,
        status: ride.status,
        driver: nearestDriver ? { vehicleType: nearestDriver.vehicleType, vehicleNumber: nearestDriver.vehicleNumber, rating: nearestDriver.rating } : null,
      },
    }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rides = await prisma.ride.findMany({
    where: { passengerId: session.user.id },
    orderBy: { requestedAt: "desc" },
    take: 10,
  });
  return NextResponse.json({ success: true, data: rides });
}
