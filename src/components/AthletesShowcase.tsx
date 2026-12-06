import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Flame, Pause, Play, Timer } from "lucide-react";
import { InkWellButton } from "./InkWell";

export interface WorkoutPreviewPayload {
  id: "male" | "female";
  athlete: string;
  specialty: string;
  title: string;
  accent: "lime" | "orange";
  protocol: string[];
  metricLabel: string;
  metricValue: string;
  active: boolean;
  onToggleActive: () => void;
}

interface AthletesShowcaseProps {
  onOpenWorkoutSheet?: (payload: WorkoutPreviewPayload) => void;
}

type AthleteGender = "male" | "female";

const MALE_ATHLETE_IMG =
  "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=700&q=80";
const FEMALE_ATHLETE_IMG =
  "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=700&q=80";

function formatElapsed(sec: number): string {
  const m = Math.floor(sec / 60)
    .toString()
    .padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export function AthletesShowcase({
  onOpenWorkoutSheet,
}: AthletesShowcaseProps) {
  const [gender, setGender] = useState<AthleteGender>("male");
  const [maleActive, setMaleActive] = useState(true);
  const [femaleActive, setFemaleActive] = useState(true);

  const [repSeconds, setRepSeconds] = useState(42);
  const [kcalBurned, setKcalBurned] = useState(348);

  const [maleImgFailed, setMaleImgFailed] = useState(false);
  const [femaleImgFailed, setFemaleImgFailed] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (maleActive) {
        setRepSeconds((prev) => prev + 1);
      }
      if (femaleActive) {
        setKcalBurned((prev) => prev + 1);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [maleActive, femaleActive]);

  const currentSet = (Math.floor(repSeconds / 45) % 4) + 1;
  const currentReps = (repSeconds % 12) + 1;

  const openMarcusSheet = (activeOverride?: boolean) => {
    onOpenWorkoutSheet?.({
      id: "male",
      athlete: "Marcus",
      specialty: "Strength & Hypertrophy",
      title: "Heavy Dumbbell & Barbell Training",
      accent: "lime",
      protocol: [
        "Incline Dumbbell Press · 4 × 8–10 reps",
        "Barbell Romanian Deadlift · 3 × 10 reps",
        "90s Biometric Rest · Zone 3 Heart Rate",
      ],
      metricLabel: `Set ${currentSet}/4 · Rep ${currentReps}/12`,
      metricValue: formatElapsed(repSeconds),
      active: activeOverride ?? maleActive,
      onToggleActive: () => setMaleActive((v) => !v),
    });
  };

  const openElenaSheet = (activeOverride?: boolean) => {
    onOpenWorkoutSheet?.({
      id: "female",
      athlete: "Elena",
      specialty: "HIIT & Athletic Sculpt",
      title: "Kettlebell & Core Conditioning",
      accent: "orange",
      protocol: [
        "Kettlebell Swings · 45s On / 15s Off",
        "Hollow-Body Core Hold · 4 × 40s",
        "14.2 kcal/min · Zone 4 Peak Burn",
      ],
      metricLabel: "14.2 kcal/min · Zone 4 HIIT",
      metricValue: `${kcalBurned} kcal`,
      active: activeOverride ?? femaleActive,
      onToggleActive: () => setFemaleActive((v) => !v),
    });
  };

  return (
    <section aria-labelledby="athletes-heading" className="space-y-3">
      {/* Header + Material 3 FilterChip Male/Female Toggle */}
      <div className="flex items-center justify-between gap-2 px-0.5">
        <div className="min-w-0">
          <h2
            id="athletes-heading"
            className="font-display text-[17px] font-bold tracking-tight text-[#F8FAFC]"
          >
            Live Studio Workouts
          </h2>
          <p className="text-[11.5px] text-slate-400">
            Male &amp; Female Athletes
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <InkWellButton
            type="button"
            onClick={() => setGender("male")}
            className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-3 text-[12px] font-semibold transition-colors cursor-pointer ${
              gender === "male"
                ? "border-[#C8FF00]/60 bg-[#C8FF00]/18 text-[#C8FF00]"
                : "border-[#272B36] bg-[#1A1D24] text-slate-300 hover:text-white"
            }`}
          >
            {gender === "male" && <Check className="h-3.5 w-3.5" />}
            <span>Male</span>
          </InkWellButton>

          <InkWellButton
            type="button"
            onClick={() => setGender("female")}
            className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-3 text-[12px] font-semibold transition-colors cursor-pointer ${
              gender === "female"
                ? "border-[#FF6B00]/60 bg-[#FF6B00]/20 text-[#FF6B00]"
                : "border-[#272B36] bg-[#1A1D24] text-slate-300 hover:text-white"
            }`}
          >
            {gender === "female" && <Check className="h-3.5 w-3.5" />}
            <span>Female</span>
          </InkWellButton>
        </div>
      </div>

      {/* Animated Material 3 Athlete Card */}
      <AnimatePresence mode="wait">
        {gender === "male" ? (
          <motion.div
            key="athlete-male"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden rounded-[20px] border border-[#C8FF00]/45 bg-[#1A1D24]"
          >
            <div
              role="button"
              tabIndex={0}
              onClick={() => openMarcusSheet()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") openMarcusSheet();
              }}
              className="relative h-[168px] w-full cursor-pointer overflow-hidden bg-[#121316]"
            >
              {!maleImgFailed ? (
                <img
                  src={MALE_ATHLETE_IMG}
                  alt="Marcus performing heavy dumbbell and barbell strength training"
                  referrerPolicy="no-referrer"
                  onError={() => setMaleImgFailed(true)}
                  className="h-full w-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1C2128] to-[#121316] text-[#C8FF00]/60">
                  <Timer className="h-10 w-10" />
                </div>
              )}

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#1A1D24] via-[#121316]/45 to-transparent"
              />

              <div className="absolute inset-x-3.5 bottom-3 flex items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-[#C8FF00]">
                    Marcus · Strength &amp; Hypertrophy
                  </p>
                  <h3 className="font-display text-[16px] font-bold text-[#F8FAFC]">
                    Heavy Dumbbell &amp; Barbell Training
                  </h3>
                </div>
                <span className="rounded-md bg-black/50 px-2 py-0.5 text-[10px] font-medium text-slate-200">
                  Tap for Sheet
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C8FF00]/15 text-[#C8FF00]">
                  <Timer className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="font-mono-num text-[15px] font-semibold text-[#F8FAFC]">
                    {formatElapsed(repSeconds)}{" "}
                    <span className="text-[11.5px] font-normal text-slate-400">
                      · Set {currentSet}/4
                    </span>
                  </p>
                  <p className="font-mono-num text-[11px] text-[#C8FF00]">
                    Rep {currentReps}/12 {maleActive ? "· Active" : "· Paused"}
                  </p>
                </div>
              </div>

              <InkWellButton
                type="button"
                onClick={() => {
                  const next = !maleActive;
                  setMaleActive(next);
                  openMarcusSheet(next);
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[14px] bg-[#C8FF00] px-4 py-2 text-[12.5px] font-semibold text-[#0F1115] transition-transform active:scale-95 cursor-pointer"
              >
                {maleActive ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Start Session</span>
                  </>
                )}
              </InkWellButton>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="athlete-female"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className="overflow-hidden rounded-[20px] border border-[#FF6B00]/50 bg-[#1A1D24]"
          >
            <div
              role="button"
              tabIndex={0}
              onClick={() => openElenaSheet()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") openElenaSheet();
              }}
              className="relative h-[168px] w-full cursor-pointer overflow-hidden bg-[#121316]"
            >
              {!femaleImgFailed ? (
                <img
                  src={FEMALE_ATHLETE_IMG}
                  alt="Elena performing kettlebell and core conditioning HIIT workout"
                  referrerPolicy="no-referrer"
                  onError={() => setFemaleImgFailed(true)}
                  className="h-full w-full object-cover object-center transition-transform duration-300 hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#231B16] to-[#121316] text-[#FF6B00]/60">
                  <Flame className="h-10 w-10" />
                </div>
              )}

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#1A1D24] via-[#121316]/45 to-transparent"
              />

              <div className="absolute inset-x-3.5 bottom-3 flex items-end justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold text-[#FF6B00]">
                    Elena · HIIT &amp; Athletic Sculpt
                  </p>
                  <h3 className="font-display text-[16px] font-bold text-[#F8FAFC]">
                    Kettlebell &amp; Core Conditioning
                  </h3>
                </div>
                <span className="rounded-md bg-black/50 px-2 py-0.5 text-[10px] font-medium text-slate-200">
                  Tap for Sheet
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF6B00]/18 text-[#FF6B00]">
                  <Flame className="h-4.5 w-4.5" />
                </div>
                <div>
                  <p className="font-mono-num text-[15px] font-semibold text-[#F8FAFC]">
                    {kcalBurned} kcal
                  </p>
                  <p className="font-mono-num text-[11px] text-[#FF6B00]">
                    14.2 kcal/min {femaleActive ? "· Burning" : "· Paused"}
                  </p>
                </div>
              </div>

              <InkWellButton
                type="button"
                onClick={() => {
                  const next = !femaleActive;
                  setFemaleActive(next);
                  openElenaSheet(next);
                }}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[14px] bg-[#FF6B00] px-4 py-2 text-[12.5px] font-semibold text-[#0F1115] transition-transform active:scale-95 cursor-pointer"
              >
                {femaleActive ? (
                  <>
                    <Pause className="h-3.5 w-3.5 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Start Session</span>
                  </>
                )}
              </InkWellButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
