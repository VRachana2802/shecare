// prisma/seed.ts
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding SheCare database...");

  // Admin User
  const adminPassword = await bcrypt.hash("Admin@123!", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@shecare.in" },
    update: {},
    create: {
      name: "SheCare Admin",
      email: "admin@shecare.in",
      passwordHash: adminPassword,
      role: Role.ADMIN,
      emailVerified: new Date(),
      profile: {
        create: {
          city: "Mumbai",
          state: "Maharashtra",
          safetyScore: 100,
        },
      },
    },
  });
  console.log("✅ Admin created:", admin.email);

  // Demo User
  const userPassword = await bcrypt.hash("User@123!", 12);
  const user = await prisma.user.upsert({
    where: { email: "priya@example.com" },
    update: {},
    create: {
      name: "Priya Sharma",
      email: "priya@example.com",
      passwordHash: userPassword,
      role: Role.USER,
      phone: "+919876543210",
      phoneVerified: true,
      emailVerified: new Date(),
      profile: {
        create: {
          bio: "Software Engineer | Safety Advocate",
          bloodGroup: "O+",
          city: "Chennai",
          state: "Tamil Nadu",
          safetyScore: 94,
        },
      },
      emergencyContacts: {
        create: [
          { name: "Amma", phone: "+919876543211", relationship: "Mother", notifyOnSos: true },
          { name: "Sister Devi", phone: "+919876543212", relationship: "Sister", notifyOnSos: true },
          { name: "Rekha", phone: "+919876543213", relationship: "Friend", notifyOnSos: true },
        ],
      },
    },
  });
  console.log("✅ Demo user created:", user.email);

  // Demo Driver
  const driverPassword = await bcrypt.hash("Driver@123!", 12);
  const driverUser = await prisma.user.upsert({
    where: { email: "kavitha@example.com" },
    update: {},
    create: {
      name: "Kavitha M.",
      email: "kavitha@example.com",
      passwordHash: driverPassword,
      role: Role.DRIVER,
      emailVerified: new Date(),
      profile: { create: { city: "Chennai", state: "Tamil Nadu" } },
    },
  });
  await prisma.driver.upsert({
    where: { userId: driverUser.id },
    update: {},
    create: {
      userId: driverUser.id,
      licenseNumber: "TN01-20230001",
      vehicleType: "Scooty",
      vehicleNumber: "TN01AB1234",
      isVerified: true,
      isAvailable: true,
      rating: 4.9,
      totalRides: 342,
    },
  });
  console.log("✅ Demo driver created");

  // Products
  const products = [
    { name: "Whisper Ultra Clean", description: "Extra long with wings, 7 pads", price: 89, mrp: 110, category: "Sanitary Pads", brand: "Whisper", stock: 500, isFeatured: true, tags: ["sanitary", "ultra", "wings"] },
    { name: "Stayfree Secure XL", description: "Heavy flow protection, 10 pads", price: 75, mrp: 95, category: "Sanitary Pads", brand: "Stayfree", stock: 400, isFeatured: false, tags: ["sanitary", "heavy-flow"] },
    { name: "Complete Period Care Kit", description: "Pads + liners + pain relief patches + chocolate", price: 349, mrp: 450, category: "Period Kits", brand: "SheCare", stock: 200, isFeatured: true, tags: ["period-kit", "complete", "care"] },
    { name: "Menstrual Cup (Size S)", description: "Medical grade silicone, reusable 10 years", price: 599, mrp: 799, category: "Menstrual Cup", brand: "SheCup", stock: 150, isFeatured: true, tags: ["cup", "eco-friendly", "reusable"] },
    { name: "Intimate Wash", description: "pH balanced gentle formula 200ml", price: 199, mrp: 249, category: "Hygiene", brand: "Sirona", stock: 300, tags: ["hygiene", "intimate"] },
    { name: "Period Pain Relief Patches", description: "Fast-acting heat patches, pack of 5", price: 249, mrp: 299, category: "Pain Relief", brand: "SheCare", stock: 250, isFeatured: false, tags: ["pain", "relief", "patch"] },
    { name: "Self Defense Keychain Kit", description: "Alarm + pepper spray + LED light", price: 799, mrp: 999, category: "Safety", brand: "SheCare", stock: 100, isFeatured: true, tags: ["safety", "self-defense", "keychain"] },
    { name: "Overnight Maxi Pads", description: "Extended protection, 8 pads", price: 110, mrp: 135, category: "Sanitary Pads", brand: "Sofy", stock: 350, tags: ["overnight", "maxi"] },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.name.toLowerCase().replace(/\s+/g, "-") },
      update: {},
      create: { ...product, images: [`/products/${product.name.toLowerCase().replace(/\s+/g, "-")}.jpg`] },
    }).catch(() =>
      prisma.product.create({ data: { ...product, images: [] } })
    );
  }
  console.log("✅ Products seeded");

  // Safe Zones
  const safeZones = [
    { name: "Chennai Central Police Station", latitude: 13.0827, longitude: 80.2707, type: "police", address: "Park Town, Chennai - 600003", phone: "044-25384666", isVerified: true },
    { name: "Apollo Hospital Chennai", latitude: 13.0604, longitude: 80.2496, type: "hospital", address: "Greams Road, Chennai - 600006", phone: "044-28290200", isVerified: true },
    { name: "Women Shelter - T.Nagar", latitude: 13.0418, longitude: 80.2341, type: "shelter", address: "T.Nagar, Chennai - 600017", phone: "044-24341234", isVerified: true },
  ];
  for (const zone of safeZones) {
    await prisma.safeZone.create({ data: zone }).catch(() => {});
  }
  console.log("✅ Safe zones seeded");

  // Sample Period Log
  await prisma.periodLog.create({
    data: {
      userId: user.id,
      startDate: new Date("2026-04-03"),
      endDate: new Date("2026-04-07"),
      cycleLength: 28,
      symptoms: ["cramps", "fatigue"],
      mood: "irritable",
      flow: "heavy",
    },
  }).catch(() => {});

  // Sample Notifications
  await prisma.notification.createMany({
    data: [
      { userId: user.id, title: "Safety Mode Activated", message: "Your safety mode is now active. Stay safe! 💜", type: "system" },
      { userId: user.id, title: "Period Reminder", message: "Your period is expected to start in 3 days. Stock up!", type: "period" },
      { userId: user.id, title: "Order Shipped", message: "Your Period Care Kit has been shipped and will arrive tomorrow.", type: "order" },
    ],
    skipDuplicates: true,
  });

  console.log("✅ Notifications seeded");
  console.log("🎉 SheCare database seeded successfully!");
  console.log("\n📌 Demo Credentials:");
  console.log("   Admin: admin@shecare.in / Admin@123!");
  console.log("   User:  priya@example.com / User@123!");
  console.log("   Driver: kavitha@example.com / Driver@123!");
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
