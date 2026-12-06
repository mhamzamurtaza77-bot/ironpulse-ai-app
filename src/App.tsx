import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  CalendarCheck,
  CheckCircle2,
  Flame,
  Home,
  LockKeyhole,
  Pause,
  Play,
  Sparkles,
  Timer,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { AriaCoachTab } from "./components/AriaCoachTab";
import type { WorkoutPreviewPayload } from "./components/AthletesShowcase";
import { BookingTab } from "./components/BookingTab";
import {
  ControlCenterShade,
  type ShadeNotification,
} from "./components/ControlCenterShade";
import { HomeTab } from "./components/HomeTab";
import { InkWellButton } from "./components/InkWell";
import { IronPulseLogo } from "./components/IronPulseLogo";
import { OwnerPortalTab } from "./components/OwnerPortalTab";
import {
  OfflineIndicator,
  PWAInstallButton,
} from "./components/PWAInstallButton";
import { TabSwitcherModal } from "./components/TabSwitcherModal";
import {
  INITIAL_NOTIFICATIONS,
  MEMBERSHIP_PLANS,
} from "./constants/studioData";
import type {
  BookingInput,
  BookingRecord,
  BookingStatus,
  StudioNotification,
  TabId,
} from "./types";
import {
  createLocalBooking,
  loadLocalBookings,
  updateBookingStatusLocal,
} from "./utils/bookings";

interface SnackBarState {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: "home", label: "Home", icon: Home },
  { id: "booking", label: "Booking", icon: CalendarCheck },
  { id: "aria", label: "Aria AI", icon: Sparkles },
  { id: "owner", label: "Owner", icon: LockKeyhole },
];

const TAB_LABELS: Record<TabId, string> = {
  home: "Home & Plans",
  booking: "Trial Booking",
  aria: "Aria AI Coach",
  owner: "Owner Portal",
};

const INITIAL_SHADE_NOTIFICATIONS: ShadeNotification[] = [
  {
    id: "shade-1",
    app: "Aria AI",
    title: "Aria AI: Ready for your 3-day trial prep",
    body: "Ask Aria for your custom macro baseline and opening strength split.",
    time: "2m ago",
    accent: "lime",
  },
  {
    id: "shade-2",
    app: "IronPulse",
    title: "IronPulse: Peak hours ending soon",
    body: "Recovery Spa & 3D Body Scan bays open with zero wait in 18 mins.",
    time: "14m ago",
    accent: "orange",
  },
];

function AndroidStatusBar({
  wifiEnabled,
  onOpenControlCenter,
}: {
  wifiEnabled: boolean;
  onOpenControlCenter: () => void;
}) {
  const dragStartYRef = useRef<number | null>(null);
  const didDragOpenRef = useRef(false);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragStartYRef.current = e.clientY;
    didDragOpenRef.current = false;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current !== null && !didDragOpenRef.current) {
      if (e.clientY - dragStartYRef.current >= 20) {
        didDragOpenRef.current = true;
        onOpenControlCenter();
      }
    }
  };

  const handlePointerUp = () => {
    dragStartYRef.current = null;
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Pull down or tap to open Control Center and Notification Shade"
      onClick={() => {
        if (!didDragOpenRef.current) onOpenControlCenter();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onOpenControlCenter();
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="hidden min-[520px]:flex h-[32px] shrink-0 cursor-pointer items-center justify-between bg-[#121316] px-5 pt-0.5 select-none transition-colors hover:bg-[#16181D]"
      title="Tap or drag down for Quick Settings"
    >
      {/* Left Time */}
      <span className="font-mono-num text-[12px] font-semibold tracking-tight text-[#F8FAFC]">
        9:41
      </span>

      {/* Android Center Pinhole Camera */}
      <div
        aria-hidden="true"
        className="flex h-[14px] w-[14px] items-center justify-center rounded-full border border-[#242834] bg-[#060709] shadow-inner"
      >
        <span className="h-[5px] w-[5px] rounded-full bg-[#1C2A44] ring-1 ring-[#38BDF8]/35" />
      </div>

      {/* Right 5G Signal + Wi-Fi + Battery */}
      <div className="flex items-center gap-1.5 text-[#F8FAFC]">
        <div className="flex items-end gap-[1.5px]">
          <span className="h-[4px] w-[2px] rounded-[0.5px] bg-[#F8FAFC]" />
          <span className="h-[6px] w-[2px] rounded-[0.5px] bg-[#F8FAFC]" />
          <span className="h-[8px] w-[2px] rounded-[0.5px] bg-[#F8FAFC]" />
          <span className="h-[10px] w-[2px] rounded-[0.5px] bg-[#F8FAFC]/90" />
        </div>
        <span className="text-[9.5px] font-bold tracking-tight text-slate-200">
          5G
        </span>

        {wifiEnabled ? (
          <Wifi className="h-3 w-3 text-[#F8FAFC]" strokeWidth={2.3} />
        ) : (
          <WifiOff className="h-3 w-3 text-slate-500" strokeWidth={2.1} />
        )}

        <div className="flex items-center gap-[1.5px]">
          <div className="flex h-[10px] w-[19px] items-center rounded-[3px] border border-slate-400/75 p-[1.5px]">
            <div className="h-full w-[82%] rounded-[1.5px] bg-[#C8FF00]" />
          </div>
          <span className="h-[4px] w-[1.5px] rounded-r bg-slate-400/75" />
        </div>
      </div>
    </div>
  );
}

const flutterFadeThroughVariants = {
  enter: {
    opacity: 0,
    y: 12,
    scale: 0.985,
  },
  center: {
    opacity: 1,
    y: 0,
    scale: 1,
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.99,
  },
};

export default function App() {
  const [tabHistory, setTabHistory] = useState<TabId[]>(["home"]);
  const activeTab = tabHistory[tabHistory.length - 1];

  const [selectedPlan, setSelectedPlan] = useState<string>(
    MEMBERSHIP_PLANS[1].label
  );
  const [bookings, setBookings] = useState<BookingRecord[]>(() =>
    loadLocalBookings()
  );
  const [scrollTop, setScrollTop] = useState(0);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<StudioNotification[]>(
    INITIAL_NOTIFICATIONS
  );

  // Quick Tab Switcher Modal triggered by Android Recents (□)
  const [tabSwitcherOpen, setTabSwitcherOpen] = useState(false);

  // Flutter Material 3 showModalBottomSheet workout preview
  const [activeWorkoutSheet, setActiveWorkoutSheet] =
    useState<WorkoutPreviewPayload | null>(null);

  // Flutter Material 3 floating SnackBar
  const [snackBar, setSnackBar] = useState<SnackBarState | null>(null);
  const snackTimerRef = useRef<number | null>(null);

  // Android Quick Settings & Notification Shade state
  const [controlCenterOpen, setControlCenterOpen] = useState(false);
  const [shadeNotifications, setShadeNotifications] = useState<
    ShadeNotification[]
  >(INITIAL_SHADE_NOTIFICATIONS);
  const [wifiEnabled, setWifiEnabled] = useState(true);
  const [bluetoothEnabled, setBluetoothEnabled] = useState(true);
  const [gymMode, setGymMode] = useState(true);
  const [brightness, setBrightness] = useState(100);
  const [volume, setVolume] = useState(85);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    return () => {
      if (snackTimerRef.current) window.clearTimeout(snackTimerRef.current);
    };
  }, []);

  const showSnackBar = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      if (snackTimerRef.current) {
        window.clearTimeout(snackTimerRef.current);
      }
      const id = Date.now();
      setSnackBar({ id, message, actionLabel, onAction });
      snackTimerRef.current = window.setTimeout(() => {
        setSnackBar((curr) => (curr?.id === id ? null : curr));
      }, 4000);
    },
    []
  );

  const switchTab = useCallback((nextTab: TabId) => {
    setTabHistory((prev) => {
      const current = prev[prev.length - 1];
      if (current === nextTab) return prev;
      return [...prev.slice(-7), nextTab];
    });
    setNotificationsOpen(false);
    setActiveWorkoutSheet(null);
    setTabSwitcherOpen(false);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setScrollTop(0);
  }, [activeTab]);

  const handleScroll = () => {
    if (scrollContainerRef.current) {
      setScrollTop(scrollContainerRef.current.scrollTop);
    }
  };

  const handleSelectPlanForTrial = useCallback(
    (planLabel: string) => {
      setSelectedPlan(planLabel);
      switchTab("booking");
    },
    [switchTab]
  );

  const handleCreateBooking = useCallback(
    (payload: BookingInput, source: "app" | "aria" = "app") => {
      const record = createLocalBooking(payload, source);
      setBookings(loadLocalBookings());
      showSnackBar(
        `Trial pass reserved for ${record.customerName}`,
        "View",
        () => {
          setSnackBar(null);
          switchTab("owner");
        }
      );
      return record;
    },
    [showSnackBar, switchTab]
  );

  const handleStatusChange = useCallback(
    (id: string, nextStatus: BookingStatus) => {
      const currentList = loadLocalBookings();
      const target = currentList.find((item) => item.id === id);
      const prevStatus = target?.status;

      const updated = updateBookingStatusLocal(id, nextStatus);
      setBookings(updated);

      if (target && prevStatus && prevStatus !== nextStatus) {
        showSnackBar(
          `${target.customerName} marked as ${nextStatus}`,
          "Undo",
          () => {
            const reverted = updateBookingStatusLocal(id, prevStatus);
            setBookings(reverted);
            setSnackBar(null);
          }
        );
      }
    },
    [showSnackBar]
  );

  const handleToggleNotifications = () => {
    setNotificationsOpen((prev) => {
      const next = !prev;
      if (next) {
        setNotifications((items) =>
          items.map((n) => ({ ...n, unread: false }))
        );
      }
      return next;
    });
  };

  // Android System 3-Button Navigation handlers (stays inside IronPulse Studio at all times)
  const handleAndroidBack = () => {
    if (controlCenterOpen) {
      setControlCenterOpen(false);
      return;
    }
    if (tabSwitcherOpen) {
      setTabSwitcherOpen(false);
      return;
    }
    if (activeWorkoutSheet) {
      setActiveWorkoutSheet(null);
      return;
    }
    if (notificationsOpen) {
      setNotificationsOpen(false);
      return;
    }
    if (tabHistory.length > 1) {
      setTabHistory((prev) => prev.slice(0, -1));
    }
  };

  const handleAndroidHome = () => {
    setControlCenterOpen(false);
    setActiveWorkoutSheet(null);
    setNotificationsOpen(false);
    setTabSwitcherOpen(false);
    switchTab("home");
  };

  const handleAndroidRecents = () => {
    setControlCenterOpen(false);
    setActiveWorkoutSheet(null);
    setNotificationsOpen(false);
    setTabSwitcherOpen((prev) => !prev);
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full items-center justify-center bg-[#121316] min-[520px]:bg-[#090A0D] px-0 py-0 min-[520px]:px-4 min-[520px]:py-5">
      {/* Subtle Studio Ambient Backdrop on Desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 hidden overflow-hidden min-[520px]:block"
      >
        <div className="absolute left-1/2 top-1/4 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-[#C8FF00]/[0.05] blur-[130px]" />
        <div className="absolute left-1/3 bottom-1/4 h-[340px] w-[340px] rounded-full bg-[#FF6B00]/[0.045] blur-[110px]" />
      </div>

      {/* Full-bleed (<520px) on mobile; centered Flagship Titanium Frame (>=520px) on desktop */}
      <div
        className="relative z-10 w-full min-[520px]:max-w-[410px] min-[520px]:rounded-[42px] min-[520px]:p-[5px] min-[520px]:bg-[linear-gradient(145deg,#393E4B_0%,#1F232B_38%,#2E333F_72%,#171A21_100%)] min-[520px]:shadow-[0_34px_85px_-16px_rgba(0,0,0,0.95),0_0_0_1px_rgba(255,255,255,0.12)]"
      >
        {/* Hardware Side Buttons (desktop frame only) */}
        <span
          aria-hidden="true"
          className="hidden min-[520px]:block absolute -right-[3px] top-28 h-10 w-[3px] rounded-r bg-[#434958]"
        />
        <span
          aria-hidden="true"
          className="hidden min-[520px]:block absolute -right-[3px] top-44 h-16 w-[3px] rounded-r bg-[#434958]"
        />

        {/* Inner Mobile Screen Shell (brightness controlled live by Quick Settings) */}
        <div
          className="relative flex h-[100dvh] min-[520px]:h-[820px] min-[520px]:max-h-[92vh] w-full flex-col overflow-hidden bg-[#121316] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] min-[520px]:pt-0 min-[520px]:pb-0 min-[520px]:rounded-[37px] min-[520px]:border min-[520px]:border-[#242834] transition-[filter] duration-150"
          style={{
            filter: `brightness(${brightness}%)`,
          }}
        >
          {/* Android Status Bar (desktop frame only — hidden on mobile <520px to prevent double status bar) */}
          <AndroidStatusBar
            wifiEnabled={wifiEnabled}
            onOpenControlCenter={() => setControlCenterOpen(true)}
          />

          {/* Quick Settings & Notification Shade Overlay */}
          <ControlCenterShade
            open={controlCenterOpen}
            onClose={() => setControlCenterOpen(false)}
            notifications={shadeNotifications}
            onDismissNotification={(id) =>
              setShadeNotifications((prev) => prev.filter((n) => n.id !== id))
            }
            onClearAllNotifications={() => setShadeNotifications([])}
            wifiEnabled={wifiEnabled}
            onToggleWifi={() => setWifiEnabled((v) => !v)}
            bluetoothEnabled={bluetoothEnabled}
            onToggleBluetooth={() => setBluetoothEnabled((v) => !v)}
            gymMode={gymMode}
            onToggleGymMode={() => setGymMode((v) => !v)}
            brightness={brightness}
            onBrightnessChange={setBrightness}
            volume={volume}
            onVolumeChange={setVolume}
          />

          {/* Flutter Material 3 Top AppBar with Custom Luxury SVG Emblem */}
          <header className="sticky top-0 z-30 flex h-[60px] shrink-0 items-center justify-between border-b border-[#242834] bg-[#121316] px-4">
            <div className="flex min-w-0 items-center gap-3">
              <IronPulseLogo size={38} />
              <div className="min-w-0">
                <h1 className="font-display truncate whitespace-nowrap text-[16px] font-semibold tracking-tight text-[#F8FAFC]">
                  IronPulse Studio
                </h1>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C8FF00]" />
                  <span className="text-[11px] font-medium text-[#C8FF00]">
                    24/7 Open · {TAB_LABELS[activeTab]}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <PWAInstallButton />
              <InkWellButton
                type="button"
                onClick={handleToggleNotifications}
                aria-label="Studio notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-200 transition-colors hover:bg-white/8 hover:text-white cursor-pointer"
              >
                <Bell className="h-[20px] w-[20px]" strokeWidth={2} />
                {unreadCount > 0 && (
                  <span className="absolute right-2 top-2 flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[#FF6B00] ring-2 ring-[#121316]" />
                )}
              </InkWellButton>
            </div>
          </header>

          <OfflineIndicator />

          {/* Material 3 Notification Sheet Popover */}
          {notificationsOpen && (
            <div className="absolute inset-x-3 top-[64px] min-[520px]:top-[94px] z-40 rounded-[22px] border border-[#2A2F3D] bg-[#1A1D24] p-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#272B36] pb-2.5">
                <span className="font-display text-[14px] font-semibold text-[#F8FAFC]">
                  Club Updates
                </span>
                <InkWellButton
                  type="button"
                  onClick={() => setNotificationsOpen(false)}
                  aria-label="Close notifications"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-[#272B36] hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </InkWellButton>
              </div>
              <div className="divide-y divide-[#272B36]">
                {notifications.map((item) => (
                  <div key={item.id} className="py-2.5 last:pb-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-semibold text-[#F8FAFC]">
                        {item.title}
                      </span>
                      <span className="shrink-0 text-[10.5px] text-slate-400">
                        {item.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12px] leading-snug text-slate-400">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Main Scrollable Viewport with Flutter FadeThrough Transitions */}
          <main
            ref={scrollContainerRef}
            onScroll={handleScroll}
            className="phone-scroll relative flex-1 overflow-y-auto overflow-x-hidden bg-[#121316]"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                variants={flutterFadeThroughVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
                className="min-h-full"
              >
                {activeTab === "home" && (
                  <HomeTab
                    scrollTop={scrollTop}
                    scrollRootRef={scrollContainerRef}
                    onSelectPlanForTrial={handleSelectPlanForTrial}
                    onOpenAria={() => switchTab("aria")}
                    onOpenWorkoutSheet={setActiveWorkoutSheet}
                  />
                )}

                {activeTab === "booking" && (
                  <BookingTab
                    selectedPlan={selectedPlan}
                    onPlanChange={setSelectedPlan}
                    onSubmitBooking={handleCreateBooking}
                    onAskAria={() => switchTab("aria")}
                  />
                )}

                {activeTab === "aria" && (
                  <AriaCoachTab
                    onBookFromAria={handleCreateBooking}
                    volume={volume}
                  />
                )}

                {activeTab === "owner" && (
                  <OwnerPortalTab
                    bookings={bookings}
                    onBookingsReplaced={setBookings}
                    onStatusChange={handleStatusChange}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          {/* Floating Flutter Material 3 SnackBar */}
          <AnimatePresence>
            {snackBar && (
              <motion.div
                key={snackBar.id}
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
                role="status"
                aria-live="polite"
                className="absolute inset-x-3 bottom-[114px] z-40 flex items-center justify-between gap-3 rounded-[12px] border border-[#343A46] bg-[#252932] px-4 py-3 shadow-[0_14px_34px_rgba(0,0,0,0.65)]"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C8FF00]" />
                  <span className="truncate text-[12.5px] font-medium text-[#F8FAFC]">
                    {snackBar.message}
                  </span>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  {snackBar.actionLabel && snackBar.onAction && (
                    <InkWellButton
                      type="button"
                      onClick={snackBar.onAction}
                      className="rounded-lg px-2.5 py-1 text-[12px] font-bold uppercase tracking-wide text-[#C8FF00] hover:bg-[#C8FF00]/12 cursor-pointer"
                    >
                      {snackBar.actionLabel}
                    </InkWellButton>
                  )}
                  <button
                    type="button"
                    onClick={() => setSnackBar(null)}
                    aria-label="Dismiss message"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Flutter Material 3 showModalBottomSheet Workout Preview */}
          <AnimatePresence>
            {activeWorkoutSheet && (
              <motion.div
                key="workout-modal-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setActiveWorkoutSheet(null)}
                className="absolute inset-0 z-40 flex items-end bg-black/60 backdrop-blur-[2px]"
              >
                <motion.div
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  exit={{ y: "100%" }}
                  transition={{ duration: 0.26, ease: [0.2, 0, 0, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full rounded-t-[28px] border-t border-[#2A2F3D] bg-[#1A1D24] px-5 pt-3 pb-6 shadow-[0_-18px_50px_rgba(0,0,0,0.8)]"
                >
                  <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-slate-600" />

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                          activeWorkoutSheet.accent === "lime"
                            ? "bg-[#C8FF00]/18 text-[#C8FF00]"
                            : "bg-[#FF6B00]/18 text-[#FF6B00]"
                        }`}
                      >
                        {activeWorkoutSheet.accent === "lime" ? (
                          <Timer className="h-5 w-5" />
                        ) : (
                          <Flame className="h-5 w-5" />
                        )}
                      </div>
                      <div>
                        <p
                          className={`text-[11.5px] font-semibold ${
                            activeWorkoutSheet.accent === "lime"
                              ? "text-[#C8FF00]"
                              : "text-[#FF6B00]"
                          }`}
                        >
                          {activeWorkoutSheet.athlete} ·{" "}
                          {activeWorkoutSheet.specialty}
                        </p>
                        <h3 className="font-display text-[17px] font-bold text-[#F8FAFC]">
                          {activeWorkoutSheet.title}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        activeWorkoutSheet.active
                          ? activeWorkoutSheet.accent === "lime"
                            ? "bg-[#C8FF00]/18 text-[#C8FF00]"
                            : "bg-[#FF6B00]/20 text-[#FF6B00]"
                          : "bg-slate-700/60 text-slate-300"
                      }`}
                    >
                      {activeWorkoutSheet.active ? "Live" : "Paused"}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#272B36] bg-[#121316] px-4 py-3">
                    <span className="text-[12px] text-slate-400">
                      {activeWorkoutSheet.metricLabel}
                    </span>
                    <span
                      className={`font-mono-num text-[15px] font-semibold ${
                        activeWorkoutSheet.accent === "lime"
                          ? "text-[#C8FF00]"
                          : "text-[#FF6B00]"
                      }`}
                    >
                      {activeWorkoutSheet.metricValue}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2">
                    <p className="text-[11.5px] font-semibold uppercase tracking-wider text-slate-400">
                      Session Protocol
                    </p>
                    {activeWorkoutSheet.protocol.map((step) => (
                      <div
                        key={step}
                        className="flex items-center gap-2.5 rounded-xl border border-[#272B36] bg-[#121316]/75 px-3.5 py-2.5 text-[12.5px] text-slate-200"
                      >
                        <span
                          className={`h-2 w-2 shrink-0 rounded-full ${
                            activeWorkoutSheet.accent === "lime"
                              ? "bg-[#C8FF00]"
                              : "bg-[#FF6B00]"
                          }`}
                        />
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    <InkWellButton
                      type="button"
                      onClick={() => {
                        const nextActive = !activeWorkoutSheet.active;
                        activeWorkoutSheet.onToggleActive();
                        setActiveWorkoutSheet((prev) =>
                          prev ? { ...prev, active: nextActive } : null
                        );
                        showSnackBar(
                          `${activeWorkoutSheet.athlete}'s session ${
                            nextActive ? "resumed" : "paused"
                          }`
                        );
                      }}
                      className={`flex min-h-[46px] items-center justify-center gap-2 rounded-[14px] px-4 py-2.5 text-[13px] font-semibold text-[#0F1115] cursor-pointer ${
                        activeWorkoutSheet.accent === "lime"
                          ? "bg-[#C8FF00] hover:bg-[#B8EB00]"
                          : "bg-[#FF6B00] hover:bg-[#E86100]"
                      }`}
                    >
                      {activeWorkoutSheet.active ? (
                        <>
                          <Pause className="h-4 w-4 fill-current" />
                          <span>Pause Session</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-4 w-4 fill-current" />
                          <span>Resume Session</span>
                        </>
                      )}
                    </InkWellButton>

                    <InkWellButton
                      type="button"
                      onClick={() => setActiveWorkoutSheet(null)}
                      className="flex min-h-[46px] items-center justify-center rounded-[14px] border border-[#2A2F3D] bg-[#121316] px-4 py-2.5 text-[13px] font-semibold text-slate-200 hover:bg-[#242834] cursor-pointer"
                    >
                      Done
                    </InkWellButton>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Tab Switcher Modal triggered by Android Recents (□) */}
          <TabSwitcherModal
            open={tabSwitcherOpen}
            activeTab={activeTab}
            onSelectTab={switchTab}
            onClose={() => setTabSwitcherOpen(false)}
          />

          {/* Flutter Material 3 Bottom NavigationBar (height 72px with stadium pill indicator) */}
          <nav
            aria-label="Primary Material 3 navigation"
            className="grid h-[72px] shrink-0 grid-cols-4 items-center border-t border-[#242834] bg-[#16181E] px-2"
          >
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <InkWellButton
                  key={id}
                  type="button"
                  onClick={() => switchTab(id)}
                  className={`group flex h-[60px] flex-col items-center justify-center rounded-2xl transition-colors cursor-pointer ${
                    active
                      ? "text-[#F8FAFC]"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  <span
                    className={`flex h-8 w-16 items-center justify-center rounded-full transition-all duration-200 ${
                      active
                        ? "bg-[#C8FF00]/20 text-[#C8FF00]"
                        : "bg-transparent group-hover:bg-white/6"
                    }`}
                  >
                    <Icon
                      className={`h-[20px] w-[20px] transition-transform duration-200 ${
                        active ? "scale-105" : ""
                      }`}
                      strokeWidth={active ? 2.4 : 1.8}
                    />
                  </span>
                  <span
                    className={`mt-1 whitespace-nowrap text-[11.5px] tracking-tight ${
                      active
                        ? "font-semibold text-[#C8FF00]"
                        : "font-medium text-slate-400"
                    }`}
                  >
                    {label}
                  </span>
                </InkWellButton>
              );
            })}
          </nav>

          {/* Android 3-Button System Navigation Bar (Back ◁, Home ○, Recents □) */}
          <div
            role="navigation"
            aria-label="Android system navigation"
            className="grid h-[34px] shrink-0 grid-cols-3 items-center border-t border-white/[0.06] bg-[#0D0E12] px-6 select-none"
          >
            <InkWellButton
              type="button"
              onClick={handleAndroidBack}
              aria-label="Android Back"
              title="Previous tab"
              className="flex h-full items-center justify-center rounded-full text-slate-300/85 hover:text-white cursor-pointer"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M11.5 2.5L4.5 8L11.5 13.5V2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
              </svg>
            </InkWellButton>

            <InkWellButton
              type="button"
              onClick={handleAndroidHome}
              aria-label="Android Home"
              title="Home tab"
              className="flex h-full items-center justify-center rounded-full text-slate-300/85 hover:text-white cursor-pointer"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="8"
                  cy="8"
                  r="5.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
              </svg>
            </InkWellButton>

            <InkWellButton
              type="button"
              onClick={handleAndroidRecents}
              aria-label="Android Recents"
              title="Quick Tab Switcher"
              className="flex h-full items-center justify-center rounded-full text-slate-300/85 hover:text-white cursor-pointer"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="3"
                  y="3"
                  width="10"
                  height="10"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
              </svg>
            </InkWellButton>
          </div>
        </div>
      </div>
    </div>
  );
}
