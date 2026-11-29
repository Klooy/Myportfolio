import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronRight, Menu, Moon, Sun, X } from 'lucide-react';
import Magnetic from './motion/Magnetic';
import { EASE_OUT } from './motion/constants';

const LINKS = [
  { id: 'top', label: 'Inicio', mobile: 'Inicio' },
  { id: 'about', label: 'Sobre mí', mobile: 'Sobre mí' },
  { id: 'services', label: 'Servicios', mobile: 'Servicios' },
  { id: 'work', label: 'Proyectos', mobile: 'Mis proyectos' },
  // En escritorio no cabe un enlace más: allí "Trayectoria" cuenta como "Proyectos".
  { id: 'trayectoria', label: 'Trayectoria', mobile: 'Trayectoria', desktop: false },
  { id: 'certifications', label: 'Certificaciones', mobile: 'Certificaciones' },
  { id: 'contact', label: 'Contacto', mobile: 'Contáctame' },
];
const DESKTOP_LINKS = LINKS.filter((link) => link.desktop !== false);

// Sección activa: la última cuyo borde superior ya pasó el 40 % de la pantalla.
function currentSection() {
  const line = window.innerHeight * 0.4;
  let active = 'top';
  for (const { id } of LINKS) {
    const el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) active = id;
  }
  // Al llegar al final de la página, la última sección queda activa.
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    active = LINKS[LINKS.length - 1].id;
  }
  return active;
}

function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
}

export default function Navbar() {
  const [isDark, setIsDark] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [active, setActive] = useState('top');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const firstLinkRef = useRef(null);
  const desktopActive = active === 'trayectoria' ? 'work' : active;

  const toggleTheme = () => {
    const dark = !isDark;
    setIsDark(dark);
    applyTheme(dark);
    localStorage.theme = dark ? 'dark' : 'light';
  };

  // Tema: preferencia guardada o, si no hay, la del sistema (y sus cambios).
  useEffect(() => {
    const saved = localStorage.theme;
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
    const dark = saved === 'dark' || (saved !== 'light' && systemDark.matches);
    setIsDark(dark);
    applyTheme(dark);
    const onSystemChange = (event) => {
      if (localStorage.theme) return;
      setIsDark(event.matches);
      applyTheme(event.matches);
    };
    systemDark.addEventListener('change', onSystemChange);
    return () => systemDark.removeEventListener('change', onSystemChange);
  }, []);

  // Sección visible y fondo de la barra al hacer scroll.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setActive(currentSection());
      setIsScrolled(window.scrollY > 50);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    // Las secciones se cargan de forma diferida: se recalcula cuando aparecen.
    const late = setTimeout(update, 1500);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(late);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Menú móvil abierto: la página no se desplaza, Escape lo cierra y el foco
  // entra al menú y vuelve al botón al cerrarlo.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstLinkRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    const desktop = window.matchMedia('(min-width: 768px)');
    const onResize = () => desktop.matches && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    desktop.addEventListener('change', onResize);
    const button = menuButtonRef.current;
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onResize);
      button?.focus();
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <nav
        className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between px-4 py-3 font-montserrat transition-[background-color,box-shadow] duration-300 sm:px-5 sm:py-4 lg:px-8 xl:px-[8%] ${isScrolled
          ? 'border-b border-black/5 bg-white/80 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-[#11001F]/75'
          : 'bg-transparent'
          }`}
      >
        {/* Logo */}
        <a href="#top" className="flex-shrink-0" aria-label="Klooy.Dev, ir al inicio">
          <img src="./assets/logo_dark.png" alt="" className="w-20 cursor-pointer sm:w-24 lg:w-28 dark:hidden" />
          <img src="./assets/logo.png" alt="" className="hidden w-20 cursor-pointer sm:w-24 lg:w-28 dark:block" />
        </a>

        {/* Menú principal (escritorio): siempre oscuro, con texto blanco */}
        <ul
          className={`hidden items-center gap-4 rounded-full px-6 py-2 text-sm text-white transition-colors duration-300 md:flex lg:gap-8 lg:px-12 lg:py-3 lg:text-base ${isScrolled
            ? 'bg-[#1f2937]/90 backdrop-blur-lg dark:border dark:border-white/10 dark:bg-white/5'
            : 'bg-black/70 shadow-sm dark:border dark:border-white/30 dark:bg-transparent'
            }`}
        >
          {DESKTOP_LINKS.map(({ id, label }) => (
            <li key={id} className="relative">
              {desktopActive === id && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute -inset-x-3 -inset-y-1.5 -z-0 rounded-full bg-white/15"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <a
                href={`#${id}`}
                aria-current={desktopActive === id ? 'true' : undefined}
                className={`relative transition ${desktopActive === id ? 'text-white' : 'text-white/75 hover:text-white'}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        {/* Botones */}
        <div className="flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="grid h-11 w-11 place-items-center rounded-full text-[#1f2937] transition hover:bg-black/5 dark:text-white dark:hover:bg-white/10"
          >
            {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          <Magnetic strength={0.3} className="hidden lg:inline-flex">
            <a
              href="#contact"
              className="flex items-center gap-2 rounded-full border border-[#1f2937]/30 px-6 py-2 text-sm text-[#1f2937] transition hover:bg-black/5 dark:border-white/30 dark:text-white dark:hover:bg-white/10 lg:px-8"
            >
              Contactar
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </Magnetic>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Abrir menú"
            aria-expanded={menuOpen}
            aria-controls="menu-movil"
            className="grid h-11 w-11 place-items-center rounded-full text-[#1f2937] transition hover:bg-black/5 dark:text-white dark:hover:bg-white/10 md:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>
      </nav>

      {/* Menú móvil: fuera de la barra (su desenfoque no debe contenerlo) y
          solo en el DOM mientras está abierto, así nunca queda fuera de la
          pantalla ensanchando la página. */}
      <AnimatePresence>
        {menuOpen && (
          <>
            <motion.div
              key="capa"
              aria-hidden="true"
              className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={closeMenu}
            />
            <motion.div
              key="panel"
              id="menu-movil"
              role="dialog"
              aria-modal="true"
              aria-label="Menú de navegación"
              data-lenis-prevent
              className="fixed inset-y-0 right-0 z-[61] flex w-[min(20rem,86vw)] flex-col overflow-y-auto bg-white px-5 pb-8 pt-4 font-montserrat text-[#1f2937] shadow-2xl dark:bg-[#1a0b2e] dark:text-white md:hidden"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.35, ease: EASE_OUT }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-[0.28em] text-[#2563eb] dark:text-[#60a5fa]">Menú</span>
                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label="Cerrar menú"
                  className="grid h-11 w-11 place-items-center rounded-full transition hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <ul className="mt-6 flex flex-col gap-1">
                {LINKS.map(({ id, mobile }, i) => {
                  const current = active === id;
                  return (
                    <motion.li
                      key={id}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.08 + i * 0.04, duration: 0.3, ease: EASE_OUT }}
                    >
                      <a
                        ref={i === 0 ? firstLinkRef : undefined}
                        href={`#${id}`}
                        onClick={closeMenu}
                        aria-current={current ? 'true' : undefined}
                        className={`flex items-center justify-between rounded-xl px-4 py-3 text-lg transition ${current
                          ? 'bg-[#2563eb]/10 font-semibold text-[#1d4ed8] dark:bg-[#60a5fa]/15 dark:text-[#93c5fd]'
                          : 'font-medium hover:bg-black/5 dark:hover:bg-white/5'
                          }`}
                      >
                        {mobile}
                        <ChevronRight className={`h-5 w-5 ${current ? 'opacity-100' : 'opacity-40'}`} aria-hidden="true" />
                      </a>
                    </motion.li>
                  );
                })}
              </ul>

              <div className="mt-auto pt-8">
                <a
                  href="#contact"
                  onClick={closeMenu}
                  className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-6 py-3 font-semibold text-white shadow-lg shadow-[#2563eb]/30"
                >
                  Hablemos
                  <ArrowUpRight className="h-5 w-5" />
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
