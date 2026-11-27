import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Indica si el componente ya se hidrato en el cliente.
 *
 * Reemplaza el patron `useEffect(() => setMounted(true), [])`: el servidor (y la
 * primera pasada de hidratacion) obtiene `false`, y el cliente `true`, sin un
 * render extra provocado por un setState dentro de un efecto.
 */
export function useHasMounted(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
