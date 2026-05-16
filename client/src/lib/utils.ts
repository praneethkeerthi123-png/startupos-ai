import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function priorityColor(priority: string) {
  const colors: Record<string, string> = {
    Low: "border-emerald-500/20 bg-emerald-50 text-emerald-700",
    Medium: "border-sky-500/20 bg-sky-50 text-sky-700",
    High: "border-amber-500/20 bg-amber-50 text-amber-700",
    Urgent: "border-rose-500/20 bg-rose-50 text-rose-700"
  };

  return colors[priority] ?? colors.Medium;
}

export function statusColor(status: string) {
  const colors: Record<string, string> = {
    Todo: "border-slate-400/20 bg-slate-100 text-slate-700",
    "In Progress": "border-cyan-500/20 bg-cyan-50 text-cyan-700",
    Review: "border-violet-500/20 bg-violet-50 text-violet-700",
    Done: "border-emerald-500/20 bg-emerald-50 text-emerald-700"
  };

  return colors[status] ?? colors.Todo;
}

export function parseFlexibleDate(value?: string) {
  if (!value) {
    return undefined;
  }

  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? undefined : new Date(timestamp).toISOString();
}
