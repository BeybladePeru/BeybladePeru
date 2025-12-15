/**
 * Utilidades para rankings - DRY Principle
 * Funciones compartidas para el sistema de rankings
 */

/**
 * Obtiene la clase CSS para el color de posición según el lugar
 */
export function getPositionColor(position: number): string {
  if (position === 1) return "bg-gradient-to-br from-yellow-400 to-yellow-600 text-yellow-900";
  if (position === 2) return "bg-gradient-to-br from-gray-300 to-gray-500 text-gray-900";
  if (position === 3) return "bg-gradient-to-br from-orange-400 to-orange-600 text-orange-900";
  return "bg-slate-700/50 text-blue-300 border border-blue-500/30";
}

/**
 * Determina si una posición debe mostrar un icono especial (top 3)
 */
export function shouldShowPositionIcon(position: number): boolean {
  return position >= 1 && position <= 3;
}
