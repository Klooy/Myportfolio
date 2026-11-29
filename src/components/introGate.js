// Decide si la intro debe mostrarse. Va en su propio módulo para que
// Intro.jsx solo exporte el componente (requisito de React Fast Refresh).

const STORAGE_KEY = 'klooy:intro-vista';

export function shouldPlayIntro() {
    if (typeof window === 'undefined') return false;
    try {
        if (sessionStorage.getItem(STORAGE_KEY)) return false;
    } catch {
        // Sin sessionStorage: se reproduce igual.
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    // Si llegan con un enlace a una sección (#contact…), no se les hace esperar.
    if (window.location.hash && window.location.hash !== '#top') return false;
    return true;
}

export function markIntroSeen() {
    try {
        sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
        // Ignorado: solo evita repetir la intro en la misma sesión.
    }
}
