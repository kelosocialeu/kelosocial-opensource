"use client";
import { Bot } from "lucide-react";
import { useMemo } from "react";

type ActorLike = { labels?: unknown; [key: string]: unknown; };
function hasLocalRobotLabel(labels: unknown) {
  if (!Array.isArray(labels)) return false;
  return labels.some((label) => {
    if (!label || typeof label !== "object") return false;
    const value = String((label as Record<string, unknown>).val || "").toLowerCase();
    return ["bot", "automated", "automated-account", "robot"].includes(value);
  });
}
export default function RobotAccountBadge({ actor, size = 20 }: { actor: ActorLike; size?: number }) {
  const robot = useMemo(() => hasLocalRobotLabel(actor?.labels), [actor?.labels]);
  if (!robot) return null;
  return <span title="Compte robot / automatisé" aria-label="Compte robot ou automatisé" className="inline-flex flex-shrink-0 items-center justify-center rounded-full border border-violet-200 bg-violet-50 text-violet-700" style={{ width: size + 6, height: size + 6 }}><Bot style={{ width: size, height: size }} strokeWidth={2.2} /></span>;
}
