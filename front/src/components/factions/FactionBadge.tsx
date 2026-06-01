/**
 * FactionBadge - Badge para mostrar facción del usuario
 * 
 * Principio: Single Responsibility - Solo renderiza un badge
 * Reutilizable en perfiles, rankings, etc.
 */

import type { FactionType } from "@/types/faction";
import { getFactionConfig } from "@/lib/utils/faction-utils";

interface FactionBadgeProps {
  factionType: FactionType;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  showName?: boolean;
}

const SIZE_CLASSES = {
  sm: {
    container: "px-2 py-1 text-xs",
    icon: "w-3 h-3",
  },
  md: {
    container: "px-3 py-1.5 text-sm",
    icon: "w-4 h-4",
  },
  lg: {
    container: "px-4 py-2 text-base",
    icon: "w-5 h-5",
  },
};

export function FactionBadge({
  factionType,
  size = "md",
  showIcon = true,
  showName = true,
}: FactionBadgeProps) {
  const config = getFactionConfig(factionType);
  const Icon = config.icon;
  const sizeClasses = SIZE_CLASSES[size];

  return (
    <span
      className={`
        inline-flex items-center gap-2 rounded-full font-medium border
        ${config.bgColor} ${config.textColor} ${sizeClasses.container}
      `}
      style={{ borderColor: `${config.color}40` }}
    >
      {showIcon && <Icon className={sizeClasses.icon} />}
      {showName && <span>{config.name}</span>}
    </span>
  );
}
