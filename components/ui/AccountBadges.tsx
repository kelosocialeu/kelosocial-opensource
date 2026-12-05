"use client";

import RobotAccountBadge from "@/components/ui/RobotAccountBadge";

interface AccountBadgesProps {
  actor: { did?: string; handle?: string; displayName?: string; verification?: unknown; labels?: unknown; [key: string]: unknown; };
  certificationSize?: number;
  identitySize?: "sm" | "md" | "lg";
  showIdentityLabel?: boolean;
  gap?: "xs" | "sm" | "md";
  className?: string;
}

const GAP_CLASSES = { xs: "gap-1", sm: "gap-1.5", md: "gap-2" };

export default function AccountBadges({ actor, certificationSize = 22, gap = "xs", className = "" }: AccountBadgesProps) {
  if (!actor) return null;
  return (
    <span className={`inline-flex min-w-fit flex-shrink-0 items-center overflow-visible ${GAP_CLASSES[gap]} ${className}`} aria-label="Badges du compte">
      <RobotAccountBadge actor={actor} size={Math.max(16, Math.round(Math.max(certificationSize, 22) * 0.78))} />
    </span>
  );
}
