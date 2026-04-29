// app/api/payment/checkout/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Stripe from "stripe";
import { z } from "zod";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: "2024-10-28.acacia" });

const checkoutSchema = z.object({
  orderId: z.string(),
  gateway: z.enum(["stripe", "razorpay"]),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { orderId, gateway } = checkoutSchema.parse(await req.json());

    const order = await prisma.order.findUnique({
      where: { id: orderId, userId: session.user.id },
      include: { items: { include: { product: true } } },
    });
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    if (gateway === "stripe") {
      const stripeSession = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        mode: "payment",
        customer_email: session.user.email!,
        metadata: { orderId, userId: session.user.id },
        line_items: order.items.map((item) => ({
          price_data: {
            currency: "inr",
            unit_amount: Math.round(item.price * 100),
            product_data: {
              name: item.product.name,
              images: item.product.images.slice(0, 1),
            },
          },
          quantity: item.quantity,
        })),
        success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/store/orders/${orderId}?success=true`,
        cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/store/checkout?cancelled=true`,
      });

      await prisma.payment.upsert({
        where: { orderId },
        update: { gatewayOrderId: stripeSession.id, status: "PENDING" },
        create: {
          orderId,
          amount: order.total,
          currency: "INR",
          gateway: "stripe",
          gatewayOrderId: stripeSession.id,
          status: "PENDING",
        },
      });

      return NextResponse.json({ success: true, data: { url: stripeSession.url, sessionId: stripeSession.id } });
    }

    // Razorpay flow
    const Razorpay = (await import("razorpay")).default;
    const razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID!,
      key_secret: process.env.RAZORPAY_KEY_SECRET!,
    });

    const rzOrder = await razorpay.orders.create({
      amount: Math.round(order.total * 100),
      currency: "INR",
      receipt: orderId,
      notes: { orderId, userId: session.user.id },
    });

    await prisma.payment.upsert({
      where: { orderId },
      update: { gatewayOrderId: rzOrder.id, status: "PENDING" },
      create: {
        orderId,
        amount: order.total,
        currency: "INR",
        gateway: "razorpay",
        gatewayOrderId: rzOrder.id,
        status: "PENDING",
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        razorpayOrderId: rzOrder.id,
        amount: rzOrder.amount,
        currency: rzOrder.currency,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      },
    });
  } catch (error: any) {
    console.error("Payment error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// Stripe webhook
export async function PUT(req: NextRequest) {
  const sig = req.headers.get("stripe-signature")!;
  const body = await req.text();

  try {
    const event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);

    if (event.type === "checkout.session.completed") {
      const s = event.data.object as Stripe.Checkout.Session;
      const orderId = s.metadata?.orderId;
      if (orderId) {
        await prisma.payment.update({
          where: { orderId },
          data: { status: "SUCCESS", gatewayPaymentId: s.payment_intent as string },
        });
        await prisma.order.update({
          where: { id: orderId },
          data: { status: "CONFIRMED" },
        });
      }
    }
    return NextResponse.json({ received: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
