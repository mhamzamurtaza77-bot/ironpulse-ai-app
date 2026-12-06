import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Delete,
  Lock,
  RotateCcw,
  Search,
  Shield,
  Unlock,
} from "lucide-react";
import type { BookingRecord, BookingStatus } from "../types";
import {
  getPlanMonthlyPrice,
  resetSeedBookings,
} from "../utils/bookings";
import { InkWellButton } from "./InkWell";

interface OwnerPortalTabProps {
  bookings: BookingRecord[];
  onBookingsReplaced: (next: BookingRecord[]) => void;
  onStatusChange: (id: string, status: BookingStatus) => void;
}

const DEMO_PIN = "1234";
const STATUS_SEQUENCE: BookingStatus[] = ["Pending", "Confirmed", "Completed"];

export function OwnerPortalTab({
  bookings,
  onBookingsReplaced,
  onStatusChange,
}: OwnerPortalTabProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | BookingStatus>("All");

  const attemptPin = (candidate: string) => {
    if (candidate.length < 4) return;
    if (candidate === DEMO_PIN) {
      setUnlocked(true);
      setPinError(false);
      setPin("");
    } else {
      setPinError(true);
      setTimeout(() => {
        setPin("");
        setPinError(false);
      }, 480);
    }
  };

  const pressDigit = (digit: string) => {
    if (pin.length >= 4 || pinError) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      attemptPin(next);
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  useEffect(() => {
    if (unlocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        pressDigit(e.key);
      } else if (e.key === "Backspace") {
        handleBackspace();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const kpis = useMemo(() => {
    const total = bookings.length;
    const pending = bookings.filter((b) => b.status === "Pending").length;
    const confirmed = bookings.filter(
      (b) => b.status === "Confirmed" || b.status === "Completed"
    ).length;
    const revenue = bookings
      .filter((b) => b.status === "Confirmed" || b.status === "Completed")
      .reduce((sum, b) => sum + getPlanMonthlyPrice(b.plan), 0);

    return { total, pending, confirmed, revenue };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "All" && b.status !== statusFilter) return false;
      if (!q) return true;
      return (
        b.customerName.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.plan.toLowerCase().includes(q)
      );
    });
  }, [bookings, searchQuery, statusFilter]);

  const handleResetDemo = () => {
    const restored = resetSeedBookings();
    onBookingsReplaced(restored);
  };

  if (!unlocked) {
    return (
      <div className="flex h-full flex-col justify-center px-6 py-8">
        <div className="rounded-[24px] border border-[#272B36] bg-[#1A1D24] p-6 text-center shadow-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#272B36] bg-[#121316] text-[#C8FF00]">
            <Lock className="h-5 w-5" />
          </div>

          <h2 className="mt-3.5 font-display text-[19px] font-bold text-[#F8FAFC]">
            Owner Portal Access
          </h2>
          <p className="mt-1 text-[12.5px] text-slate-400">
            Enter your 4-digit executive PIN to manage studio trials &amp; KPIs.
          </p>

          <div
            className={`mt-5 flex items-center justify-center gap-3.5 ${
              pinError ? "animate-pin-shake" : ""
            }`}
          >
            {[0, 1, 2, 3].map((slot) => {
              const filled = slot < pin.length;
              return (
                <div
                  key={slot}
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-150 ${
                    pinError
                      ? "border-rose-500 bg-rose-500/15"
                      : filled
                      ? "border-[#C8FF00] bg-[#C8FF00]/15"
                      : "border-[#272B36] bg-[#121316]"
                  }`}
                >
                  <span
                    className={`h-2.5 w-2.5 rounded-full transition-transform ${
                      pinError
                        ? "scale-100 bg-rose-400"
                        : filled
                        ? "scale-100 bg-[#C8FF00]"
                        : "scale-75 bg-slate-700"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          <p className="mt-3 text-[11.5px] text-slate-400">
            {pinError ? (
              <span className="font-medium text-rose-400">
                Incorrect PIN. Try 1234.
              </span>
            ) : (
              "Demo Owner PIN: 1234"
            )}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
              <InkWellButton
                key={digit}
                type="button"
                onClick={() => pressDigit(digit)}
                className="flex h-12 items-center justify-center rounded-[14px] border border-[#272B36] bg-[#121316] font-mono-num text-[17px] font-semibold text-[#F8FAFC] transition-colors hover:border-[#C8FF00]/60 active:scale-95 cursor-pointer"
              >
                {digit}
              </InkWellButton>
            ))}
            <InkWellButton
              type="button"
              onClick={() => setPin("")}
              className="flex h-12 items-center justify-center rounded-[14px] border border-[#272B36] bg-[#121316] text-[12px] font-medium text-slate-400 hover:text-white active:scale-95 cursor-pointer"
            >
              Clear
            </InkWellButton>
            <InkWellButton
              type="button"
              onClick={() => pressDigit("0")}
              className="flex h-12 items-center justify-center rounded-[14px] border border-[#272B36] bg-[#121316] font-mono-num text-[17px] font-semibold text-[#F8FAFC] transition-colors hover:border-[#C8FF00]/60 active:scale-95 cursor-pointer"
            >
              0
            </InkWellButton>
            <InkWellButton
              type="button"
              onClick={handleBackspace}
              aria-label="Delete digit"
              className="flex h-12 items-center justify-center rounded-[14px] border border-[#272B36] bg-[#121316] text-slate-300 hover:text-white active:scale-95 cursor-pointer"
            >
              <Delete className="h-4.5 w-4.5" />
            </InkWellButton>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 px-4 py-4">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Shield className="h-4.5 w-4.5 text-[#C8FF00]" />
          <h2 className="font-display text-[19px] font-bold tracking-tight text-[#F8FAFC]">
            Owner Portal
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <InkWellButton
            type="button"
            onClick={handleResetDemo}
            title="Restore 3 sample bookings"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[12px] border border-[#272B36] bg-[#1A1D24] px-2.5 text-[11.5px] font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#FF6B00]" />
            <span>Reset</span>
          </InkWellButton>

          <InkWellButton
            type="button"
            onClick={() => setUnlocked(false)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[12px] border border-[#272B36] bg-[#1A1D24] px-3 text-[11.5px] font-medium text-slate-300 hover:text-white cursor-pointer"
          >
            <Unlock className="h-3.5 w-3.5 text-[#C8FF00]" />
            <span>Lock</span>
          </InkWellButton>
        </div>
      </div>

      {/* KPI Summary Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-[18px] border border-[#272B36] bg-[#1A1D24] p-3.5">
          <span className="text-[11.5px] text-slate-400">Total Bookings</span>
          <p className="mt-1 font-mono-num text-[22px] font-semibold text-[#F8FAFC]">
            {kpis.total}
          </p>
        </div>

        <div className="rounded-[18px] border border-[#272B36] bg-[#1A1D24] p-3.5">
          <span className="text-[11.5px] text-slate-400">Pending Trials</span>
          <p className="mt-1 font-mono-num text-[22px] font-semibold text-[#FF6B00]">
            {kpis.pending}
          </p>
        </div>

        <div className="rounded-[18px] border border-[#272B36] bg-[#1A1D24] p-3.5">
          <span className="text-[11.5px] text-slate-400">
            Confirmed Members
          </span>
          <p className="mt-1 font-mono-num text-[22px] font-semibold text-[#C8FF00]">
            {kpis.confirmed}
          </p>
        </div>

        <div className="rounded-[18px] border border-[#272B36] bg-[#1A1D24] p-3.5">
          <span className="text-[11.5px] text-slate-400">
            Est. Monthly Revenue
          </span>
          <p className="mt-1 font-mono-num text-[22px] font-semibold text-[#F8FAFC]">
            ${kpis.revenue.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Search & Material 3 FilterChips */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search member name, email, or plan..."
            className="h-10 w-full rounded-[14px] border border-[#272B36] bg-[#1A1D24] pl-9 pr-3 text-[13px] text-[#F8FAFC] placeholder:text-slate-500 focus:border-[#C8FF00] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["All", "Pending", "Confirmed", "Completed"] as const).map(
            (tab) => {
              const selected = statusFilter === tab;
              return (
                <InkWellButton
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                    selected
                      ? "border-[#C8FF00]/60 bg-[#C8FF00]/18 text-[#C8FF00]"
                      : "border-[#272B36] bg-[#1A1D24] text-slate-300 hover:text-white"
                  }`}
                >
                  {selected && <Check className="h-3 w-3" />}
                  <span>{tab}</span>
                </InkWellButton>
              );
            }
          )}
        </div>
      </div>

      {/* Bookings List */}
      <div className="space-y-2.5 pb-4">
        {filteredBookings.length === 0 ? (
          <div className="rounded-[18px] border border-[#272B36] bg-[#1A1D24]/70 p-6 text-center">
            <p className="text-[13.5px] font-medium text-slate-300">
              No trial bookings match this view.
            </p>
            <p className="mt-1 text-[12px] text-slate-500">
              Submit a trial in the Booking tab or clear your search filter.
            </p>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className="rounded-[18px] border border-[#272B36] bg-[#1A1D24] p-3.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="font-display truncate text-[15px] font-semibold text-[#F8FAFC]">
                    {booking.customerName}
                  </h3>
                  <p className="mt-0.5 truncate text-[12px] text-slate-400">
                    {booking.plan} ·{" "}
                    <span className="font-mono-num">{booking.date}</span>
                  </p>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center gap-1 text-[11.5px] font-semibold ${
                    booking.status === "Confirmed"
                      ? "text-[#C8FF00]"
                      : booking.status === "Completed"
                      ? "text-sky-400"
                      : "text-[#FF6B00]"
                  }`}
                >
                  {booking.status === "Pending" ? (
                    <Clock className="h-3 w-3" />
                  ) : (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  {booking.status}
                </span>
              </div>

              <div className="mt-2 space-y-0.5 text-[12px] text-slate-300">
                <p className="truncate">
                  {booking.phone}
                  {booking.email ? ` · ${booking.email}` : ""}
                </p>
                {booking.notes && (
                  <p className="line-clamp-2 text-slate-400">{booking.notes}</p>
                )}
              </div>

              <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-[#272B36] pt-2.5">
                {STATUS_SEQUENCE.map((st) => {
                  const active = booking.status === st;
                  return (
                    <InkWellButton
                      key={st}
                      type="button"
                      onClick={() => onStatusChange(booking.id, st)}
                      className={`min-h-[36px] rounded-[10px] px-2 text-[11.5px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? st === "Confirmed"
                            ? "border border-[#C8FF00]/60 bg-[#C8FF00]/15 text-[#C8FF00]"
                            : st === "Completed"
                            ? "border border-sky-400/50 bg-sky-500/20 text-sky-300"
                            : "border border-[#FF6B00]/60 bg-[#FF6B00]/20 text-[#FF6B00]"
                          : "border border-[#272B36] bg-[#121316] text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {st}
                    </InkWellButton>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
