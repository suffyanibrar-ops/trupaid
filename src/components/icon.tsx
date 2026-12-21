"use client";

import type { LucideProps } from "lucide-react";
import {
  Accessibility,
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Baby,
  BadgeCheck,
  Banknote,
  BarChart3,
  BookOpen,
  Bone,
  Brain,
  Briefcase,
  Building2,
  Calculator,
  CalendarCheck,
  ChartColumnIncreasing,
  ChartNoAxesCombined,
  ChartPie,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Contrast,
  CreditCard,
  Dumbbell,
  Eye,
  FileCheck2,
  Files,
  FileText,
  Footprints,
  GitBranch,
  Handshake,
  Headset,
  HeartHandshake,
  HeartPulse,
  Info,
  Landmark,
  LineChart,
  Link2,
  ListChecks,
  Loader2,
  Lock,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MessageCircleQuestion,
  Minus,
  Monitor,
  Moon,
  Newspaper,
  Phone,
  PhoneCall,
  Play,
  Plug,
  Plus,
  Quote,
  ReceiptText,
  RotateCcw,
  ScanSearch,
  SearchCheck,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Sun,
  Target,
  TrendingUp,
  Type,
  UserRound,
  Users,
  Wallet,
  Workflow,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

/**
 * Central icon registry.
 *
 * One stroke weight (1.8) and one sizing convention (16 / 18 / 20 px via the
 * `size` utility classes used by callers) across the whole site. `Icon` degrades
 * to a neutral glyph if a name is ever missing, so a typo never breaks a page.
 */
const registry = {
  Accessibility,
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Baby,
  BadgeCheck,
  Banknote,
  BarChart3,
  BookOpen,
  Bone,
  Brain,
  Briefcase,
  Building2,
  Calculator,
  CalendarCheck,
  ChartColumnIncreasing,
  ChartNoAxesCombined,
  ChartPie,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Contrast,
  CreditCard,
  Dumbbell,
  Eye,
  FileCheck2,
  Files,
  FileText,
  Footprints,
  GitBranch,
  Handshake,
  Headset,
  HeartHandshake,
  HeartPulse,
  Info,
  Landmark,
  LineChart,
  Link2,
  ListChecks,
  Loader2,
  Lock,
  LockKeyhole,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  MessageCircleQuestion,
  Minus,
  Monitor,
  Moon,
  Newspaper,
  Phone,
  PhoneCall,
  Play,
  Plug,
  Plus,
  Quote,
  ReceiptText,
  RotateCcw,
  ScanSearch,
  SearchCheck,
  Send,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Stethoscope,
  Sun,
  Target,
  TrendingUp,
  Type,
  UserRound,
  Users,
  Wallet,
  Workflow,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} as const;

export type IconName = keyof typeof registry;

/** Consistent stroke weight for every outline icon on the site. */
export const ICON_STROKE = 1.8;

export function Icon({
  name,
  strokeWidth = ICON_STROKE,
  ...props
}: { name: string } & Omit<LucideProps, "name">) {
  const Component = registry[name as IconName] ?? Sparkles;
  return <Component strokeWidth={strokeWidth} {...props} />;
}

/**
 * Service → icon mapping. The single source of truth so a service shows the same
 * glyph in the mega menu, cards, footer, service pages and related links.
 */
export const serviceIcons: Record<string, string> = {
  "medical-billing-rcm": "ReceiptText",
  "credentialing-enrollment": "BadgeCheck",
  "medical-coding": "FileCheck2",
  "charge-payment-posting": "Wallet",
  "ar-follow-up": "PhoneCall",
  "financial-reporting": "ChartNoAxesCombined",
  "patient-helpdesk": "Headset",
  "denial-management-appeals": "ShieldAlert",
  "ar-management": "ChartColumnIncreasing",
  "eligibility-verification": "ShieldCheck",
  "prior-authorization": "ClipboardCheck",
};

export function serviceIcon(slug: string, fallback = "ReceiptText") {
  return serviceIcons[slug] ?? fallback;
}

/**
 * Icon container treatment. Three sizes so sections can vary emphasis without
 * inventing new styling: `sm` for inline/meta rows, `md` for cards, `lg` for
 * section and step headers.
 */
export function IconBadge({
  name,
  size = "md",
  tone = "mint",
  className = "",
}: {
  name: string;
  size?: "sm" | "md" | "lg";
  tone?: "mint" | "evergreen" | "outline" | "soft";
  className?: string;
}) {
  const sizes = { sm: "size-7 rounded-lg", md: "size-9 rounded-xl", lg: "size-11 rounded-xl" } as const;
  const glyph = { sm: "size-3.5", md: "size-4", lg: "size-5" } as const;
  const tones = {
    mint: "bg-mint/60 text-pine",
    evergreen: "bg-evergreen text-on-dark",
    outline: "border border-line bg-paper text-evergreen",
    soft: "bg-sage text-pine",
  } as const;
  return (
    <span
      aria-hidden
      className={`inline-grid shrink-0 place-items-center ${sizes[size]} ${tones[tone]} ${className}`}
    >
      <Icon name={name} className={glyph[size]} />
    </span>
  );
}

export { ArrowRight, Check, ChevronDown, ChevronRight, Menu, Phone, X };
