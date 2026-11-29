/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import SectionHeading from './motion/SectionHeading';
import { EASE_OUT } from './motion/constants';

// Cada cifra dice de dónde sale: así se puede comprobar.
const STATS = [
    { value: 5, suffix: '+', label: 'Años construyendo software', detail: 'Desarrollo web, datos y soporte TI.' },
    { value: 15, suffix: '+', label: 'Proyectos entregados', detail: 'Para más de 10 clientes y negocios.' },
    { value: 2, label: 'Tiendas en producción', detail: 'URBMAN y Pasarela Store, con pagos a crédito en línea.', live: true },
    { value: 3000, suffix: '+', label: 'Pruebas automatizadas', detail: '929 en URBMAN y 2.166 en Merkapital.' },
];

const formatNumber = (n) => n.toLocaleString('es-CO');
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));

// Cuenta hasta el valor con una curva que frena al final.
function CountUp({ value, suffix = '', run, delay }) {
    const reduceMotion = useReducedMotion();
    const [shown, setShown] = useState(0);

    useEffect(() => {
        if (!run) return undefined;
        if (reduceMotion) {
            setShown(value);
            return undefined;
        }
        let raf = 0;
        let start = 0;
        const tick = (now) => {
            if (!start) start = now + delay * 1000;
            const t = Math.max(0, (now - start) / 1600);
            setShown(Math.round(value * easeOutExpo(t)));
            if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, [run, value, delay, reduceMotion]);

    return (
        <>
            <span className="sr-only">{formatNumber(value)}{suffix}</span>
            <span aria-hidden="true">
                {formatNumber(shown)}
                {suffix}
            </span>
        </>
    );
}

export default function Stats() {
    const gridRef = useRef(null);
    const inView = useInView(gridRef, { once: true, margin: '0px 0px -15% 0px' });
    const reduceMotion = useReducedMotion();

    return (
        <section className="w-full overflow-x-clip px-[6%] py-20 font-montserrat text-[#1f2937] dark:text-white md:px-[8%] xl:px-[12%]">
            <SectionHeading eyebrow="En números" title="Lo que respalda mi trabajo" className="mb-14 max-w-3xl" />

            <dl ref={gridRef} className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4 lg:gap-x-0">
                {STATS.map((stat, i) => {
                    const delay = reduceMotion ? 0 : i * 0.12;
                    return (
                        <div
                            key={stat.label}
                            className="relative flex flex-col border-black/10 dark:border-white/10 lg:px-8 lg:[&:not(:first-child)]:border-l"
                        >
                            {/* Línea superior que se dibuja al entrar en pantalla */}
                            <motion.span
                                aria-hidden="true"
                                className="absolute left-0 top-0 h-px w-full origin-left bg-gradient-to-r from-[#2563eb] to-[#60a5fa]"
                                initial={{ scaleX: reduceMotion ? 1 : 0 }}
                                animate={inView ? { scaleX: 1 } : undefined}
                                transition={{ duration: 1.1, delay, ease: EASE_OUT }}
                            />
                            <motion.dt
                                className="order-2 mt-3 flex items-center gap-2 font-semibold leading-snug"
                                initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                                animate={inView ? { opacity: 1, y: 0 } : undefined}
                                transition={{ duration: 0.7, delay: delay + 0.3, ease: EASE_OUT }}
                            >
                                {stat.live && (
                                    <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
                                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
                                    </span>
                                )}
                                {stat.label}
                            </motion.dt>
                            <dd className="order-1 pt-6 text-[clamp(1.85rem,9vw,2.25rem)] font-extrabold leading-tight tracking-tight tabular-nums sm:text-5xl lg:text-6xl">
                                <span className="bg-gradient-to-br from-[#1f2937] to-[#2563eb] bg-clip-text text-transparent dark:from-white dark:to-[#60a5fa]">
                                    <CountUp value={stat.value} suffix={stat.suffix} run={inView} delay={delay} />
                                </span>
                            </dd>
                            <motion.dd
                                className="order-3 mt-1.5 text-sm leading-relaxed text-[#1f2937]/65 dark:text-gray-400"
                                initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                                animate={inView ? { opacity: 1, y: 0 } : undefined}
                                transition={{ duration: 0.7, delay: delay + 0.4, ease: EASE_OUT }}
                            >
                                {stat.detail}
                            </motion.dd>
                        </div>
                    );
                })}
            </dl>
        </section>
    );
}
