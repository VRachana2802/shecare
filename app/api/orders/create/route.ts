// app/api/orders/create/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const orderSchema = z.object({
  items: z.array(z.object({
    productId: z.string(),
    quantity: z.number().int().positive(),
  })),
  address: z.string().min(10),
  city: z.string(),
  pincode: z.string().length(6),
  phone: z.string().min(10),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { items, address, city, pincode, phone } = orderSchema.parse(body);

    // Fetch products and calculate total
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });

    let total = 0;
    const orderItems = items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) throw new Error(`Product ${item.productId} not found`);
      if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);
      const price = product.price * item.quantity;
      total += price;
      return { productId: item.productId, quantity: item.quantity, price: product.price };
    });

    // Create order in transaction
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          userId: session.user.id,
          total,
          address,
          city,
          pincode,
          phone,
          items: { create: orderItems },
        },
        include: { items: { include: { product: true } } },
      });

      // Reduce stock
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return newOrder;
    });

    // Create notification
    await prisma.notification.create({
      data: {
        userId: session.user.id,
        title: "Order Placed! 🛍️",
        message: `Order #${order.id.slice(-6).toUpperCase()} confirmed. Total: ₹${total}`,
        type: "order",
        data: { orderId: order.id },
      },
    });

    return NextResponse.json({ success: true, data: { orderId: order.id, total } }, { status: 201 });
  } catch (error: any) {
    console.error("Order creation error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to create order" }, { status: 500 });
  }
}

// GET user orders
export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: {
      items: { include: { product: { select: { name: true, images: true } } } },
      payment: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ success: true, data: orders });
}
