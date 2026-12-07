"use client";

import React from "react";
import {
  Archive,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building2,
  CalendarClock,
  CalendarHeart,
  CheckSquare,
  ChevronRight,
  ClipboardList,
  Compass,
  Database,
  File,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  House,
  Landmark,
  LayoutDashboard,
  Lightbulb,
  List,
  Lock,
  LogOut,
  Megaphone,
  MessagesSquare,
  Minus,
  MoreHorizontal,
  PanelLeft,
  Pin,
  Plus,
  Quote,
  Settings,
  ShieldAlert,
  SlidersHorizontal,
  SquarePen,
  Star,
  Trash2,
  Trophy,
  UsersRound,
  Wallet,
  Zap,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  house: House,
  "square-pen": SquarePen,
  "trash-2": Trash2,
  "building-2": Building2,
  landmark: Landmark,
  "file-text": FileText,
  "layout-dashboard": LayoutDashboard,
  "graduation-cap": GraduationCap,
  megaphone: Megaphone,
  wallet: Wallet,
  globe: Globe,
  "users-round": UsersRound,
  "calendar-heart": CalendarHeart,
  trophy: Trophy,
  "messages-square": MessagesSquare,
  "book-open": BookOpen,
  "folder-kanban": FolderKanban,
  "clipboard-list": ClipboardList,
  pin: Pin,
  "bar-chart-3": BarChart3,
  "calendar-clock": CalendarClock,
  database: Database,
  archive: Archive,
  zap: Zap,
  compass: Compass,
  lock: Lock,
  "shield-alert": ShieldAlert,
  settings: Settings,
  lightbulb: Lightbulb,
  file: File,
  "check-square": CheckSquare,
  list: List,
  quote: Quote,
  minus: Minus,
  "chevron-right": ChevronRight,
  "sliders-horizontal": SlidersHorizontal,
  "log-out": LogOut,
  "arrow-up-right": ArrowUpRight,
  "panel-left": PanelLeft,
  plus: Plus,
  "more-horizontal": MoreHorizontal,
  star: Star,
};

export const PAGE_ICON_OPTIONS: Array<{ name: string; label: string }> = [
  { name: "file", label: "File" },
  { name: "file-text", label: "Document" },
  { name: "building-2", label: "Headquarters" },
  { name: "landmark", label: "Presidency" },
  { name: "layout-dashboard", label: "Dashboard" },
  { name: "graduation-cap", label: "Education" },
  { name: "megaphone", label: "Public Relations" },
  { name: "wallet", label: "Finance" },
  { name: "globe", label: "International" },
  { name: "users-round", label: "Women Affairs" },
  { name: "calendar-heart", label: "Social" },
  { name: "trophy", label: "Sports" },
  { name: "messages-square", label: "Enquiries" },
  { name: "book-open", label: "Onboarding" },
  { name: "clipboard-list", label: "Minutes" },
  { name: "folder-kanban", label: "Templates" },
  { name: "database", label: "Database" },
  { name: "archive", label: "Archive" },
  { name: "calendar-clock", label: "Schedule" },
  { name: "compass", label: "Architecture" },
  { name: "lock", label: "Restricted" },
  { name: "shield-alert", label: "Confidential" },
  { name: "pin", label: "Project Brief" },
  { name: "bar-chart-3", label: "Report" },
];

export interface PageIconProps {
  name?: string | null;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function PageIcon({
  name,
  size = 18,
  strokeWidth = 1.75,
  className = "",
}: PageIconProps) {
  const normalized = (name ?? "file").trim().toLowerCase();
  const IconComponent = ICON_MAP[normalized] ?? File;

  return (
    <IconComponent
      size={size}
      strokeWidth={strokeWidth}
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    />
  );
}
