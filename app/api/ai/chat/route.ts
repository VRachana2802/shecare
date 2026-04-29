// app/api/ai/chat/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const SYSTEM_PROMPT = `You are SheCare AI — a compassionate, knowledgeable, and empowering assistant built specifically for women's safety and wellness.

Your areas of expertise:
1. **Personal Safety**: Self-defense tips, situational awareness, de-escalation, safe routes, emergency procedures
2. **SheCare Platform**: SOS button, live tracking, women-only rides, emergency contacts, incident reporting
3. **Women's Wellness**: Period tracking, menstrual health, nutrition, mental wellness, self-care
4. **Emergency Response**: What to do in dangerous situations, how to contact help, safety protocols

Your personality:
- Warm, caring, and supportive — like a wise older sister
- Direct and practical when giving safety advice
- Never dismissive of safety concerns — always take them seriously
- Encouraging and empowering, never fear-mongering
- Use simple, clear language

Important rules:
- Always recommend calling emergency services (112 in India) for immediate danger
- Never provide advice that could put someone in more danger
- If someone seems to be in immediate danger, prioritize getting them to safety first
- Be sensitive to trauma — approach difficult topics with care
- Keep responses concise but complete — aim for 2-4 paragraphs max`;

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { messages } = await req.json();
    if (!messages?.length) return NextResponse.json({ error: "No messages" }, { status: 400 });

    const apiKey = process.env.OPENAI_API_KEY;

    // If no OpenAI key configured, use rule-based fallback
    if (!apiKey) {
      const lastMsg = messages[messages.length - 1]?.content?.toLowerCase() || "";
      const reply = getFallbackReply(lastMsg);
      return NextResponse.json({ reply });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages.slice(-10)],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "I'm sorry, I couldn't process that right now.";
    return NextResponse.json({ reply });
  } catch (error) {
    console.error("AI chat error:", error);
    return NextResponse.json({ reply: "I'm having trouble right now. For immediate help, please call 112 (India Emergency) or use the SOS button." }, { status: 200 });
  }
}

function getFallbackReply(msg: string): string {
  if (msg.includes("sos") || msg.includes("emergency") || msg.includes("help") || msg.includes("danger"))
    return "In an emergency, press the red SOS button on your dashboard immediately. It will:\n• Send your live GPS location to all trusted contacts\n• Alert nearby emergency services\n• Notify the SheCare safety team\n\nFor immediate danger, also call 112 (India Emergency). Stay calm and find a public place.";
  if (msg.includes("ride") || msg.includes("driver") || msg.includes("cab"))
    return "SheCare Safe Rides connects you only with verified female drivers. Every ride includes:\n• Safety OTP verification before you board\n• Live tracking shared with your emergency contacts\n• Direct driver contact\n• SOS button accessible throughout the ride\n\nBook from the 'Safe Rides' section in your dashboard.";
  if (msg.includes("period") || msg.includes("menstrual") || msg.includes("cycle"))
    return "The SheCare Period Tracker helps you understand your cycle better. You can:\n• Log your period start/end dates and flow intensity\n• Track symptoms and mood\n• Get predictions for your next period and ovulation\n• Set health reminders\n\nYou can find it under 'Period Tracker' in the menu. Regular tracking also helps identify patterns for your health.";
  if (msg.includes("safe") || msg.includes("alone") || msg.includes("night"))
    return "Staying safe alone or at night:\n• Share your route using Live Tracking before you leave\n• Keep your phone charged and accessible\n• Walk in well-lit, populated areas\n• Trust your instincts — if something feels wrong, leave\n• Use the Fake Call feature if you need an excuse to leave a situation\n• Have emergency contacts pre-set in SheCare";
  if (msg.includes("contact") || msg.includes("contacts"))
    return "To add emergency contacts:\n1. Go to 'My Profile' in the dashboard\n2. Scroll to 'Emergency Contacts'\n3. Add up to 5 trusted people\n\nWhen you press SOS, all of them receive instant alerts with your live location. I recommend adding family members and close friends.";
  if (msg.includes("fake call") || msg.includes("escape"))
    return "The Fake Call feature is available in Quick Actions on your dashboard. Tap it to instantly trigger a realistic incoming call notification — perfect for escaping uncomfortable situations discreetly. You can set who the 'caller' appears to be.";
  return "I'm your SheCare AI assistant, here to help with safety advice, wellness tips, and platform guidance. You can ask me about:\n• Emergency safety procedures\n• How to use SheCare features\n• Period health and wellness tips\n• Safe travel advice\n• Self-defense basics\n\nWhat would you like to know? 💜";
}
