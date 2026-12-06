export type TabId = "home" | "booking" | "aria" | "owner";

export type PlanId = "starter" | "pro" | "elite";

export type BookingStatus = "Pending" | "Confirmed" | "Completed";

export interface MembershipPlan {
  id: PlanId;
  name: string;
  label: string;
  price: number;
  priceText: string;
  tagline: string;
  popular?: boolean;
  accent: "lime" | "orange" | "graphite";
  features: string[];
}

export interface BookingInput {
  customerName: string;
  phone: string;
  email: string;
  plan: string;
  date: string;
  notes: string;
}

export interface BookingRecord extends BookingInput {
  id: string;
  status: BookingStatus;
  createdAt: string;
  source: "app" | "aria" | "seed";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  bookedTrial?: BookingInput;
}

export interface StudioNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
}
