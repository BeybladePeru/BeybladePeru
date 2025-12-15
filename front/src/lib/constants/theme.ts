/**
 * Constantes de clases CSS del tema
 * Principio DRY: Centraliza estilos repetidos
 * Facilita el mantenimiento y consistencia visual
 */

export const THEME_CLASSES = {
  // Backgrounds
  BG_GRADIENT: "bg-gradient-to-b from-black via-blue-950 to-black",
  BG_CARD: "bg-slate-900/50 backdrop-blur-sm border border-blue-600/20",
  BG_CARD_HOVER: "hover:border-blue-400/40 transition-all hover:transform hover:scale-105",
  BG_INPUT: "bg-slate-900/50 border border-blue-600/20",
  BG_BUTTON_PRIMARY: "bg-blue-500/20 border border-blue-400/50 text-blue-300 backdrop-blur-sm",
  BG_BLACK_ALPHA: "bg-black/40",
  
  // Text colors
  TEXT_PRIMARY: "text-white",
  TEXT_SECONDARY: "text-gray-300",
  TEXT_TERTIARY: "text-gray-400",
  TEXT_ACCENT: "text-blue-400",
  TEXT_ACCENT_HOVER: "hover:text-blue-300",
  
  // Borders
  BORDER_BLUE: "border-blue-600/20",
  BORDER_BLUE_LIGHT: "border-blue-500/30",
  BORDER_BLUE_FOCUS: "focus:border-blue-500/50",
  
  // Buttons
  BUTTON_TAB_ACTIVE: "bg-blue-500/20 border border-blue-400/50 text-blue-300 backdrop-blur-sm",
  BUTTON_TAB_INACTIVE: "text-gray-400 hover:text-gray-200 hover:bg-slate-900/50 border border-transparent",
  
  // Cards
  RANKING_CARD: "block bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded-sm p-6",
  RANKING_CARD_HOVER: "hover:border-blue-400/40 transition-all hover:transform hover:scale-105",
  
  // Common patterns
  ROUNDED: "rounded-sm",
  TRANSITION: "transition-colors",
  FOCUS_OUTLINE: "focus:outline-none",
  
  // Combined common patterns
  INPUT_BASE: "w-full bg-slate-900/50 border border-blue-600/20 rounded-sm px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500/50 transition-colors",
  CARD_BASE: "bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded-sm",
  LINK_ACCENT: "text-blue-400 hover:text-blue-300 transition-colors",
} as const;

/**
 * Helper para combinar clases CSS
 */
export function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(" ");
}
