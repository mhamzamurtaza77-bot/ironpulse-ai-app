import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bluetooth,
  Moon,
  Sun,
  Volume2,
  Wifi,
  X,
  Zap,
} from "lucide-react";

export interface ShadeNotification {
  id: string;
  app: string;
  title: string;
  body: string;
  time: string;
  accent: "lime" | "orange";
}

interface ControlCenterShadeProps {
  open: boolean;
  onClose: () => void;
  notifications: ShadeNotification[];
  onDismissNotification: (id: string) => void;
  onClearAllNotifications: () => void;
  wifiEnabled: boolean;
  onToggleWifi: () => void;
  bluetoothEnabled: boolean;
  onToggleBluetooth: () => void;
  gymMode: boolean;
  onToggleGymMode: () => void;
  brightness: number;
  onBrightnessChange: (val: number) => void;
  volume: number;
  onVolumeChange: (val: number) => void;
}

export function ControlCenterShade({
  open,
  onClose,
  notifications,
  onDismissNotification,
  onClearAllNotifications,
  wifiEnabled,
  onToggleWifi,
  bluetoothEnabled,
  onToggleBluetooth,
  gymMode,
  onToggleGymMode,
  brightness,
  onBrightnessChange,
  volume,
  onVolumeChange,
}: ControlCenterShadeProps) {
  const [dragStartY, setDragStartY] = useState<number | null>(null);

  const handleHandlePointerDown = (e: React.PointerEvent) => {
    setDragStartY(e.clientY);
  };

  const handleHandlePointerUp = (e: React.PointerEvent) => {
    if (dragStartY !== null && dragStartY - e.clientY > 28) {
      onClose();
    }
    setDragStartY(null);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="control-center-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="absolute inset-0 z-50 flex flex-col bg-black/55 backdrop-blur-xl"
        >
          <motion.div
            initial={{ y: -36, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -32, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={handleHandlePointerDown}
            onPointerUp={handleHandlePointerUp}
            className="flex max-h-[92%] flex-col overflow-y-auto px-4 pt-9 pb-4 phone-scroll"
          >
            {/* Header row */}
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-[13px] font-semibold tracking-wide text-slate-300">
                Control Center &amp; Alerts
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Control Center"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-slate-200 hover:bg-white/20 cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Quick Toggles Grid */}
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={onToggleWifi}
                className={`flex flex-col items-start justify-between rounded-2xl border p-3 transition-colors cursor-pointer ${
                  wifiEnabled
                    ? "border-[#C8FF00]/50 bg-[#C8FF00]/16 text-[#C8FF00]"
                    : "border-white/10 bg-[#1A1D24]/85 text-slate-400"
                }`}
              >
                <Wifi className="h-4.5 w-4.5" />
                <div className="mt-2.5 text-left">
                  <p className="text-[11.5px] font-semibold text-[#F8FAFC]">
                    Wi-Fi
                  </p>
                  <p className="text-[10px] opacity-80">
                    {wifiEnabled ? "IronPulse_5G" : "Off"}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={onToggleBluetooth}
                className={`flex flex-col items-start justify-between rounded-2xl border p-3 transition-colors cursor-pointer ${
                  bluetoothEnabled
                    ? "border-sky-400/50 bg-sky-500/18 text-sky-300"
                    : "border-white/10 bg-[#1A1D24]/85 text-slate-400"
                }`}
              >
                <Bluetooth className="h-4.5 w-4.5" />
                <div className="mt-2.5 text-left">
                  <p className="text-[11.5px] font-semibold text-[#F8FAFC]">
                    Bluetooth
                  </p>
                  <p className="text-[10px] opacity-80">
                    {bluetoothEnabled ? "Biometric Band" : "Off"}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={onToggleGymMode}
                className={`flex flex-col items-start justify-between rounded-2xl border p-3 transition-colors cursor-pointer ${
                  gymMode
                    ? "border-[#FF6B00]/55 bg-[#FF6B00]/18 text-[#FF6B00]"
                    : "border-white/10 bg-[#1A1D24]/85 text-slate-400"
                }`}
              >
                {gymMode ? (
                  <Zap className="h-4.5 w-4.5" />
                ) : (
                  <Moon className="h-4.5 w-4.5" />
                )}
                <div className="mt-2.5 text-left">
                  <p className="text-[11.5px] font-semibold text-[#F8FAFC]">
                    Gym Mode
                  </p>
                  <p className="text-[10px] opacity-80">
                    {gymMode ? "Volt Dark" : "Standard"}
                  </p>
                </div>
              </button>
            </div>

            {/* Brightness & Volume Sliders */}
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-white/10 bg-[#1A1D24]/85 p-3">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Sun className="h-3.5 w-3.5 text-[#C8FF00]" />
                    Brightness
                  </span>
                  <span className="font-mono-num text-[10.5px] text-[#C8FF00]">
                    {brightness}%
                  </span>
                </div>
                <input
                  type="range"
                  min={55}
                  max={100}
                  value={brightness}
                  onChange={(e) => onBrightnessChange(Number(e.target.value))}
                  aria-label="Screen brightness"
                  className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#2A2F3D] accent-[#C8FF00]"
                />
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#1A1D24]/85 p-3">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Volume2 className="h-3.5 w-3.5 text-[#FF6B00]" />
                    Volume
                  </span>
                  <span className="font-mono-num text-[10.5px] text-[#FF6B00]">
                    {volume}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={volume}
                  onChange={(e) => onVolumeChange(Number(e.target.value))}
                  aria-label="Audio volume"
                  className="mt-2.5 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#2A2F3D] accent-[#FF6B00]"
                />
              </div>
            </div>

            {/* Notification Shade Section */}
            <div className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[12px] font-semibold text-slate-200">
                  Notification Center
                </span>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearAllNotifications}
                    className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-medium text-slate-200 hover:bg-white/20 cursor-pointer"
                  >
                    Clear All
                  </button>
                )}
              </div>

              {notifications.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-[#1A1D24]/75 p-4 text-center text-[12px] text-slate-400">
                  All caught up · Swipe up to close
                </div>
              ) : (
                <div className="space-y-2">
                  <AnimatePresence>
                    {notifications.map((notif) => (
                      <motion.div
                        key={notif.id}
                        layout
                        drag="x"
                        dragConstraints={{ left: -140, right: 140 }}
                        dragElastic={0.35}
                        onDragEnd={(_e, info) => {
                          if (Math.abs(info.offset.x) > 75) {
                            onDismissNotification(notif.id);
                          }
                        }}
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 120, scale: 0.94 }}
                        transition={{ duration: 0.2 }}
                        className="relative cursor-grab rounded-2xl border border-white/10 bg-[#1A1D24]/90 p-3 active:cursor-grabbing"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`h-2 w-2 rounded-full ${
                                  notif.accent === "lime"
                                    ? "bg-[#C8FF00]"
                                    : "bg-[#FF6B00]"
                                }`}
                              />
                              <span className="text-[10.5px] font-semibold text-slate-400">
                                {notif.app} · {notif.time}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[12.5px] font-semibold text-[#F8FAFC]">
                              {notif.title}
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-slate-300">
                              {notif.body}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onDismissNotification(notif.id)}
                            aria-label={`Dismiss ${notif.title}`}
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/8 text-slate-400 hover:bg-white/15 hover:text-white cursor-pointer"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Bottom Swipe-Up Handle */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Swipe up or tap to close Control Center"
              className="mt-4 flex w-full flex-col items-center gap-1 py-2 text-[10.5px] text-slate-400 cursor-pointer"
            >
              <span className="h-1 w-12 rounded-full bg-white/35" />
              <span>Swipe up or tap outside to close</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
