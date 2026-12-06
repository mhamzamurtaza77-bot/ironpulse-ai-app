import React, { useEffect, useRef, useState } from "react";

interface ScrollReveal3DProps {
  children: React.ReactNode;
  scrollRootRef?: React.RefObject<HTMLDivElement | null>;
  delayMs?: number;
  className?: string;
}

export function ScrollReveal3D({
  children,
  scrollRootRef,
  delayMs = 0,
  className = "",
}: ScrollReveal3DProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        root: scrollRootRef?.current ?? null,
        threshold: 0.08,
        rootMargin: "0px 0px -20px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [scrollRootRef]);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transform: visible
          ? "perspective(950px) rotateX(0deg) translateY(0px) scale(1)"
          : "perspective(950px) rotateX(11deg) translateY(22px) scale(0.96)",
        opacity: visible ? 1 : 0,
        transition: `transform 620ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms, opacity 520ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`,
        willChange: "transform, opacity",
      }}
    >
      {children}
    </div>
  );
}
