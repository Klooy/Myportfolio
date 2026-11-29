import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import Magnetic from './motion/Magnetic';

const LINKS = [
  { id: 'top', label: 'Inicio', mobile: 'Inicio' },
  { id: 'about', label: 'Sobre mí', mobile: 'Sobre mí' },
  { id: 'services', label: 'Servicios', mobile: 'Servicios' },
  { id: 'work', label: 'Proyectos', mobile: 'Mis proyectos' },
  { id: 'certifications', label: 'Certificaciones', mobile: 'Certificaciones' },
  { id: 'contact', label: 'Contacto', mobile: 'Contáctame' },
];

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

export default function Navbar() {
  const sideMenuRef = useRef();
  const navRef = useRef();
  const navLinkRef = useRef();
  const [isDark, setIsDark] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [active, setActive] = useState('top');

  const openMenu = () => {
    sideMenuRef.current.style.transform = 'translateX(-16rem)';
  }

  const closeMenu = () => {
    sideMenuRef.current.style.transform = 'translateX(16rem)';
  }

  const toggleTheme = () => {
    const newDarkMode = !isDark;
    setIsDark(newDarkMode);

    if (newDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
    }
  }

  useEffect(() => {
    // Detectar tema del sistema y preferencias guardadas
    const initializeTheme = () => {
      let shouldBeDark = false;

      // Verificar si hay una preferencia guardada
      if (localStorage.theme === 'dark') {
        shouldBeDark = true;
      } else if (localStorage.theme === 'light') {
        shouldBeDark = false;
      } else {
        // Si no hay preferencia guardada, detectar del sistema
        shouldBeDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      }

      setIsDark(shouldBeDark);

      if (shouldBeDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };

    initializeTheme();

    // Escuchar cambios en el tema del sistema
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = (e) => {
      // Solo cambiar si no hay preferencia guardada
      if (!localStorage.theme) {
        setIsDark(e.matches);
        if (e.matches) {
          document.documentElement.classList.add('dark');
        } else {
          document.documentElement.classList.remove('dark');
        }
      }
    };

    // Listener para cambios del sistema
    mediaQuery.addEventListener('change', handleSystemThemeChange);

    return () => mediaQuery.removeEventListener('change', handleSystemThemeChange);
  }, []);

  // Resalta en el menú la sección que se está viendo.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setActive(currentSection());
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

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
        navRef.current.classList.add(
          'bg-white/10',
          'dark:bg-black/20',
          'backdrop-blur-xl',
          'shadow-lg',
          'border-b',
          'border-white/20',
          'dark:border-white/10'
        );
        navLinkRef.current.classList.remove(
          'bg-black',
          'shadow-sm',
          'bg-opacity-70',
          'dark:border',
          'dark:border-white/30',
          "dark:bg-transparent"
        );
        navLinkRef.current.classList.add(
          'bg-white/10',
          'dark:bg-white/5',
          'backdrop-blur-lg',
          'border',
          'border-white/20',
          'dark:border-white/10'
        );
      } else {
        setIsScrolled(false);
        navRef.current.classList.remove(
          'bg-white/10',
          'dark:bg-black/20',
          'backdrop-blur-xl',
          'shadow-lg',
          'border-b',
          'border-white/20',
          'dark:border-white/10'
        );
        navLinkRef.current.classList.add(
          'bg-black',
          'shadow-sm',
          'bg-opacity-70',
          'dark:border',
          'dark:border-white/30',
          "dark:bg-transparent"
        );
        navLinkRef.current.classList.remove(
          'bg-white/10',
          'dark:bg-white/5',
          'backdrop-blur-lg',
          'border',
          'border-white/20',
          'dark:border-white/10'
        );
      }
    }

    window.addEventListener('scroll', handleScroll);

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <nav ref={navRef} className="w-full fixed px-5 lg:px-8 xl:px-[8%] py-4 flex items-center justify-between z-50 font-montserrat text-white">

        {/* Logo */}
        <a href="#" className="flex-shrink-0">
          <img src="./assets/logo_dark.png" alt="Logo" className="w-20 sm:w-24 lg:w-28 cursor-pointer dark:hidden" />
          <img src="./assets/logo.png" alt="Logo" className="w-20 sm:w-24 lg:w-28 cursor-pointer hidden dark:block" />
        </a>

        {/* Menú principal */}
        <ul ref={navLinkRef} className="hidden md:flex items-center gap-4 lg:gap-8 rounded-full px-6 lg:px-12 py-2 lg:py-3 bg-black shadow-sm bg-opacity-70 dark:border dark:border-white/30 dark:bg-transparent text-sm lg:text-base text-white">
          {LINKS.map(({ id, label }) => (
            <li key={id} className="relative">
              {active === id && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute -inset-x-3 -inset-y-1.5 -z-0 rounded-full bg-white/15"
                  transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                />
              )}
              <a
                href={`#${id}`}
                aria-current={active === id ? 'true' : undefined}
                className={`relative transition ${active === id ? 'text-white' : 'text-white/75 hover:text-white'}`}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        {/* Botones y menú móvil */}
        <div className="flex items-center gap-2 sm:gap-4">

          {/* Cambiar tema */}
          <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-white/10 dark:hover:bg-white/10 transition">
            {isDark ? (
              <img src="./assets/sun_icon.png" alt="" className="w-4 sm:w-5" />
            ) : (
              <img src="./assets/moon_icon.png" alt="" className="w-4 sm:w-5" />
            )}
          </button>

          {/* Botón de contacto */}
          <Magnetic strength={0.3} className="hidden lg:inline-flex">
          <a
            href="#contact"
            className={`hidden lg:flex items-center gap-2 px-6 lg:px-8 py-2 text-sm border rounded-full transition ${isScrolled || isDark
              ? 'border-white/30 text-white hover:bg-white/10'
              : 'border-gray-800/50 text-gray-900 hover:bg-black/10'
              }`}
          >
            Contactar
            <img
              src="./assets/arrow-icon.png"
              alt=""
              className={`w-3 ${isScrolled || isDark ? 'hidden' : 'block'}`}
            />
            <img
              src="./assets/arrow-icon-dark.png"
              alt=""
              className={`w-3 ${isScrolled || isDark ? 'block' : 'hidden'}`}
            />
          </a>
          </Magnetic>

          {/* Botón menú móvil */}
          <button className="block md:hidden p-2 rounded-lg hover:bg-white/10 dark:hover:bg-white/10 transition" onClick={openMenu}>
            <img src="./assets/menu-white.png" alt="" className="w-6" />
          </button>

        </div>

        {/* Menú móvil */}
        <ul ref={sideMenuRef} className="flex md:hidden flex-col gap-6 py-24 px-6 sm:px-10 fixed -right-64 sm:-right-80 top-0 bottom-0 w-64 sm:w-80 z-50 h-screen bg-rose-50 transition duration-500 font-montserrat dark:bg-darkHover dark:text-white text-lg">
          <div className="absolute right-4 sm:right-6 top-4 sm:top-6 cursor-pointer hover:opacity-70 transition" onClick={closeMenu}>
            <img src="./assets/close-black.png" alt="" className="w-5 dark:hidden" />
            <img src="./assets/close-white.png" alt="" className="w-5 hidden dark:block" />
          </div>
          {LINKS.map(({ id, mobile }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={closeMenu}
                aria-current={active === id ? 'true' : undefined}
                className={`transition hover:text-gray-600 dark:hover:text-gray-300 ${active === id ? 'font-semibold text-[#2563eb] dark:text-[#60a5fa]' : ''}`}
              >
                {mobile}
              </a>
            </li>
          ))}
        </ul>

      </nav>
    </>
  );
}
