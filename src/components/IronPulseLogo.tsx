export function IronPulseLogo({ size = 38 }: { size?: number }) {
  return (
    <div
      className="relative flex shrink-0 items-center justify-center rounded-[12px] border border-[#2D3342] bg-[#101217] shadow-[0_0_18px_rgba(200,255,0,0.22),inset_0_1px_0_rgba(255,255,255,0.08)]"
      style={{ width: size, height: size }}
    >
      {/* Subtle Volt Lime outer ambient aura */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[12px] bg-[#C8FF00]/10 blur-[3px]"
      />
      <svg
        width={size - 6}
        height={size - 6}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="relative z-10"
      >
        <defs>
          <linearGradient
            id="ipMetalGrad"
            x1="6"
            y1="6"
            x2="30"
            y2="30"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="48%" stopColor="#B8C2D1" />
            <stop offset="100%" stopColor="#64748B" />
          </linearGradient>
          <linearGradient
            id="ipLimePulseGrad"
            x1="4"
            y1="4"
            x2="32"
            y2="32"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#D9FF33" />
            <stop offset="100%" stopColor="#9EE000" />
          </linearGradient>
        </defs>

        {/* Back arc of Electric Volt Lime energy pulse ring (passes behind dumbbell) */}
        <path
          d="M9.5 26.5C5.2 22.2 5.2 13.8 9.5 9.5C13.8 5.2 22.2 5.2 26.5 9.5"
          stroke="url(#ipLimePulseGrad)"
          strokeWidth="2.3"
          strokeLinecap="round"
        />

        {/* Interlocking geometric metallic dumbbell tilted at -45deg */}
        <g transform="rotate(-45 18 18)">
          {/* Center knurled metallic shaft */}
          <rect
            x="10.5"
            y="16.4"
            width="15"
            height="3.2"
            rx="1.2"
            fill="url(#ipMetalGrad)"
          />
          {/* Left inner & outer plates */}
          <rect
            x="8"
            y="12.2"
            width="3.2"
            height="11.6"
            rx="1.1"
            fill="url(#ipMetalGrad)"
          />
          <rect
            x="4.5"
            y="13.8"
            width="2.6"
            height="8.4"
            rx="0.9"
            fill="#94A3B8"
          />
          {/* Right inner & outer plates */}
          <rect
            x="24.8"
            y="12.2"
            width="3.2"
            height="11.6"
            rx="1.1"
            fill="url(#ipMetalGrad)"
          />
          <rect
            x="28.9"
            y="13.8"
            width="2.6"
            height="8.4"
            rx="0.9"
            fill="#94A3B8"
          />
        </g>

        {/* Front interlocking Electric Volt Lime pulse arc with ECG energy peak */}
        <path
          d="M27.8 11.8C30.8 16.2 30.2 22.6 26.2 26.4C22.4 30.0 16.5 30.6 12.0 28.0"
          stroke="url(#ipLimePulseGrad)"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        {/* Crisp Volt Lime biometric spark node */}
        <circle cx="28.4" cy="11.2" r="1.8" fill="#C8FF00" />
      </svg>
    </div>
  );
}
