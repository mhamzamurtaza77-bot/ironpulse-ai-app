import type { MembershipPlan, StudioNotification } from "../types";

export const HERO_GYM_PHOTO_URL =
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80";

export const HERO_GYM_PHOTO_FALLBACK =
  "/src/assets/images/hero_fitness_studio_1796565470627.jpg";

export const ARIA_AVATAR_IMAGE =
  "https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=200&q=80";

export const ARIA_AVATAR_FALLBACK_IMAGE =
  "/src/assets/images/aria_coach_avatar_1796565471544.jpg";

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: "starter",
    name: "Starter Plan",
    label: "Starter Plan ($39/mo)",
    price: 39,
    priceText: "$39",
    tagline: "Essential 24/7 biometric floor & nutrition tracking",
    accent: "graphite",
    features: [
      "24/7 Biometric Gym Access",
      "AI Macro Tracker & Daily Targets",
      "Smart Locker & Recovery Lounge",
    ],
  },
  {
    id: "pro",
    name: "Pro Athlete",
    label: "Pro Athlete ($69/mo)",
    price: 69,
    priceText: "$69",
    tagline: "Complete AI coaching paired with weekly 3D scans",
    popular: true,
    accent: "lime",
    features: [
      "24/7 Priority Club Access",
      "Aria AI Personal Coach (24/7 Voice)",
      "Weekly 3D Biometric Body Scan",
    ],
  },
  {
    id: "elite",
    name: "Elite VIP",
    label: "Elite VIP ($119/mo)",
    price: 119,
    priceText: "$119",
    tagline: "Dedicated human coaching, meal prep & thermal spa",
    accent: "orange",
    features: [
      "Dedicated 1-on-1 Performance Trainer",
      "Custom Chef-Calibrated Meal Plans",
      "Unlimited Recovery Spa & Cryotherapy",
    ],
  },
];

export const INITIAL_NOTIFICATIONS: StudioNotification[] = [
  {
    id: "notif-1",
    title: "3D Body Scan Window Open",
    detail: "Biometric scanner bay 2 is calibrated and open for walk-in checks.",
    time: "12m ago",
    unread: true,
  },
  {
    id: "notif-2",
    title: "Recovery Spa Thermal Suite",
    detail: "Infrared sauna and cold plunge operating at peak readiness 24/7.",
    time: "2h ago",
    unread: true,
  },
  {
    id: "notif-3",
    title: "Free 3-Day Guest Pass Active",
    detail: "Invite a training partner or book a coached trial right from the app.",
    time: "Today",
    unread: false,
  },
];

export const ARIA_QUICK_PROMPTS = [
  "Membership Plans",
  "Gym Timings",
  "Fat Loss Plan",
  "Book Free Trial",
];
