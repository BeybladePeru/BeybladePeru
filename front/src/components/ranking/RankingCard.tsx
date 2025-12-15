/**
 * RankingCard - Card reutilizable para listados de rankings/eventos
 * Principio DRY: Elimina duplicación de cards en diferentes páginas
 * Principio Single Responsibility: Solo renderiza una tarjeta de ranking/evento
 */

import { LucideIcon } from "lucide-react";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";

interface RankingCardProps {
  title: string;
  subtitle?: string;
  href: string;
  icon: LucideIcon;
  iconLabel?: string;
}

export function RankingCard({ 
  title, 
  subtitle, 
  href, 
  icon: Icon,
  iconLabel = "Ver ranking"
}: RankingCardProps) {
  return (
    <a
      href={href}
      className={cn(
        THEME_CLASSES.RANKING_CARD,
        THEME_CLASSES.RANKING_CARD_HOVER
      )}
    >
      <h3 className={cn("font-bold text-xl mb-3", THEME_CLASSES.TEXT_PRIMARY)}>
        {title}
      </h3>
      {subtitle && (
        <p className={cn("text-sm mb-4", THEME_CLASSES.TEXT_TERTIARY)}>
          {subtitle}
        </p>
      )}
      <div className="flex items-center justify-between mt-6">
        <span className={cn("font-medium text-sm", THEME_CLASSES.TEXT_ACCENT)}>
          {iconLabel}
        </span>
        <Icon className={cn("w-5 h-5", THEME_CLASSES.TEXT_ACCENT)} />
      </div>
    </a>
  );
}
