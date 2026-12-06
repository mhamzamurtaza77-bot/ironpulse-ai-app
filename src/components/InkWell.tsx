import React, { useState } from "react";

interface RippleItem {
  id: number;
  x: number;
  y: number;
  size: number;
}

interface InkWellProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  rippleColorClass?: string;
}

export function InkWellButton({
  children,
  className = "",
  onPointerDown,
  rippleColorClass = "text-current",
  ...rest
}: InkWellProps) {
  const [ripples, setRipples] = useState<RippleItem[]>([]);

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX ? e.clientX - rect.left : rect.width / 2;
    const y = e.clientY ? e.clientY - rect.top : rect.height / 2;
    const id = Date.now() + Math.random();

    setRipples((prev) => [...prev.slice(-3), { id, x, y, size }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 550);

    onPointerDown?.(e);
  };

  return (
    <button
      {...rest}
      onPointerDown={handlePointerDown}
      className={`relative overflow-hidden ${className}`}
    >
      {children}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className={`m3-ink-wave ${rippleColorClass}`}
          style={{
            left: r.x,
            top: r.y,
            width: r.size,
            height: r.size,
          }}
        />
      ))}
    </button>
  );
}
