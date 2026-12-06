import { AnimatePresence, motion } from "motion/react";
import {
  CalendarCheck,
  Check,
  Home,
  LockKeyhole,
  Sparkles,
  X,
} from "lucide-react";
import type { TabId } from "../types";
import { InkWellButton } from "./InkWell";
import { IronPulseLogo } from "./IronPulseLogo";

interface TabSwitcherModalProps {
  open: boolean;
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  onClose: () => void;
}

const SWITCHER_CARDS: {
  id: TabId;
  title: string;
  subtitle: string;
  icon: typeof Home;
  accent: "lime" | "orange";
}[] = [
  {
    id: "home",
    title: "Home & Plans",
    subtitle: "3D Rig · Biometrics · Tiers",
    icon: Home,
    accent: "lime",
  },
  {
    id: "booking",
    title: "Trial Booking",
    subtitle: "Free 3-Day Biometric Pass",
    icon: CalendarCheck,
    accent: "orange",
  },
  {
    id: "aria",
    title: "Aria AI Coach",
    subtitle: "Female Voice Coach · Macros",
    icon: Sparkles,
    accent: "lime",
  },
  {
    id: "owner",
    title: "Owner Portal",
    subtitle: "PIN 1234 · Queue & KPIs",
    icon: LockKeyhole,
    accent: "orange",
  },
];

export function TabSwitcherModal({
  open,
  activeTab,
  onSelectTab,
  onClose,
}: TabSwitcherModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="tab-switcher-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="absolute inset-0 z-40 flex items-end bg-black/65 backdrop-blur-[3px]"
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-[28px] border-t border-[#2A2F3D] bg-[#16181F] px-4 pt-3 pb-5 shadow-[0_-18px_50px_rgba(0,0,0,0.85)]"
          >
            <div className="mx-auto mb-3 h-1 w-9 rounded-full bg-slate-600" />

            <div className="mb-3.5 flex items-center justify-between px-1">
              <div className="flex items-center gap-2.5">
                <IronPulseLogo size={32} />
                <div>
                  <h2 className="font-display text-[15px] font-bold text-[#F8FAFC]">
                    Quick Tab Switcher
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Jump directly to any IronPulse screen
                  </p>
                </div>
              </div>

              <InkWellButton
                type="button"
                onClick={onClose}
                aria-label="Close tab switcher"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-slate-300 hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </InkWellButton>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {SWITCHER_CARDS.map((card) => {
                const Icon = card.icon;
                const isActive = activeTab === card.id;
                return (
                  <InkWellButton
                    key={card.id}
                    type="button"
                    onClick={() => {
                      onSelectTab(card.id);
                      onClose();
                    }}
                    className={`flex flex-col items-start justify-between rounded-[18px] border p-3.5 text-left transition-colors cursor-pointer ${
                      isActive
                        ? "border-[#C8FF00]/70 bg-[#C8FF00]/12"
                        : "border-[#272B36] bg-[#1A1D24] hover:border-[#394052]"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                          isActive || card.accent === "lime"
                            ? "bg-[#C8FF00]/18 text-[#C8FF00]"
                            : "bg-[#FF6B00]/18 text-[#FF6B00]"
                        }`}
                      >
                        <Icon className="h-4.5 w-4.5" strokeWidth={2.2} />
                      </span>
                      {isActive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#C8FF00] px-2 py-0.5 text-[10px] font-bold text-[#0F1115]">
                          <Check className="h-2.5 w-2.5" strokeWidth={3} />
                          Active
                        </span>
                      )}
                    </div>

                    <div className="mt-3">
                      <p className="font-display text-[13.5px] font-semibold text-[#F8FAFC]">
                        {card.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-400">
                        {card.subtitle}
                      </p>
                    </div>
                  </InkWellButton>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
