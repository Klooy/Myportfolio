import { useCallback, useSyncExternalStore } from 'react';

/**
 * true mientras la consulta de medios se cumple (por ejemplo
 * '(min-width: 1024px)'). Se usa para que las animaciones horizontales
 * solo existan en pantallas anchas: en móvil, un elemento que entra
 * desde un lado se sale de la pantalla y deja desplazar la página.
 */
export function useMediaQuery(query) {
    const subscribe = useCallback(
        (onChange) => {
            const list = window.matchMedia(query);
            list.addEventListener('change', onChange);
            return () => list.removeEventListener('change', onChange);
        },
        [query]
    );
    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(query).matches,
        () => false
    );
}
