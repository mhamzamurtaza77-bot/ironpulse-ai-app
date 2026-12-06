import { useState } from "react";
import { Download, Share, WifiOff, X } from "lucide-react";
import { useOnlineStatus, usePWAInstall } from "../hooks/usePWAInstall";
import { InkWellButton } from "./InkWell";
import { IronPulseLogo } from "./IronPulseLogo";

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <InkWellButton
        type="button"
        onClick={() => void install()}
        aria-label="Install IronPulse App"
        className="inline-flex h-8 items-center gap-1.5 rounded-full bg-[#C8FF00] px-3 text-[11.5px] font-bold text-[#0F1115] shadow-[0_0_16px_rgba(200,255,0,0.28)] transition-transform active:scale-95 cursor-pointer"
      >
        <Download className="h-3.5 w-3.5" strokeWidth={2.4} />
        <span>Install</span>
      </InkWellButton>
    );
  }

  if (isIOS) {
    return (
      <>
        <InkWellButton
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install IronPulse on iPhone or iPad"
          className="inline-flex h-8 items-center gap-1.5 rounded-full border border-[#C8FF00]/55 bg-[#C8FF00]/14 px-2.5 text-[11px] font-semibold text-[#C8FF00] cursor-pointer"
        >
          <Download className="h-3 w-3" strokeWidth={2.4} />
          <span>Install</span>
        </InkWellButton>

        {showIOSGuide && (
          <div
            onClick={() => setShowIOSGuide(false)}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 backdrop-blur-xs min-[520px]:items-center"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[360px] rounded-[24px] border border-[#2A2F3D] bg-[#1A1D24] p-5 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <IronPulseLogo size={40} />
                  <div>
                    <h3 className="font-display text-[16px] font-bold text-[#F8FAFC]">
                      Install IronPulse
                    </h3>
                    <p className="text-[11.5px] text-slate-400">
                      Add to your iPhone Home Screen
                    </p>
                  </div>
                </div>
                <InkWellButton
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install guide"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/8 text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </InkWellButton>
              </div>

              <div className="mt-4 space-y-2.5 text-[13px] text-slate-200">
                <div className="flex items-center gap-2.5 rounded-xl border border-[#272B36] bg-[#121316] px-3.5 py-2.5">
                  <Share className="h-4 w-4 shrink-0 text-[#C8FF00]" />
                  <span>
                    1. Tap the <strong>Share</strong> icon in Safari&apos;s bar.
                  </span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-[#272B36] bg-[#121316] px-3.5 py-2.5">
                  <Download className="h-4 w-4 shrink-0 text-[#C8FF00]" />
                  <span>
                    2. Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </div>
              </div>

              <InkWellButton
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 flex min-h-[44px] w-full items-center justify-center rounded-[14px] bg-[#C8FF00] text-[13px] font-bold text-[#0F1115] cursor-pointer"
              >
                Got It
              </InkWellButton>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mx-3 mt-2 flex items-center justify-center gap-2 rounded-xl border border-[#FF6B00]/45 bg-[#FF6B00]/16 px-3 py-1.5 text-[11.5px] font-semibold text-amber-200"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#FF6B00]" />
      <span>Offline Mode — Cached studio view active</span>
    </div>
  );
}
