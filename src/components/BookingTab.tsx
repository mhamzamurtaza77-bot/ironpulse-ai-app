import React, { useEffect, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Mail,
  Phone,
  Sparkles,
  User,
} from "lucide-react";
import { MEMBERSHIP_PLANS } from "../constants/studioData";
import type { BookingInput, BookingRecord } from "../types";
import { InkWellButton } from "./InkWell";

interface BookingTabProps {
  selectedPlan: string;
  onPlanChange: (plan: string) => void;
  onSubmitBooking: (
    payload: BookingInput,
    source?: "app" | "aria"
  ) => BookingRecord;
  onAskAria: () => void;
}

function getDefaultDate(): string {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
  return tomorrow.toISOString().slice(0, 10);
}

export function BookingTab({
  selectedPlan,
  onPlanChange,
  onSubmitBooking,
  onAskAria,
}: BookingTabProps) {
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [plan, setPlan] = useState(selectedPlan || MEMBERSHIP_PLANS[1].label);
  const [date, setDate] = useState(getDefaultDate());
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<BookingRecord | null>(null);

  useEffect(() => {
    if (selectedPlan) {
      setPlan(selectedPlan);
    }
  }, [selectedPlan]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerName.trim() || !phone.trim() || !email.trim() || !date.trim()) {
      setError("Please complete your name, phone number, email, and preferred date.");
      return;
    }

    const record = onSubmitBooking(
      {
        customerName,
        phone,
        email,
        plan,
        date,
        notes,
      },
      "app"
    );

    setConfirmedBooking(record);
    setCustomerName("");
    setPhone("");
    setEmail("");
    setNotes("");
  };

  if (confirmedBooking) {
    return (
      <div className="space-y-4 px-4 py-5">
        <div className="rounded-[22px] border border-[#C8FF00]/55 bg-[#1A1D24] p-5 shadow-[0_18px_40px_-18px_rgba(200,255,0,0.2)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#C8FF00]/15 text-[#C8FF00]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[11.5px] font-semibold text-[#C8FF00]">
                Trial Pass Reserved · {confirmedBooking.id}
              </p>
              <h2 className="font-display text-[19px] font-bold text-[#F8FAFC]">
                You&apos;re Booked, {confirmedBooking.customerName.split(" ")[0]}
              </h2>
            </div>
          </div>

          <p className="mt-3 text-[13px] leading-relaxed text-slate-300">
            Your 3-day biometric studio pass has been saved locally and is live
            inside the Owner Portal queue.
          </p>

          <div className="mt-4 divide-y divide-[#272B36] rounded-xl border border-[#272B36] bg-[#121316] px-3.5 text-[12.5px]">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-400">Selected Tier</span>
              <span className="font-semibold text-[#F8FAFC]">
                {confirmedBooking.plan}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-400">Start Date</span>
              <span className="font-mono-num text-[#C8FF00]">
                {confirmedBooking.date}
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-400">Status</span>
              <span className="font-semibold text-[#FF6B00]">
                {confirmedBooking.status}
              </span>
            </div>
            {confirmedBooking.notes && (
              <div className="py-2.5">
                <span className="block text-slate-400">Goal &amp; Notes</span>
                <span className="mt-0.5 block text-slate-200">
                  {confirmedBooking.notes}
                </span>
              </div>
            )}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <InkWellButton
              type="button"
              onClick={() => setConfirmedBooking(null)}
              className="min-h-[46px] rounded-[14px] border border-[#272B36] bg-[#121316] px-3 py-2.5 text-[12.5px] font-semibold text-slate-200 hover:bg-[#222630] transition-colors cursor-pointer"
            >
              Book Another
            </InkWellButton>
            <InkWellButton
              type="button"
              onClick={onAskAria}
              className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-[14px] bg-[#C8FF00] px-3 py-2.5 text-[12.5px] font-semibold text-[#0F1115] hover:bg-[#B8EB00] transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Prep with Aria</span>
            </InkWellButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-4 py-4">
      <div>
        <h2 className="font-display text-[20px] font-bold tracking-tight text-[#F8FAFC]">
          Book Your Free 3-Day Trial
        </h2>
        <p className="mt-0.5 text-[12.5px] text-slate-400">
          Reserve biometric floor access and a complimentary onboarding scan.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-3.5 rounded-[20px] border border-[#272B36] bg-[#1A1D24] p-4"
      >
        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2.5 text-[12.5px] text-rose-200">
            {error}
          </div>
        )}

        <div>
          <label
            htmlFor="booking-name"
            className="mb-1.5 block text-[12px] font-medium text-slate-300"
          >
            Customer Name
          </label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="booking-name"
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Jordan Mercer"
              className="h-11 w-full rounded-[14px] border border-[#272B36] bg-[#121316] pl-9 pr-3 text-[13.5px] text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#C8FF00] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="booking-phone"
            className="mb-1.5 block text-[12px] font-medium text-slate-300"
          >
            Phone Number
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="booking-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 234-8910"
              className="h-11 w-full rounded-[14px] border border-[#272B36] bg-[#121316] pl-9 pr-3 text-[13.5px] text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#C8FF00] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="booking-email"
            className="mb-1.5 block text-[12px] font-medium text-slate-300"
          >
            Email Address
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="booking-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jordan@example.com"
              className="h-11 w-full rounded-[14px] border border-[#272B36] bg-[#121316] pl-9 pr-3 text-[13.5px] text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#C8FF00] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="booking-plan"
            className="mb-1.5 block text-[12px] font-medium text-slate-300"
          >
            Selected Plan
          </label>
          <select
            id="booking-plan"
            value={plan}
            onChange={(e) => {
              setPlan(e.target.value);
              onPlanChange(e.target.value);
            }}
            className="h-11 w-full rounded-[14px] border border-[#272B36] bg-[#121316] px-3 text-[13.5px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none"
          >
            {MEMBERSHIP_PLANS.map((item) => (
              <option key={item.id} value={item.label}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="booking-date"
            className="mb-1.5 block text-[12px] font-medium text-slate-300"
          >
            Preferred Date
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="booking-date"
              type="date"
              required
              min={new Date().toISOString().slice(0, 10)}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-11 w-full rounded-[14px] border border-[#272B36] bg-[#121316] pl-9 pr-3 font-mono-num text-[13.5px] text-[#F8FAFC] focus:border-[#C8FF00] focus:outline-none [color-scheme:dark]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="booking-notes"
            className="mb-1.5 block text-[12px] font-medium text-slate-300"
          >
            Fitness Goal / Notes
          </label>
          <textarea
            id="booking-notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Body recomposition, morning strength sessions, or recovery focus..."
            className="w-full resize-none rounded-[14px] border border-[#272B36] bg-[#121316] p-3 text-[13.5px] text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#C8FF00] focus:outline-none"
          />
        </div>

        <InkWellButton
          type="submit"
          className="mt-1 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#C8FF00] px-4 py-3 text-[14px] font-semibold text-[#0F1115] shadow-[0_10px_24px_-8px_rgba(200,255,0,0.45)] transition-all duration-150 hover:bg-[#B8EB00] active:scale-[0.98] cursor-pointer"
        >
          Confirm Free 3-Day Trial
        </InkWellButton>
      </form>
    </div>
  );
}
