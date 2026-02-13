/**
 * FactionBadge - Badge para mostrar facción del usuario
 * 
 * Principio: Single Responsibility - Solo renderiza un badge
 * Reutilizable en perfiles, rankings, etc.
 */

import { Shield, Sword, MapPin } from "lucide-react";
import type { FactionType } from "@/types/faction";

interface FactionBadgeProps {
  factionType: FactionType;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  showName?: boolean;
}

const FACTION_CONFIG = {
  NORTE: {
    name: "Norte",
    color: "#3B82F6",
    bgColor: "bg-blue-500/20",
    textColor: "text-blue-400",
    icon: Shield,
  },
  CENTRO: {
    name: "Centro",
    color: "#10B981",
    bgColor: "bg-green-500/20",
    textColor: "text-green-400",
    icon: Sword,
  },
  SUR: {
    name: "Sur",
    color: "#EF4444",
    bgColor: "bg-red-500/20",
    textColor: "text-red-400",
    icon: MapPin,
  },
};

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
  const config = FACTION_CONFIG[factionType];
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
