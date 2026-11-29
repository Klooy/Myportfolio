/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowUpRight, Github, Lock, X, Globe } from 'lucide-react';
import SectionHeading from './motion/SectionHeading';
import Magnetic from './motion/Magnetic';
import { EASE_OUT, VIEWPORT_ONCE } from './motion/constants';
import { useMediaQuery } from './motion/useMediaQuery';

// Proyectos destacados: filas grandes que alternan imagen y texto.
const FEATURED = [
  {
    slug: 'urbman',
    name: 'URBMAN',
    category: 'E-commerce con IA',
    status: 'En producción',
    image: './assets/projects/urbman.webp',
    description:
      'Tienda multicategoría de calzado, ropa y accesorios en producción desde septiembre de 2026, con pagos a crédito en línea (Sistecrédito y Addi), finanzas por pedido y un agente de IA con Gemini. Monorepo con tienda, panel y API propia, y 929 pruebas automatizadas.',
    fullDescription:
      'E-commerce de calzado, ropa y accesorios con envíos a toda Colombia. La tienda (React + Vite + TypeScript) se apoya en una API propia en Hono + PostgreSQL que concentra el negocio: catálogo, inventario, pedidos, devoluciones, pagos, comprobantes, reseñas y seguimiento. El panel administrativo cubre inventario, kardex, despachos, devoluciones, soporte y clientes, y un agente de IA con Gemini (en pruebas) atenderá a los clientes y gestionará pedidos. La siguiente fase integra WhatsApp, Instagram, Facebook y X en un sistema omnicanal.',
    technologies: ['React', 'TypeScript', 'Vite', 'Hono', 'PostgreSQL', 'Gemini AI'],
    features: [
      'Tienda multicategoría con seguimiento de pedidos',
      'Pagos a crédito en línea: Sistecrédito (en producción) y Addi',
      'Panel admin: inventario, kardex, despachos, devoluciones y soporte',
      'API propia en Hono + PostgreSQL con migraciones',
      'Agente de IA con Gemini para atención y pedidos',
      'Despliegue en VPS con nginx, PostgreSQL y copias diarias',
      '929 pruebas automatizadas y 32 migraciones versionadas',
    ],
    demo: 'https://urbman.tech',
    demoLabel: 'Visitar tienda',
    privateRepo: true,
  },
  {
    slug: 'merkapital',
    name: 'Merkapital',
    category: 'SaaS · Punto de venta',
    image: './assets/projects/merkapital.webp',
    description:
      'Sistema de punto de venta multi-negocio (KashApp) para emprendedores: ventas, inventario con variaciones, caja, gastos, clientes y reportes, con cuatro vistas según el rol y los datos de cada negocio aislados. PWA mobile-first.',
    fullDescription:
      'Sistema de punto de venta y gestión comercial construido como SaaS multi-negocio (PWA). Cada negocio opera aislado en la misma base de datos gracias a Row Level Security en Supabase. Ofrece cuatro vistas según el rol (SuperAdmin, propietario, vendedor y colaborador) y módulos de ventas, pedidos, inventario con variaciones, proveedores, clientes con puntos, gastos, caja, equipo y reportes, con una landing pública para captar nuevos negocios.',
    technologies: ['React 19', 'Vite', 'Supabase', 'PostgreSQL · RLS', 'PWA', 'Recharts'],
    features: [
      'Multi-negocio con aislamiento real de datos (RLS)',
      'Cuatro roles: SuperAdmin, propietario, vendedor y colaborador',
      'Inventario con variaciones (color × talla) y galería de fotos',
      'Caja, gastos, cartera y reportes con gráficas',
      'Recordatorios de cobro por WhatsApp',
      'PWA instalable, pensada primero para el móvil',
      '2.166 pruebas automatizadas y 310 migraciones de base de datos',
    ],
    demo: 'https://merkapital-alpha.vercel.app',
    demoLabel: 'Ver demo',
    privateRepo: true,
  },
  {
    slug: 'neo',
    name: 'NEO',
    category: 'Asistente de IA de escritorio',
    image: './assets/projects/neo.webp',
    description:
      'Asistente para Windows que conversa por voz en tiempo real, muestra una interfaz holográfica y controla el sistema. Usa Gemini Live para la voz y la visión, y delega el razonamiento pesado y el código a Claude.',
    fullDescription:
      'Asistente de IA de escritorio para Windows con voz en tiempo real, interfaz holográfica (orbe y widgets) y control profundo del sistema. Gemini Live es su cerebro de voz, Gemini Vision analiza la pantalla y la cámara, y las tareas pesadas y la generación de código se delegan a Claude CLI. También se puede usar desde el celular por Telegram y aprende procedimientos nuevos que guarda como "skills".',
    technologies: ['Python', 'PyQt6', 'Gemini Live', 'Claude CLI', 'Vosk', 'OpenCV'],
    features: [
      'Conversación por voz en tiempo real',
      'Interfaz holográfica con orbe, widgets y temas',
      'Control del sistema: aplicaciones, archivos y terminal',
      'Análisis de pantalla y cámara',
      'Acceso remoto por Telegram',
      'Skills: aprende y guarda procedimientos nuevos',
    ],
    privateRepo: true,
  },
  {
    slug: 'pasarela',
    name: 'Pasarela Store',
    category: 'E-commerce de moda',
    status: 'En producción',
    image: './assets/projects/pasarela.webp',
    description:
      'Tienda de calzado en producción real: pagos financiados con ADDI, inventario por talla y color, panel administrativo y notificaciones automáticas, optimizada para SEO.',
    fullDescription:
      'Plataforma de comercio electrónico completa para venta de calzado en producción real. Integra pagos con ADDI (financiación), gestión de inventario complejo (talla/color), panel administrativo avanzado y notificaciones automáticas. Optimizada para SEO y experiencia de usuario.',
    technologies: ['React 18', 'Vite 7', 'Supabase', 'TailwindCSS 3', 'Redux Toolkit', 'ADDI Payments'],
    features: [
      'Integración pagos ADDI (Cuotas sin tarjeta)',
      'Gestión de stock multinivel (Color/Talla)',
      'Panel administrativo protegido y completo',
      'Notificaciones automáticas (EmailJS/Web3Forms)',
      'Marketing: Carruseles programables',
      'SEO y Meta Tags dinámicos',
    ],
    demo: 'https://pasarela-store.vercel.app/',
    demoLabel: 'Visitar tienda',
    github: 'https://github.com/Klooy/PASARELA-STORE',
  },
];

// Otros proyectos: tarjetas compactas.
const MORE = [
  {
    slug: 'cuspide',
    name: 'Cúspide Store',
    category: 'E-commerce React + Supabase',
    image: './assets/projects/cuspide.webp',
    description: 'Catálogo dinámico, carrito, autenticación y panel de administración con base de datos en tiempo real.',
    fullDescription:
      'Plataforma de e-commerce completa desarrollada con React y Supabase. Incluye gestión de productos, carrito de compras, autenticación de usuarios y procesamiento de pedidos en tiempo real.',
    technologies: ['React', 'Supabase', 'TailwindCSS', 'JavaScript'],
    features: [
      'Catálogo de productos dinámico',
      'Carrito de compras interactivo',
      'Autenticación de usuarios',
      'Panel de administración',
      'Base de datos en tiempo real',
    ],
    demo: 'https://cuspide-store-demo.vercel.app/',
    github: 'https://github.com/Klooy/cuspide-store',
  },
  {
    slug: 'cafegest',
    name: 'CaféGest',
    category: 'Sistema de gestión cafetera',
    image: './assets/projects/cafegest.webp',
    description: 'Producción, recolección, ventas e insumos de parcelas cafeteras, con dashboard y exportación a Excel y PDF.',
    fullDescription:
      'Sistema web completo para la gestión integral de parcelas cafeteras. Desarrollado para el control detallado de producción, ventas e insumos. Incluye dashboard interactivo, control de recolección, facturación y gestión de inventarios con persistencia local.',
    technologies: ['HTML5', 'CSS3', 'JavaScript ES6+', 'LocalStorage', 'Chart.js', 'JSPDF'],
    features: [
      'Dashboard interactivo con estadísticas',
      'Módulo de recolección y pagos',
      'Facturación y control de ventas',
      'Gestión de inventario de insumos',
      'Exportación a Excel y PDF',
    ],
    demo: 'https://sistema-parcela.netlify.app/menu.html',
    github: 'https://github.com/Klooy/sistema-cafetera',
  },
  {
    slug: 'portfolio-desktop',
    name: 'Portfolio Desktop',
    category: 'Portafolio interactivo',
    image: './assets/projects/portfolio-desktop.webp',
    description: 'Portafolio con estilo de escritorio, tema claro/oscuro automático y certificaciones con efecto 3D.',
    fullDescription:
      'Portafolio moderno y responsivo diseñado con un enfoque mobile-first. Cuenta con detección automática de tema claro/oscuro, certificaciones interactivas con efecto 3D, y animaciones fluidas para una experiencia de usuario premium.',
    technologies: ['React 18', 'Vite', 'TailwindCSS', 'Lucide React', 'EmailJS', 'Web3Forms'],
    features: [
      'Certificaciones interactivas 3D',
      'Tema claro/oscuro automático',
      'Formulario de contacto funcional',
      'Diseño responsive y optimizado',
      'Animaciones y efectos visuales',
    ],
    demo: 'https://my-portfolio-mc.netlify.app/',
    github: 'https://github.com/Klooy/portfolio-desktop',
  },
];

const PRIMARY_BTN =
  'inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#2563eb]/25 transition hover:shadow-[#2563eb]/50';
const OUTLINE_BTN =
  'inline-flex items-center gap-2 rounded-full border-2 border-[#2563eb] px-5 py-2 text-sm font-semibold text-[#2563eb] transition hover:bg-[#2563eb]/10 dark:border-[#60a5fa] dark:text-[#60a5fa] dark:hover:bg-[#60a5fa]/10';

// En las tarjetas compactas los botones son más pequeños para caber en una fila.
const COMPACT = (classes) => classes.replace('px-6 py-2.5', 'px-4 py-2').replace('px-5 py-2', 'px-3.5 py-1.5').replace('text-sm', 'text-xs');

function ProjectLinks({ project, onDetails, compact = false }) {
  const primary = compact ? COMPACT(PRIMARY_BTN) : PRIMARY_BTN;
  const outline = compact ? COMPACT(OUTLINE_BTN) : OUTLINE_BTN;
  return (
    <div className={`flex flex-wrap items-center ${compact ? 'gap-2' : 'gap-3'}`}>
      {project.demo && (
        <Magnetic strength={0.25}>
          <a href={project.demo} target="_blank" rel="noopener noreferrer" className={primary}>
            {project.demoLabel ?? 'Ver demo'}
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </Magnetic>
      )}
      {project.github && (
        <a href={project.github} target="_blank" rel="noopener noreferrer" className={outline}>
          <Github className="h-4 w-4" />
          Código
        </a>
      )}
      {project.privateRepo && !compact && (
        <span className="inline-flex items-center gap-1.5 text-sm text-[#1f2937]/60 dark:text-gray-400">
          <Lock className="h-4 w-4" />
          Código privado
        </span>
      )}
      <button
        type="button"
        onClick={() => onDetails(project)}
        className="ml-1 text-sm font-semibold text-[#1f2937]/70 underline decoration-[#2563eb]/40 underline-offset-4 transition hover:text-[#2563eb] hover:decoration-[#2563eb] dark:text-gray-300 dark:hover:text-[#60a5fa]"
      >
        Detalles
      </button>
    </div>
  );
}

function FeaturedProject({ project, index, onDetails }) {
  const reduceMotion = useReducedMotion();
  const frameRef = useRef(null);
  // La imagen se mueve un poco más lento que la página (parallax dentro del marco).
  const { scrollYProgress } = useScroll({ target: frameRef, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduceMotion ? ['0%', '0%'] : ['-5%', '5%']);
  const even = index % 2 === 0;
  // Entra desde su lado solo en escritorio; en móvil sube (no se sale de la pantalla).
  const wide = useMediaQuery('(min-width: 1024px)');
  const enterX = reduceMotion || !wide ? 0 : even ? -56 : 56;
  const enterY = reduceMotion || wide ? 0 : 40;

  const group = {
    hidden: {},
    show: { transition: { staggerChildren: reduceMotion ? 0 : 0.1 } },
  };
  const item = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 28 },
    show: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.8, ease: EASE_OUT } },
  };

  return (
    <article className={`group flex flex-col items-center gap-10 lg:gap-16 ${even ? 'lg:flex-row' : 'lg:flex-row-reverse'}`}>
      <motion.div
        ref={frameRef}
        initial={{ opacity: 0, x: enterX, y: enterY }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: reduceMotion ? 0 : 1, ease: EASE_OUT }}
        className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-black/5 bg-[#0b1120] shadow-2xl shadow-[#2563eb]/10 dark:border-white/10 lg:w-7/12"
      >
        <motion.img
          src={project.image}
          alt={`Captura de ${project.name}`}
          loading="lazy"
          decoding="async"
          style={{ y }}
          className="absolute inset-x-0 -top-[6%] h-[112%] w-full object-cover object-top opacity-95 transition-[transform,opacity] duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100"
        />
        {project.status && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-black/65 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            {project.status}
          </span>
        )}
      </motion.div>

      <motion.div
        variants={group}
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT_ONCE}
        className="flex w-full flex-col items-start lg:w-5/12"
      >
        <motion.span variants={item} className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#2563eb] dark:text-[#60a5fa] md:text-sm">
          {String(index + 1).padStart(2, '0')} · {project.category}
        </motion.span>
        <motion.h3 variants={item} className="mb-5 text-3xl font-extrabold tracking-tight text-[#1f2937] dark:text-white md:text-4xl lg:text-5xl">
          {project.name}
        </motion.h3>
        <motion.p variants={item} className="mb-6 leading-relaxed text-[#1f2937]/75 dark:text-gray-300">
          {project.description}
        </motion.p>
        <motion.ul variants={item} className="mb-8 flex flex-wrap gap-2" aria-label="Tecnologías">
          {project.technologies.map((tech) => (
            <li
              key={tech}
              className="rounded-full border border-[#2563eb]/20 bg-[#2563eb]/5 px-3 py-1 text-xs font-medium text-[#1f2937]/80 dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
            >
              {tech}
            </li>
          ))}
        </motion.ul>
        <motion.div variants={item}>
          <ProjectLinks project={project} onDetails={onDetails} />
        </motion.div>
      </motion.div>
    </article>
  );
}

function MoreProject({ project, index, onDetails }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.article
      initial={{ opacity: 0, y: reduceMotion ? 0 : 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: reduceMotion ? 0 : 0.8, delay: reduceMotion ? 0 : index * 0.1, ease: EASE_OUT }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-black/5 bg-white/70 shadow-lg transition hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:bg-white/[0.04]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-[#0b1120]">
        <img
          src={project.image}
          alt={`Captura de ${project.name}`}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#2563eb] dark:text-[#60a5fa]">{project.category}</span>
        <h3 className="text-xl font-bold text-[#1f2937] dark:text-white">{project.name}</h3>
        <p className="flex-1 text-sm leading-relaxed text-[#1f2937]/75 dark:text-gray-300">{project.description}</p>
        <div className="pt-2">
          <ProjectLinks project={project} onDetails={onDetails} compact />
        </div>
      </div>
    </motion.article>
  );
}

function ProjectModal({ project, onClose }) {
  const closeRef = useRef(null);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.3, ease: EASE_OUT }}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-[#1e293b]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative h-56 flex-shrink-0 overflow-hidden sm:h-64">
          <img src={project.image} alt="" className="h-full w-full object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalles"
            className="absolute right-4 top-4 z-10 rounded-full bg-black/50 p-2 text-white transition hover:bg-black/70"
          >
            <X className="h-6 w-6" />
          </button>
          <div className="absolute bottom-4 left-6 right-6">
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.25em] text-[#93c5fd]">{project.category}</p>
            <h2 id="project-modal-title" className="text-3xl font-bold text-white">
              {project.name}
            </h2>
          </div>
        </div>

        {/* data-lenis-prevent: el scroll suave de la página no secuestra la rueda aquí dentro */}
        <div data-lenis-prevent className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-6">
          {project.status && (
            <p className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {project.status}
            </p>
          )}
          <section>
            <h3 className="mb-2 text-xl font-semibold text-[#1f2937] dark:text-white">Descripción</h3>
            <p className="leading-relaxed text-[#1f2937]/80 dark:text-gray-300">{project.fullDescription}</p>
          </section>
          <section>
            <h3 className="mb-3 text-xl font-semibold text-[#1f2937] dark:text-white">Tecnologías</h3>
            <ul className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <li key={tech} className="rounded-full bg-[#2563eb]/10 px-3 py-1 text-sm font-medium text-[#2563eb] dark:bg-[#60a5fa]/10 dark:text-[#60a5fa]">
                  {tech}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h3 className="mb-3 text-xl font-semibold text-[#1f2937] dark:text-white">Características principales</h3>
            <ul className="space-y-2">
              {project.features.map((feature) => (
                <li key={feature} className="flex items-start text-[#1f2937]/80 dark:text-gray-300">
                  <span className="mr-2 font-bold text-[#2563eb] dark:text-[#60a5fa]">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
          </section>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            {project.demo && (
              <a
                href={project.demo}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#2563eb] px-6 py-3 font-medium text-white transition hover:bg-[#1d4ed8]"
              >
                <Globe className="h-5 w-5" />
                {project.demoLabel ?? 'Ver demo'}
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-[#2563eb] px-6 py-3 font-medium text-[#2563eb] transition hover:bg-[#2563eb]/10 dark:border-[#60a5fa] dark:text-[#60a5fa] dark:hover:bg-[#60a5fa]/10"
              >
                <Github className="h-5 w-5" />
                Ver código
              </a>
            )}
            {project.privateRepo && (
              <p className="flex flex-1 items-center justify-center gap-2 rounded-lg border-2 border-dashed border-[#1f2937]/15 px-6 py-3 text-sm text-[#1f2937]/60 dark:border-white/15 dark:text-gray-400">
                <Lock className="h-4 w-4" />
                Código privado
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default function Work() {
  const [selected, setSelected] = useState(null);
  const closeDetails = useCallback(() => setSelected(null), []);

  return (
    <section id="work" className="w-full scroll-mt-20 overflow-x-clip px-[6%] py-20 font-montserrat text-[#1f2937] dark:text-white md:px-[8%]">
      {/* Mismo ancho máximo que las demás secciones: en pantallas grandes no se dispersa */}
      <div className="mx-auto max-w-6xl">
      {/* Encabezado: título y contexto en un solo bloque, cerrado por una línea */}
      <div className="mb-16 grid gap-8 border-b border-[#1f2937]/10 pb-12 dark:border-white/10 lg:mb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-end lg:gap-12">
        <SectionHeading
          align="left"
          eyebrow="Mi portafolio"
          title={['Proyectos', 'destacados']}
          titleClassName="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight"
        />
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={VIEWPORT_ONCE}
          transition={{ duration: 0.8, delay: 0.2, ease: EASE_OUT }}
          className="max-w-xl lg:pb-2"
        >
          <p className="mb-6 leading-relaxed text-[#1f2937]/75 dark:text-gray-300">
            Productos reales: e-commerce con IA, un punto de venta SaaS, un asistente de escritorio y tiendas en producción. Cada uno resuelve un problema concreto de principio a fin.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Magnetic strength={0.25}>
              <a href="https://github.com/Klooy" target="_blank" rel="noopener noreferrer" className={OUTLINE_BTN}>
                <Github className="h-4 w-4" />
                Más en GitHub
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Magnetic>
            <span className="text-sm text-[#1f2937]/65 dark:text-gray-400">
              {FEATURED.length + MORE.length} proyectos · {FEATURED.length} destacados
            </span>
          </div>
        </motion.div>
      </div>

      <div className="flex flex-col gap-20 lg:gap-28">
        {FEATURED.map((project, index) => (
          <FeaturedProject key={project.slug} project={project} index={index} onDetails={setSelected} />
        ))}
      </div>

      <div className="mt-24 lg:mt-32">
        <h3 className="mb-10 text-center text-2xl font-bold tracking-tight sm:text-3xl">Otros proyectos</h3>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {MORE.map((project, index) => (
            <MoreProject key={project.slug} project={project} index={index} onDetails={setSelected} />
          ))}
        </div>
      </div>
      </div>

      {selected && <ProjectModal project={selected} onClose={closeDetails} />}
    </section>
  );
}
