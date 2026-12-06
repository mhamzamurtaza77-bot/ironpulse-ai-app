import React, { useRef, useState } from "react";
import {
  ArrowRight,
  Check,
  Flame,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  HERO_GYM_PHOTO_FALLBACK,
  HERO_GYM_PHOTO_URL,
  MEMBERSHIP_PLANS,
} from "../constants/studioData";
import type { MembershipPlan } from "../types";
import {
  AthletesShowcase,
  type WorkoutPreviewPayload,
} from "./AthletesShowcase";
import { CircularRing } from "./CircularRing";
import { HeroThreeScene } from "./HeroThreeScene";
import { InkWellButton } from "./InkWell";
import { ScrollReveal3D } from "./ScrollReveal3D";

interface HomeTabProps {
  scrollTop: number;
  scrollRootRef: React.RefObject<HTMLDivElement | null>;
  onSelectPlanForTrial: (planLabel: string) => void;
  onOpenAria: () => void;
  onOpenWorkoutSheet: (payload: WorkoutPreviewPayload) => void;
}

interface TiltState {
  rotateX: number;
  rotateY: number;
  glareX: number;
  glareY: number;
  active: boolean;
}

const DEFAULT_TILT: TiltState = {
  rotateX: 0,
  rotateY: 0,
  glareX: 50,
  glareY: 50,
  active: false,
};

function InteractivePlanCard({
  plan,
  index,
  scrollRootRef,
  onSelectPlanForTrial,
}: {
  plan: MembershipPlan;
  index: number;
  scrollRootRef: React.RefObject<HTMLDivElement | null>;
  onSelectPlanForTrial: (planLabel: string) => void;
}) {
  const [tilt, setTilt] = useState<TiltState>(DEFAULT_TILT);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 9;
    const rotateX = (0.5 - y) * 9;
    setTilt({
      rotateX,
      rotateY,
      glareX: x * 100,
      glareY: y * 100,
      active: true,
    });
  };

  const resetTilt = () => setTilt(DEFAULT_TILT);

  const borderClass = plan.popular
    ? "border-[#C8FF00]/65 shadow-[0_14px_34px_-14px_rgba(200,255,0,0.24)]"
    : plan.accent === "orange"
    ? "border-[#FF6B00]/50"
    : "border-[#272B36]";

  const ctaClass = plan.popular
    ? "bg-[#C8FF00] text-[#0F1115] hover:bg-[#B8EB00]"
    : plan.accent === "orange"
    ? "bg-[#FF6B00] text-[#0F1115] hover:bg-[#E86100]"
    : "bg-[#C8FF00] text-[#0F1115] hover:bg-[#B8EB00]";

  return (
    <ScrollReveal3D scrollRootRef={scrollRootRef} delayMs={index * 90}>
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        onPointerCancel={resetTilt}
        className={`relative overflow-hidden rounded-[20px] border bg-[#1A1D24] p-4 transition-shadow duration-200 ${borderClass}`}
        style={{
          transform: `perspective(900px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg) scale(${
            tilt.active ? 1.012 : 1
          })`,
          transition: tilt.active
            ? "transform 90ms ease-out"
            : "transform 360ms cubic-bezier(0.16, 1, 0.3, 1)",
          willChange: "transform",
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: tilt.active ? 0.14 : 0,
            background: `radial-gradient(circle at ${tilt.glareX}% ${tilt.glareY}%, rgba(200, 255, 0, 0.45), transparent 60%)`,
          }}
        />

        <div className="relative z-10">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-[17px] font-semibold tracking-tight text-[#F8FAFC]">
                  {plan.name}
                </h3>
                {plan.popular && (
                  <span className="text-[11px] font-semibold text-[#FF6B00]">
                    · Most Popular
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-[12.5px] leading-snug text-slate-400">
                {plan.tagline}
              </p>
            </div>
            <div className="shrink-0 text-right">
              <span className="font-mono-num text-[21px] font-semibold text-[#F8FAFC]">
                {plan.priceText}
              </span>
              <span className="text-[11px] text-slate-400">/mo</span>
            </div>
          </div>

          <div className="my-3.5 h-px bg-[#272B36]" />

          <ul className="space-y-2">
            {plan.features.map((feat) => (
              <li
                key={feat}
                className="flex items-center gap-2.5 text-[13px] text-slate-200"
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                    plan.accent === "orange"
                      ? "bg-[#FF6B00]/20 text-[#FF6B00]"
                      : "bg-[#C8FF00]/18 text-[#C8FF00]"
                  }`}
                >
                  <Check className="h-2.5 w-2.5" strokeWidth={2.75} />
                </span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>

          <InkWellButton
            type="button"
            onClick={() => onSelectPlanForTrial(plan.label)}
            className={`mt-4 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-[14px] px-4 py-2.5 text-[13.5px] font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer ${ctaClass}`}
          >
            <span>Book Free 3-Day Trial</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </InkWellButton>
        </div>
      </div>
    </ScrollReveal3D>
  );
}

export function HomeTab({
  scrollTop,
  scrollRootRef,
  onSelectPlanForTrial,
  onOpenAria,
  onOpenWorkoutSheet,
}: HomeTabProps) {
  const [heroPhotoSrc, setHeroPhotoSrc] = useState(HERO_GYM_PHOTO_URL);
  const [heroPhotoFailed, setHeroPhotoFailed] = useState(false);

  // Pull-to-refresh state
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const [dailyKcal, setDailyKcal] = useState(1850);
  const pullStartYRef = useRef<number | null>(null);

  const clampedScroll = Math.min(scrollTop, 240);
  const heroCardRotateX = Math.min(5, clampedScroll * 0.02);
  const heroScale = Math.max(0.96, 1 - clampedScroll * 0.00018);

  const handlePhotoError = () => {
    if (heroPhotoSrc === HERO_GYM_PHOTO_URL) {
      setHeroPhotoSrc(HERO_GYM_PHOTO_FALLBACK);
    } else {
      setHeroPhotoFailed(true);
    }
  };

  const handleFeedPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (scrollTop <= 2 && !refreshing) {
      pullStartYRef.current = e.clientY;
    } else {
      pullStartYRef.current = null;
    }
  };

  const handleFeedPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pullStartYRef.current === null || refreshing) return;
    const delta = e.clientY - pullStartYRef.current;
    if (delta > 0 && scrollTop <= 2) {
      setPullDistance(Math.min(72, delta * 0.55));
    } else {
      setPullDistance(0);
    }
  };

  const handleFeedPointerEnd = () => {
    if (pullStartYRef.current === null) return;
    pullStartYRef.current = null;
    if (pullDistance >= 44 && !refreshing) {
      setRefreshing(true);
      setPullDistance(52);
      window.setTimeout(() => {
        setDailyKcal((prev) => (prev === 1850 ? 1885 : 1850));
        setRefreshing(false);
        setPullDistance(0);
      }, 750);
    } else {
      setPullDistance(0);
    }
  };

  return (
    <div
      onPointerDown={handleFeedPointerDown}
      onPointerMove={handleFeedPointerMove}
      onPointerUp={handleFeedPointerEnd}
      onPointerCancel={handleFeedPointerEnd}
      className="space-y-6 px-4 pt-3 pb-6"
    >
      {/* Pull-to-Refresh Indicator */}
      <div
        className="overflow-hidden transition-all duration-200 ease-out"
        style={{
          height: pullDistance > 0 || refreshing ? `${Math.max(pullDistance, 44)}px` : "0px",
          opacity: pullDistance > 8 || refreshing ? 1 : 0,
        }}
      >
        <div className="flex h-full items-center justify-center gap-2 text-[11.5px] font-semibold text-[#C8FF00]">
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            style={
              !refreshing
                ? { transform: `rotate(${pullDistance * 4}deg)` }
                : undefined
            }
          />
          <span>
            {refreshing
              ? "Syncing 3D Biometrics..."
              : pullDistance >= 44
              ? "Release to refresh"
              : "Pull to refresh"}
          </span>
        </div>
      </div>

      {/* Three.js 3D Interactive Hero Banner over Athletic Gym Photography */}
      <section className="perspective-1000">
        <div
          className="relative overflow-hidden rounded-[22px] border border-[#272B36] bg-[#1A1D24] shadow-[0_22px_45px_-20px_rgba(0,0,0,0.85)]"
          style={{
            transform: `perspective(1000px) rotateX(${heroCardRotateX}deg) scale(${heroScale})`,
            transformOrigin: "center top",
            willChange: "transform",
          }}
        >
          {/* Blended Gym Photo + Transparent Three.js WebGL 3D Scene */}
          <div className="relative h-[248px] w-full overflow-hidden bg-[#121316]">
            {!heroPhotoFailed && (
              <img
                src={heroPhotoSrc}
                alt="IronPulse luxury athletic training studio"
                referrerPolicy="no-referrer"
                onError={handlePhotoError}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-50 saturate-75 contrast-110"
                style={{
                  transform: `translate3d(0, ${clampedScroll * 0.14}px, 0) scale(1.06)`,
                }}
              />
            )}

            {/* Moody radial vignette so 3D metallic dumbbell pops against the photo */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 42%, rgba(18,19,22,0.28) 0%, rgba(18,19,22,0.82) 88%)",
              }}
            />

            {/* Interactive Three.js 3D Canvas */}
            <div className="relative z-10 h-full w-full">
              <HeroThreeScene />
            </div>

            {/* Subtle top-left interaction hint */}
            <div className="pointer-events-none absolute left-3.5 top-3 z-20 text-[10.5px] font-medium tracking-wide text-slate-300/90">
              3D Biometric Rig · Drag to Rotate
            </div>

            {/* Clean bottom scrim for WCAG AA contrast behind headline */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-[#121316] via-[#121316]/85 to-transparent"
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 px-4 pb-3.5">
              <p className="text-[11.5px] font-semibold tracking-wide text-[#C8FF00]">
                Biometric Performance Club · Est. 2026
              </p>
              <h1 className="mt-0.5 font-display text-[22px] font-bold leading-[1.15] tracking-tight text-[#F8FAFC] text-balance">
                Next-Gen AI Fitness &amp; Biometric Club
              </h1>
            </div>
          </div>

          {/* Biometric Telemetry Rings Layer */}
          <div className="relative border-t border-[#272B36] bg-[#1A1D24] px-4 py-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-[12px] font-medium text-slate-300">
                Live Member Biometrics
              </span>
              <button
                type="button"
                onClick={onOpenAria}
                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#C8FF00] hover:text-[#DCFF55] transition-colors cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Ask Aria</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-0.5">
              <div className="flex justify-center rounded-xl border border-[#272B36] bg-[#121316]/90 py-3">
                <CircularRing
                  value={dailyKcal}
                  max={2400}
                  color="#C8FF00"
                  trackColor="rgba(39, 43, 54, 0.9)"
                  primaryText={dailyKcal.toLocaleString()}
                  secondaryText="/ 2,400 kcal"
                  label="Daily Calories"
                />
              </div>
              <div className="flex justify-center rounded-xl border border-[#272B36] bg-[#121316]/90 py-3">
                <CircularRing
                  value={14}
                  max={15}
                  color="#FF6B00"
                  trackColor="rgba(39, 43, 54, 0.9)"
                  primaryText="14 Days"
                  secondaryText="93% Goal"
                  label="Active Streak"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Male & Female Exercising Athletes Live Studio Workouts */}
      <AthletesShowcase onOpenWorkoutSheet={onOpenWorkoutSheet} />

      {/* Membership Plans Section */}
      <section aria-labelledby="plans-heading" className="space-y-3.5">
        <ScrollReveal3D scrollRootRef={scrollRootRef}>
          <div className="flex items-end justify-between px-0.5">
            <div>
              <h2
                id="plans-heading"
                className="font-display text-[19px] font-bold tracking-tight text-[#F8FAFC]"
              >
                Membership Plans
              </h2>
              <p className="mt-0.5 text-[12.5px] text-slate-400">
                Every tier begins with a complimentary 3-day trial.
              </p>
            </div>
          </div>
        </ScrollReveal3D>

        <div className="space-y-3.5">
          {MEMBERSHIP_PLANS.map((plan, index) => (
            <InteractivePlanCard
              key={plan.id}
              plan={plan}
              index={index}
              scrollRootRef={scrollRootRef}
              onSelectPlanForTrial={onSelectPlanForTrial}
            />
          ))}
        </div>
      </section>

      {/* Club Architecture Strip */}
      <ScrollReveal3D scrollRootRef={scrollRootRef} delayMs={60}>
        <section className="rounded-2xl border border-[#272B36] bg-[#1A1D24] px-4 py-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[15px] font-semibold text-[#F8FAFC]">
              Club Architecture
            </h2>
            <span className="text-[11.5px] text-slate-400">24/7 Biometric Entry</span>
          </div>

          <div className="mt-3 divide-y divide-[#272B36]">
            <div className="flex items-center justify-between py-2.5 text-[13px]">
              <span className="flex items-center gap-2 text-slate-300">
                <Flame className="h-4 w-4 text-[#FF6B00]" />
                Recovery &amp; Thermal Suite
              </span>
              <span className="font-mono-num text-[12px] text-slate-400">
                Cryo · Sauna
              </span>
            </div>
            <div className="flex items-center justify-between pt-2.5 text-[13px]">
              <span className="flex items-center gap-2 text-slate-300">
                <ShieldCheck className="h-4 w-4 text-[#C8FF00]" />
                3D Body Scan Calibration
              </span>
              <span className="font-mono-num text-[12px] text-[#C8FF00]">
                0.8mm Precision
              </span>
            </div>
          </div>
        </section>
      </ScrollReveal3D>
    </div>
  );
}
