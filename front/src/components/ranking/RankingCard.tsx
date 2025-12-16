/**
 * RankingCard - Card mejorada para listados de rankings/eventos
 * 
 * Mejoras visuales:
 * - Diseño consistente con EventCard
 * - Hover effects más atractivos
 * - Iconos y badges mejorados
 * - Información adicional visual
 * - Gradientes y efectos de profundidad
 * 
 * Principio DRY: Elimina duplicación de cards en diferentes páginas
 * Principio Single Responsibility: Solo renderiza una tarjeta de ranking/evento
 */

import { LucideIcon, Calendar, ChevronRight } from "lucide-react";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";

interface RankingCardProps {
  title: string;
  subtitle?: string;
  href: string;
  icon: LucideIcon;
  iconLabel?: string;
  date?: string; // Fecha opcional para eventos
}

export function RankingCard({ 
  title, 
  subtitle, 
  href, 
  icon: Icon,
  iconLabel = "Ver ranking",
  date
}: RankingCardProps) {
  return (
    <a
      href={href}
      className={cn(
        "group block relative overflow-hidden",
        THEME_CLASSES.CARD_BASE,
        "p-6 hover:border-blue-400/40 transition-all duration-300",
        "hover:transform hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-500/10"
      )}
    >
      {/* Gradiente de fondo decorativo */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      {/* Contenido */}
      <div className="relative z-10">
        {/* Header con icono decorativo */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className={cn(
              "font-bold text-xl mb-2 line-clamp-2",
              THEME_CLASSES.TEXT_PRIMARY,
              "group-hover:text-blue-300 transition-colors"
            )}>
              {title}
            </h3>
          </div>
          
          {/* Icono principal con efecto */}
          <div className={cn(
            "p-3 rounded-lg border transition-all duration-300",
            "bg-blue-500/10 border-blue-500/30",
            "group-hover:bg-blue-500/20 group-hover:scale-110 group-hover:rotate-6"
          )}>
            <Icon className={cn("w-6 h-6", THEME_CLASSES.TEXT_ACCENT)} />
          </div>
        </div>

        {/* Descripción/subtítulo */}
        {subtitle && (
          <p className={cn(
            "text-sm mb-4 line-clamp-2 min-h-[40px]",
            THEME_CLASSES.TEXT_TERTIARY
          )}>
            {subtitle}
          </p>
        )}

        {/* Fecha si está disponible */}
        {date && (
          <div className="flex items-center gap-2 text-gray-400 text-sm mb-4">
            <Calendar className="w-4 h-4 text-blue-400" />
            <span>{date}</span>
          </div>
        )}

        {/* Divisor decorativo */}
        <div className="h-px bg-gradient-to-r from-transparent via-blue-500/30 to-transparent mb-4" />

        {/* Footer con CTA */}
        <div className="flex items-center justify-between">
          <span className={cn(
            "font-semibold text-sm",
            THEME_CLASSES.TEXT_ACCENT,
            "group-hover:text-blue-300 transition-colors"
          )}>
            {iconLabel}
          </span>
          
          {/* Flecha animada */}
          <div className="flex items-center gap-1">
            <ChevronRight className={cn(
              "w-5 h-5 transition-transform duration-300",
              THEME_CLASSES.TEXT_ACCENT,
              "group-hover:translate-x-1"
            )} />
          </div>
        </div>

        {/* Badge decorativo en hover */}
        <div className={cn(
          "absolute -top-2 -right-2 w-16 h-16 rounded-full",
          "bg-gradient-to-br from-blue-500/20 to-blue-700/20",
          "opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"
        )} />
      </div>
    </a>
  );
}
