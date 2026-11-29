/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useId, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Plus } from 'lucide-react';
import ParallaxBackground from './ParallaxBackground';
import SectionHeading from './motion/SectionHeading';
import { EASE_OUT, VIEWPORT_ONCE } from './motion/constants';

// Servicios en filas numeradas: al pasar el ratón la fila se ilumina y al
// tocarla se despliega lo que incluye.
const SERVICES = [
  {
    title: 'Producto de punta a punta',
    summary: 'Del levantamiento con el negocio a una solución en producción.',
    items: [
      'Levantamiento con el cliente y decisiones documentadas',
      'Frontend en React + TypeScript; backend en Node.js (Hono) o .NET',
      'PostgreSQL, Supabase o SQL Server con migraciones versionadas',
      'Pruebas automatizadas (Vitest) antes de cada despliegue',
    ],
  },
  {
    title: 'Integraciones y pagos',
    summary: 'Conecto el negocio con los servicios que ya usa.',
    items: [
      'Pagos a crédito en línea con Sistecrédito y Addi',
      'Avisos de pago (webhooks) verificados y conciliación',
      'APIs de terceros: Google, Telegram, WhatsApp y más',
      'Medición con Meta Pixel y consentimiento de cookies (Ley 1581)',
    ],
  },
  {
    title: 'IA aplicada',
    summary: 'Agentes y asistentes que trabajan con los datos del negocio.',
    items: [
      'Agentes con Gemini que responden con el contexto del negocio',
      'Asistente de voz en tiempo real (Gemini Live) con visión',
      'Delegación de tareas a Claude y automatización con herramientas',
      'Reglas de seguridad probadas contra intentos de engaño',
    ],
  },
  {
    title: 'Datos y finanzas del negocio',
    summary: 'Números claros para decidir.',
    items: [
      'Dashboards e informes con Power BI, Excel y Recharts',
      'Finanzas por pedido: comisiones, costos, ganancia y utilidad',
      'Consultas SQL y optimización de bases de datos',
      'Análisis estadístico y minería de datos',
    ],
  },
  {
    title: 'Infraestructura, seguridad y soporte',
    summary: 'Producción estable y protegida.',
    items: [
      'VPS Ubuntu con nginx, systemd y PostgreSQL',
      'Copias de seguridad diarias y diagnóstico',
      'Acceso con verificación en dos pasos y sesiones seguras',
      'Soporte TI, mantenimiento y protección de datos personales',
    ],
  },
];

function ServiceRow({ service, index, open, onToggle }) {
  const reduceMotion = useReducedMotion();
  const panelId = `servicio-${useId().replace(/:/g, '')}`;
  const number = String(index + 1).padStart(2, '0');

  return (
    <motion.li
      initial={{ opacity: 0, y: reduceMotion ? 0 : 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: 0.7, delay: reduceMotion ? 0 : index * 0.08, ease: EASE_OUT }}
      className="relative"
    >
      {/* Regla superior que se dibuja al entrar */}
      <motion.span
        aria-hidden="true"
        className="absolute left-0 top-0 h-px w-full origin-left bg-[#1f2937]/15 dark:bg-white/15"
        initial={{ scaleX: reduceMotion ? 1 : 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={VIEWPORT_ONCE}
        transition={{ duration: 1, delay: reduceMotion ? 0 : index * 0.08, ease: EASE_OUT }}
      />
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className={`group flex w-full items-start gap-4 px-4 py-6 text-left transition-colors duration-500 md:gap-10 md:px-8 md:py-8 ${open ? 'bg-[#2563eb]/[0.06] dark:bg-white/[0.04]' : 'hover:bg-[#2563eb]/[0.04] dark:hover:bg-white/[0.03]'}`}
      >
        <span className="pt-1 text-lg font-semibold tabular-nums text-[#2563eb] dark:text-[#60a5fa] md:text-2xl">{number}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-xl font-extrabold leading-tight tracking-tight transition-transform duration-500 group-hover:translate-x-1 md:text-3xl lg:text-4xl">
            {service.title}
          </span>
          <span className="mt-2 block text-sm leading-relaxed text-[#1f2937]/70 dark:text-gray-400 md:text-base">{service.summary}</span>
        </span>
        <span
          className={`mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border transition-all duration-500 md:h-11 md:w-11 ${open ? 'rotate-45 border-[#2563eb] bg-[#2563eb] text-white' : 'border-[#1f2937]/20 text-[#2563eb] group-hover:border-[#2563eb] dark:border-white/20 dark:text-[#60a5fa]'}`}
          aria-hidden="true"
        >
          <Plus className="h-5 w-5" />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.45, ease: EASE_OUT }}
            className="overflow-hidden"
          >
            <ul className="grid gap-3 px-4 pb-8 sm:grid-cols-2 md:pl-[5.5rem] md:pr-24">
              {service.items.map((item) => (
                <li key={item} className="flex items-start gap-3 leading-relaxed text-[#1f2937]/80 dark:text-gray-300">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[#2563eb] dark:bg-[#60a5fa]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export default function Services() {
  const [open, setOpen] = useState(0);

  return (
    <ParallaxBackground>
      <section
        id="services"
        className="w-full scroll-mt-20 overflow-x-clip px-[6%] py-20 font-montserrat text-[#1f2937] transition-colors duration-500 dark:text-gray-200 md:px-[8%] xl:px-[12%]"
      >
        <SectionHeading eyebrow="Servicios que ofrezco" title="¿En qué puedo ayudarte?" className="mb-14 max-w-3xl" />
        <ul className="mx-auto max-w-6xl border-b border-[#1f2937]/15 dark:border-white/15">
          {SERVICES.map((service, index) => (
            <ServiceRow
              key={service.title}
              service={service}
              index={index}
              open={open === index}
              onToggle={() => setOpen(open === index ? -1 : index)}
            />
          ))}
        </ul>
      </section>
    </ParallaxBackground>
  );
}
