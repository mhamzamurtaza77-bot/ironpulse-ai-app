import React, { useEffect, useRef, useState } from "react";
import { CheckCircle2, Send, Sparkles, Square, Volume2 } from "lucide-react";
import {
  ARIA_AVATAR_FALLBACK_IMAGE,
  ARIA_AVATAR_IMAGE,
  ARIA_QUICK_PROMPTS,
} from "../constants/studioData";
import type { BookingInput, BookingRecord, ChatMessage } from "../types";
import { InkWellButton } from "./InkWell";

interface AriaCoachTabProps {
  onBookFromAria: (
    payload: BookingInput,
    source?: "app" | "aria"
  ) => BookingRecord;
  volume?: number;
}

function selectWarmFemaleEnglishVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  const enVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith("en")
  );
  if (enVoices.length === 0) return null;

  const preferredNames = [
    "microsoft aria online",
    "microsoft jenny online",
    "google uk english female",
    "samantha",
    "microsoft zira",
    "aria",
    "jenny",
    "karen",
    "serena",
    "victoria",
  ];

  for (const name of preferredNames) {
    const match = enVoices.find((v) => v.name.toLowerCase().includes(name));
    if (match) return match;
  }

  const femaleHint = enVoices.find((v) =>
    /female|woman|girl/i.test(v.name)
  );
  return femaleHint ?? enVoices[0];
}

function cleanSpeechText(raw: string): string {
  return raw
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/[#`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function clientInstantFallback(userMessage: string): {
  reply: string;
  booking?: BookingInput;
} {
  const text = userMessage.toLowerCase();

  if (text.includes("plan") || text.includes("price") || text.includes("membership")) {
    return {
      reply:
        "We offer Starter at $39, Pro Athlete at $69 with 3D scans, and Elite VIP at $119 with Recovery Spa access. Every tier includes a free 3-day trial!",
    };
  }
  if (text.includes("timing") || text.includes("hour") || text.includes("open")) {
    return {
      reply:
        "IronPulse Studio is open 24/7 every day with biometric entry. Our coaches and Recovery Spa concierge are available daily from 6 AM to 10 PM.",
    };
  }
  if (text.includes("fat") || text.includes("lose") || text.includes("cut")) {
    return {
      reply:
        "Aim for a 400-calorie deficit, high protein, and three weekly strength workouts plus short Zone 2 cardio. Want me to reserve your free 3-day trial?",
    };
  }
  if (text.includes("trial") || text.includes("book")) {
    return {
      reply:
        "Share your name, phone, email, and preferred tier, or tap the Booking tab below to lock in your free 3-day pass in seconds!",
    };
  }
  return {
    reply:
      "I'm Aria, your IronPulse AI coach! Ask me about our $39 to $119 plans, 24/7 hours, custom workouts, macros, or booking a free 3-day trial.",
  };
}

function AriaAvatar({
  sizeClass,
  showOnlineDot = false,
  isActive = false,
}: {
  sizeClass: string;
  showOnlineDot?: boolean;
  isActive?: boolean;
}) {
  const [src, setSrc] = useState<string>(ARIA_AVATAR_IMAGE);
  const [failedAll, setFailedAll] = useState(false);

  const handleError = () => {
    if (src === ARIA_AVATAR_IMAGE) {
      setSrc(ARIA_AVATAR_FALLBACK_IMAGE);
    } else {
      setFailedAll(true);
    }
  };

  return (
    <div className={`relative shrink-0 ${sizeClass}`}>
      {isActive && (
        <div
          aria-hidden="true"
          className="absolute -inset-1 rounded-full bg-gradient-to-tr from-[#C8FF00]/60 to-[#FF6B00]/50 blur-sm"
        />
      )}
      {!failedAll ? (
        <img
          src={src}
          alt="Aria female athletic coach"
          referrerPolicy="no-referrer"
          onError={handleError}
          className="relative h-full w-full rounded-full border border-[#C8FF00]/70 object-cover"
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center rounded-full border border-[#C8FF00]/70 bg-[#121316] text-[#C8FF00]">
          <Sparkles className="h-4 w-4" />
        </div>
      )}
      {showOnlineDot && (
        <span
          aria-label="Online"
          className="absolute bottom-0 right-0 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#121316] ring-1 ring-[#121316]"
        >
          <span className="absolute inline-flex h-2.5 w-2.5 animate-ping rounded-full bg-[#A3FF00] opacity-75" />
          <span className="relative h-2 w-2 rounded-full bg-[#B8FF00]" />
        </span>
      )}
    </div>
  );
}

export function AriaCoachTab({
  onBookFromAria,
  volume = 85,
}: AriaCoachTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "aria-welcome",
      role: "assistant",
      content:
        "Welcome to IronPulse Studio! I'm Aria, your AI coach—ask me about membership plans, workouts, macros, or booking your free 3-day trial.",
      timestamp: "Now",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() =>
    typeof window !== "undefined" && "speechSynthesis" in window
      ? window.speechSynthesis.getVoices()
      : []
  );

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) setVoices(available);
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const stopSpeech = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMessageId(null);
  };

  const handleVoiceReplyClick = (messageId: string, text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    if (speakingMessageId === messageId) {
      stopSpeech();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanSpeechText(text));
    const available =
      voices.length > 0 ? voices : window.speechSynthesis.getVoices();
    const chosenVoice = selectWarmFemaleEnglishVoice(available);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }
    utterance.pitch = 1.03;
    utterance.rate = 0.98;
    utterance.volume = Math.min(1, Math.max(0, volume / 100));

    utterance.onend = () => setSpeakingMessageId(null);
    utterance.onerror = () => setSpeakingMessageId(null);

    setSpeakingMessageId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    let replyText = "";
    let bookedTrial: BookingInput | undefined;

    try {
      const response = await fetch("/api/aria", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextHistory.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const rawText = await response.text();
      let parsed: { reply?: string; booking?: BookingInput } | null = null;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = null;
      }

      if (
        response.ok &&
        parsed &&
        typeof parsed.reply === "string" &&
        parsed.reply.trim()
      ) {
        replyText = parsed.reply.trim();
        if (parsed.booking && parsed.booking.customerName) {
          bookedTrial = parsed.booking;
        }
      } else {
        const fallback = clientInstantFallback(trimmed);
        replyText = fallback.reply;
        bookedTrial = fallback.booking;
      }
    } catch {
      const fallback = clientInstantFallback(trimmed);
      replyText = fallback.reply;
      bookedTrial = fallback.booking;
    } finally {
      if (bookedTrial) {
        onBookFromAria(bookedTrial, "aria");
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: replyText,
        timestamp: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
        bookedTrial,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const isWaveActive = Boolean(speakingMessageId) || loading;

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#121316]">
      {/* Subtle Luxury Ambient Radial Glow Background (#C8FF00 6% + #FF6B00 5%) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 12%, rgba(200, 255, 0, 0.06) 0%, transparent 52%), radial-gradient(circle at 85% 68%, rgba(255, 107, 0, 0.05) 0%, transparent 55%)",
        }}
      />

      {/* Aria Concierge Material 3 Card Header */}
      <div className="relative z-10 mx-4 mt-3 rounded-[20px] border border-[#272B36] bg-[#1A1D24]/95 p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <AriaAvatar
              sizeClass="h-12 w-12"
              showOnlineDot={true}
              isActive={isWaveActive}
            />

            <div className="min-w-0">
              <h2 className="font-display truncate text-[15px] font-semibold text-[#F8FAFC]">
                Aria · Female AI Concierge
              </h2>
              <div className="mt-1 flex items-center gap-2">
                <div
                  className="flex h-3.5 items-center gap-[3px]"
                  aria-hidden="true"
                >
                  {[0, 140, 280, 180, 90].map((delay, i) => (
                    <span
                      key={i}
                      className={`w-[3px] rounded-full bg-[#C8FF00] ${
                        isWaveActive ? "voice-bar h-3.5" : "voice-bar-idle h-3"
                      }`}
                      style={
                        isWaveActive
                          ? { animationDelay: `${delay}ms` }
                          : undefined
                      }
                    />
                  ))}
                </div>
                <span className="text-[11.5px] text-slate-300">
                  {speakingMessageId
                    ? "Speaking..."
                    : loading
                    ? "Coaching response..."
                    : "Online · Tap Voice Reply to listen"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Material 3 ActionChips */}
        <div className="mt-3 grid grid-cols-2 gap-1.5">
          {ARIA_QUICK_PROMPTS.map((prompt) => (
            <InkWellButton
              key={prompt}
              type="button"
              onClick={() => void sendMessage(prompt)}
              disabled={loading}
              className="min-h-[36px] truncate rounded-[10px] border border-[#272B36] bg-[#121316] px-2.5 py-1.5 text-left text-[12px] font-medium text-slate-200 transition-colors hover:border-[#C8FF00]/60 hover:text-[#C8FF00] disabled:opacity-50 cursor-pointer"
            >
              {prompt}
            </InkWellButton>
          ))}
        </div>
      </div>

      {/* Chat Messages Feed */}
      <div className="relative z-10 flex-1 space-y-3.5 px-4 py-3.5">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          const isSpeakingThis = speakingMessageId === msg.id;

          if (isUser) {
            return (
              <div key={msg.id} className="flex justify-end">
                <div className="max-w-[84%] rounded-2xl rounded-br-sm bg-[#C8FF00] px-3.5 py-2.5 text-[13.5px] font-semibold leading-relaxed text-[#0F1115] shadow-sm">
                  <p className="whitespace-pre-line">{msg.content}</p>
                </div>
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex items-end gap-2">
              <AriaAvatar sizeClass="h-7 w-7 mb-0.5" isActive={isSpeakingThis} />

              <div className="max-w-[84%] rounded-2xl rounded-bl-sm border border-[#272B36] bg-[#1A1D24]/95 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-slate-100">
                <p className="whitespace-pre-line">{msg.content}</p>

                {msg.bookedTrial && (
                  <div className="mt-2.5 rounded-xl border border-[#C8FF00]/45 bg-[#121316] p-2.5 text-[12px]">
                    <div className="flex items-center gap-1.5 font-semibold text-[#C8FF00]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Trial Saved to Studio Queue</span>
                    </div>
                    <p className="mt-1 text-slate-300">
                      {msg.bookedTrial.customerName} · {msg.bookedTrial.plan}
                    </p>
                    <p className="font-mono-num text-[11.5px] text-slate-400">
                      Starts {msg.bookedTrial.date}
                    </p>
                  </div>
                )}

                <div className="mt-2 flex items-center justify-between gap-3 border-t border-[#272B36] pt-2">
                  <span className="text-[10.5px] text-slate-400">
                    {msg.timestamp}
                  </span>
                  <InkWellButton
                    type="button"
                    onClick={() => handleVoiceReplyClick(msg.id, msg.content)}
                    className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                      isSpeakingThis
                        ? "bg-[#FF6B00]/20 text-[#FF6B00]"
                        : "bg-[#121316] text-[#C8FF00] hover:bg-[#C8FF00]/15"
                    }`}
                  >
                    {isSpeakingThis ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        <span>Stop Voice</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Voice Reply</span>
                      </>
                    )}
                  </InkWellButton>
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-end gap-2">
            <AriaAvatar sizeClass="h-7 w-7 mb-0.5" isActive={true} />
            <div className="rounded-2xl rounded-bl-sm border border-[#272B36] bg-[#1A1D24]/95 px-3.5 py-2.5 text-[13px] text-slate-300">
              Aria is thinking...
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Chat Composer */}
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-0 z-20 border-t border-[#272B36] bg-[#121316]/95 px-4 py-2.5"
      >
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Aria about plans, macros, or trials..."
            className="h-11 flex-1 rounded-[14px] border border-[#272B36] bg-[#1A1D24] px-3.5 text-[13.5px] text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#C8FF00] focus:outline-none"
          />
          <InkWellButton
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send message to Aria"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[14px] bg-[#C8FF00] text-[#0F1115] transition-transform active:scale-95 disabled:opacity-45 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </InkWellButton>
        </div>
      </form>
    </div>
  );
}
