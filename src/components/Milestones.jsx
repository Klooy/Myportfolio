/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import SectionHeading from './motion/SectionHeading';
import { EASE_OUT, VIEWPORT_ONCE } from './motion/constants';
import { useMediaQuery } from './motion/useMediaQuery';

// Hitos recientes, con fechas tomadas de los repositorios y de la
// documentación de cada proyecto.
const MILESTONES = [
  {
    date: 'Mayo 2026',
    title: 'Empiezo Merkapital (KashApp)',
    text: 'Punto de venta SaaS multi-negocio: cada negocio con sus datos aislados en Supabase (RLS), cuatro roles y PWA instalable.',
    tags: ['SaaS', 'Supabase', 'PWA'],
  },
  {
    date: 'Mayo 2026',
    title: 'Nace NEO',
    text: 'Asistente de escritorio para Windows con voz en tiempo real (Gemini Live), visión de pantalla y cámara, y más de 80 herramientas para operar el sistema.',
    tags: ['IA', 'Python', 'Gemini Live'],
  },
  {
    date: 'Septiembre 2026',
    title: 'URBMAN en producción',
    text: 'Tienda, panel administrativo y API propia publicados en urbman.tech, en un VPS con nginx, PostgreSQL y copias de seguridad diarias.',
    tags: ['Producción', 'VPS', 'PostgreSQL'],
  },
  {
    date: 'Octubre 2026',
    title: 'Pagos a crédito en línea',
    text: 'Integración con Sistecrédito (en producción desde el 22 de octubre) y con Addi: solicitudes de crédito, avisos verificados y anulaciones.',
    tags: ['Integraciones', 'Pagos'],
  },
  {
    date: 'Octubre 2026',
    title: 'Medición y finanzas del negocio',
    text: 'Meta Pixel con consentimiento de cookies (Ley 1581) y un módulo de finanzas con comisiones, ganancia y utilidad por pedido.',
    tags: ['Datos', 'Cumplimiento'],
  },
  {
    date: 'Noviembre 2026',
    title: 'Calidad a escala',
    text: 'Más de 3.000 pruebas automatizadas entre URBMAN (929) y Merkapital (2.166), y más de 340 migraciones de base de datos versionadas.',
    tags: ['Pruebas', 'Calidad'],
  },
  {
    date: 'Ahora',
    title: 'Enfocado en Forward Deployed Engineering',
    text: 'Llevar software e IA a producción trabajando directamente con los equipos que los usan: entender su operación, construir rápido y medir el resultado.',
    tags: ['FDE'],
    current: true,
  },
];

function Milestone({ milestone, index }) {
  const reduceMotion = useReducedMotion();
  const left = index % 2 === 0;
  const wide = useMediaQuery('(min-width: 768px)');
  const enterX = reduceMotion || !wide ? 0 : left ? -32 : 32;

  return (
    <li className={`relative pl-10 md:w-1/2 md:pl-0 ${left ? 'md:pr-14 md:text-right' : 'md:ml-auto md:pl-14'}`}>
      {/* Punto sobre la línea: se enciende al llegar a él */}
      <motion.span
        aria-hidden="true"
        className={`absolute left-[7px] top-2 h-4 w-4 rounded-full border-2 border-[#2563eb] dark:border-[#60a5fa] ${left ? 'md:left-auto md:-right-2' : 'md:-left-2'}`}
        initial={{ backgroundColor: 'rgba(37, 99, 235, 0)', scale: reduceMotion ? 1 : 0.6 }}
        whileInView={{ backgroundColor: 'rgba(37, 99, 235, 1)', scale: 1 }}
        viewport={{ once: true, margin: '0px 0px -45% 0px' }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
      />
      {milestone.current && (
        <span
          aria-hidden="true"
          className={`absolute left-[3px] top-[4px] h-6 w-6 animate-ping rounded-full bg-[#2563eb]/40 motion-reduce:animate-none ${left ? 'md:left-auto md:-right-3' : 'md:-left-3'}`}
        />
      )}
      <motion.div
        initial={{ opacity: 0, x: enterX, y: reduceMotion || wide ? 0 : 24 }}
        whileInView={{ opacity: 1, x: 0, y: 0 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 0.8, ease: EASE_OUT }}
      >
        <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#2563eb] dark:text-[#60a5fa]">{milestone.date}</p>
        <h3 className="mt-2 text-xl font-extrabold leading-snug tracking-tight md:text-2xl">{milestone.title}</h3>
        <p className="mt-2 leading-relaxed text-[#1f2937]/75 dark:text-gray-300">{milestone.text}</p>
        <ul className={`mt-3 flex flex-wrap gap-2 ${left ? 'md:justify-end' : ''}`} aria-label="Temas">
          {milestone.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-[#2563eb]/20 bg-[#2563eb]/5 px-3 py-0.5 text-xs font-medium text-[#1f2937]/80 dark:border-white/10 dark:bg-white/5 dark:text-gray-300"
            >
              {tag}
            </li>
          ))}
        </ul>
      </motion.div>
    </li>
  );
}

export default function Milestones() {
  const listRef = useRef(null);
  const reduceMotion = useReducedMotion();
  // La línea se dibuja a medida que se recorre la sección.
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 75%', 'end 60%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  return (
    <section
      id="trayectoria"
      className="w-full scroll-mt-20 overflow-x-clip px-[6%] py-20 font-montserrat text-[#1f2937] dark:text-white md:px-[8%] xl:px-[12%]"
    >
      <SectionHeading eyebrow="Trayectoria" title="Hitos recientes" className="mb-16 max-w-3xl">
        <p className="mx-auto max-w-2xl text-lg text-[#1f2937]/80 dark:text-gray-300">
          Lo que construí y puse en producción en 2026, con lo que aprendí en cada paso.
        </p>
      </SectionHeading>

      <div className="relative mx-auto max-w-5xl">
        {/* Pista y línea de progreso */}
        <span aria-hidden="true" className="absolute bottom-0 left-[14px] top-0 w-px bg-[#1f2937]/10 dark:bg-white/10 md:left-1/2" />
        <motion.span
          aria-hidden="true"
          style={{ scaleY: reduceMotion ? 1 : progress }}
          className="absolute bottom-0 left-[14px] top-0 w-px origin-top bg-gradient-to-b from-[#2563eb] to-[#60a5fa] md:left-1/2"
        />
        <ol ref={listRef} className="relative flex flex-col gap-12 md:gap-16">
          {MILESTONES.map((milestone, index) => (
            <Milestone key={milestone.title} milestone={milestone} index={index} />
          ))}
        </ol>
      </div>
    </section>
  );
}
