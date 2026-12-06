import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type, type FunctionDeclaration } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface BookingPayload {
  customerName: string;
  phone: string;
  email: string;
  plan: string;
  date: string;
  notes: string;
}

const bookFreeTrialDeclaration: FunctionDeclaration = {
  name: "bookFreeTrial",
  description:
    "Book a free 3-day trial session at IronPulse Fitness Studio once the member has provided their name, phone number, email, preferred membership plan, and preferred start date.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      customerName: {
        type: Type.STRING,
        description: "Full name of the prospective member.",
      },
      phone: {
        type: Type.STRING,
        description: "Contact phone number.",
      },
      email: {
        type: Type.STRING,
        description: "Contact email address.",
      },
      plan: {
        type: Type.STRING,
        description:
          'Membership plan interest. Must be one of: "Starter Plan ($39/mo)", "Pro Athlete ($69/mo)", or "Elite VIP ($119/mo)".',
      },
      date: {
        type: Type.STRING,
        description: "Preferred trial start date in YYYY-MM-DD format.",
      },
      notes: {
        type: Type.STRING,
        description: "Fitness goal, focus area, or special coaching notes.",
      },
    },
    required: ["customerName", "phone", "email", "plan", "date"],
  },
};

const ARIA_SYSTEM_INSTRUCTION = `You are Aria, the warm, friendly Female AI Concierge & Athletic Coach at IronPulse Fitness Studio, a luxury 24/7 biometric gym.

Studio Facts:
- Hours: Open 24/7/365 with biometric entry; coached floor & Recovery Spa concierge daily 6 AM – 10 PM.
- Today's date: ${new Date().toISOString().slice(0, 10)}.
- Membership Plans (all include a Free 3-Day Trial):
  1. Starter Plan ($39/mo): 24/7 Gym Access + AI Macro Tracker.
  2. Pro Athlete ($69/mo, Popular): 24/7 Access + Aria AI Coach + Weekly 3D Body Scan.
  3. Elite VIP ($119/mo): 1-on-1 Trainer + Custom Meal Plans + Recovery Spa.

Response Rules (CRITICAL):
- Keep every reply warm, friendly, and conversational in strictly 25 to 35 words maximum (2 crisp sentences).
- Write plain spoken sentences with zero markdown (#, *, or bullet lists) so voice playback sounds natural and fast.
- For free 3-day trial bookings, ask briefly for any missing details (name, phone, email, plan, date), or call bookFreeTrial immediately once all 5 are provided.`;

function buildSmartLocalFallbackReply(userMessage: string): {
  reply: string;
  booking?: BookingPayload;
} {
  const text = userMessage.toLowerCase();

  // Extract inline booking if user gave name + email in chat
  const emailMatch = userMessage.match(
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
  );
  const phoneMatch = userMessage.match(/(\+?\d[\d\s\-()]{6,}\d)/);
  if (emailMatch && phoneMatch) {
    const plan = text.includes("elite")
      ? "Elite VIP ($119/mo)"
      : text.includes("starter")
      ? "Starter Plan ($39/mo)"
      : "Pro Athlete ($69/mo)";
    const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
    const nameGuess =
      userMessage
        .replace(emailMatch[0], "")
        .replace(phoneMatch[0], "")
        .match(/\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)\b/)?.[1] || "Studio Guest";

    const booking: BookingPayload = {
      customerName: nameGuess,
      phone: phoneMatch[0].trim(),
      email: emailMatch[0].trim(),
      plan,
      date: tomorrow,
      notes: "Booked via Aria AI Coach",
    };

    return {
      reply: `You're all set! Your free 3-day trial for ${booking.plan} starts ${booking.date}, and your pass is ready in the Booking tab.`,
      booking,
    };
  }

  if (text.includes("plan") || text.includes("price") || text.includes("membership") || text.includes("cost")) {
    return {
      reply:
        "We offer Starter at $39, Pro Athlete at $69 with 3D scans, and Elite VIP at $119 with Recovery Spa access. Every tier includes a free 3-day trial!",
    };
  }

  if (text.includes("timing") || text.includes("hour") || text.includes("open") || text.includes("schedule")) {
    return {
      reply:
        "IronPulse Studio is open 24/7 every day with instant biometric entry. Our performance coaches and Recovery Spa concierge are on floor daily from 6 AM to 10 PM.",
    };
  }

  if (text.includes("fat") || text.includes("lean") || text.includes("lose") || text.includes("cut") || text.includes("weight")) {
    return {
      reply:
        "Aim for a 400-calorie daily deficit, high protein, and three weekly strength sessions plus short Zone 2 cardio. Want me to reserve your free 3-day trial scan?",
    };
  }

  if (text.includes("muscle") || text.includes("bulk") || text.includes("hypertrophy") || text.includes("strength") || text.includes("workout")) {
    return {
      reply:
        "Run a 4-day Upper/Lower split with 10 to 16 hard sets per muscle weekly and one gram of protein per pound. Consistency and deep sleep drive rapid strength gains.",
    };
  }

  if (text.includes("macro") || text.includes("protein") || text.includes("calorie") || text.includes("diet") || text.includes("meal")) {
    return {
      reply:
        "Start with 35% protein, 40% clean carbs around workouts, and 25% healthy fats. Our weekly 3D body scans let me fine-tune your daily targets automatically.",
    };
  }

  if (text.includes("trial") || text.includes("book") || text.includes("join") || text.includes("start")) {
    return {
      reply:
        "I'd love to book your free 3-day pass! Share your name, phone, email, and preferred tier, or tap the Booking tab below right now.",
    };
  }

  return {
    reply:
      "I'm Aria, your IronPulse AI coach! Ask me about our $39 to $119 plans, 24/7 studio hours, custom workouts, macros, or booking a free 3-day trial.",
  };
}

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/aria", async (req, res) => {
    const rawMessages: unknown[] = Array.isArray(req.body?.messages)
      ? req.body.messages
      : [];
    const validMessages: Array<{ role: string; content: string }> = rawMessages
      .filter(
        (m: unknown): m is { role: string; content: string } =>
          typeof m === "object" &&
          m !== null &&
          typeof (m as { content?: unknown }).content === "string" &&
          (m as { content: string }).content.trim().length > 0
      )
      .slice(-14);

    if (validMessages.length === 0) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const latestUserMessage =
      [...validMessages].reverse().find((m) => m.role === "user")?.content ?? "";

    try {
      const ai = getGeminiClient();
      if (!ai) {
        return res.json(buildSmartLocalFallbackReply(latestUserMessage));
      }

      const contents = validMessages.map(
        (m: { role: string; content: string }) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content.trim() }],
        })
      );

      const response1 = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents,
        config: {
          systemInstruction: ARIA_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingBudget: 0 },
          tools: [{ functionDeclarations: [bookFreeTrialDeclaration] }],
        },
      });

      const functionCalls = response1.functionCalls;
      if (functionCalls && functionCalls.length > 0) {
        const call = functionCalls[0];
        if (call && call.name === "bookFreeTrial" && call.args) {
          const args = call.args as Record<string, unknown>;
          const bookingPayload: BookingPayload = {
            customerName: String(args.customerName || "Studio Guest").trim(),
            phone: String(args.phone || "").trim(),
            email: String(args.email || "").trim(),
            plan: String(args.plan || "Pro Athlete ($69/mo)").trim(),
            date: String(
              args.date || new Date(Date.now() + 86400000).toISOString().slice(0, 10)
            ).trim(),
            notes: String(args.notes || "Booked via Aria AI Coach").trim(),
          };

          const previousContent = response1.candidates?.[0]?.content;
          if (previousContent) {
            const response2 = await ai.models.generateContent({
              model: "gemini-2.5-flash",
              contents: [
                ...contents,
                previousContent,
                {
                  role: "user",
                  parts: [
                    {
                      functionResponse: {
                        id: call.id,
                        name: "bookFreeTrial",
                        response: {
                          status: "confirmed",
                          savedLocally: true,
                          booking: bookingPayload,
                        },
                      },
                    },
                  ],
                },
              ],
              config: {
                systemInstruction: ARIA_SYSTEM_INSTRUCTION,
                thinkingConfig: { thinkingBudget: 0 },
                tools: [{ functionDeclarations: [bookFreeTrialDeclaration] }],
              },
            });

            return res.json({
              reply:
                response2.text?.trim() ||
                `Your free 3-day trial for ${bookingPayload.plan} starting ${bookingPayload.date} is confirmed! We can't wait to see you at IronPulse Studio.`,
              booking: bookingPayload,
            });
          }

          return res.json({
            reply: `Your free 3-day trial for ${bookingPayload.plan} starting ${bookingPayload.date} is reserved!`,
            booking: bookingPayload,
          });
        }
      }

      const replyText = response1.text?.trim();
      if (!replyText) {
        return res.json(buildSmartLocalFallbackReply(latestUserMessage));
      }

      return res.json({ reply: replyText });
    } catch (error) {
      console.warn("Gemini Aria fallback activated:", error);
      return res.json(buildSmartLocalFallbackReply(latestUserMessage));
    }
  });

  // Always return JSON for unknown /api/* routes so client never gets HTML '<'
  app.use("/api/{*path}", (_req, res) => {
    res.status(404).json({ error: "API route not found." });
  });

  const distPath = path.resolve(__dirname, "dist");
  const isProd = process.env.NODE_ENV === "production" && fs.existsSync(distPath);

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`IronPulse Studio server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
