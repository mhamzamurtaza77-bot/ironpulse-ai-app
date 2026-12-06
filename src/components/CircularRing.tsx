import { useEffect, useState } from "react";

interface CircularRingProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  color: string;
  trackColor?: string;
  primaryText: string;
  secondaryText: string;
  label: string;
}

export function CircularRing({
  value,
  max,
  size = 86,
  strokeWidth = 7,
  color,
  trackColor = "rgba(40, 44, 54, 0.9)",
  primaryText,
  secondaryText,
  label,
}: CircularRingProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0);
  const targetRatio = Math.min(1, Math.max(0, value / max));

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - animatedProgress);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setAnimatedProgress(targetRatio);
      return;
    }

    const raf = requestAnimationFrame(() => {
      const timer = setTimeout(() => {
        setAnimatedProgress(targetRatio);
      }, 120);
      return () => clearTimeout(timer);
    });
    return () => cancelAnimationFrame(raf);
  }, [targetRatio]);

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="-rotate-90"
          aria-label={`${label}: ${primaryText} ${secondaryText}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{
              transition: "stroke-dashoffset 1100ms cubic-bezier(0.16, 1, 0.3, 1)",
              filter: `drop-shadow(0 0 6px ${color}55)`,
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center leading-none">
          <span className="font-mono-num text-[14px] font-semibold text-[#F8FAFC] tracking-tight">
            {primaryText}
          </span>
          <span className="mt-0.5 font-mono-num text-[9.5px] text-slate-400">
            {secondaryText}
          </span>
        </div>
      </div>
      <span className="mt-2 text-[11px] font-medium text-slate-300 tracking-wide">
        {label}
      </span>
    </div>
  );
}
