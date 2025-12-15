/**
 * Componente LoadingState - Estado de carga reutilizable para páginas de ranking
 */

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = "Cargando..." }: LoadingStateProps) {
  return (
    <div className="text-center py-20">
      <div className="inline-block w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="mt-4 text-gray-300 text-lg">{message}</p>
    </div>
  );
}
