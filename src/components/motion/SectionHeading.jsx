/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { motion, useReducedMotion } from 'framer-motion';
import { EASE_OUT, VIEWPORT_ONCE } from './constants';

/**
 * Encabezado de sección: antetítulo, título que sube línea a línea desde
 * detrás de una máscara y un texto opcional que aparece después.
 * `title` puede ser un texto o una lista de líneas.
 */
export default function SectionHeading({
    eyebrow,
    title,
    children,
    align = 'center',
    className = '',
    eyebrowClassName = 'text-[#2563eb] dark:text-[#60a5fa]',
    titleClassName = 'text-4xl sm:text-5xl font-bold',
}) {
    const reduceMotion = useReducedMotion();
    const lines = Array.isArray(title) ? title : [title];

    const container = {
        hidden: {},
        show: { transition: { staggerChildren: reduceMotion ? 0 : 0.12 } },
    };
    const line = {
        hidden: { y: reduceMotion ? '0%' : '110%' },
        show: { y: '0%', transition: { duration: reduceMotion ? 0 : 1, ease: EASE_OUT } },
    };
    const fade = {
        hidden: { opacity: 0, y: reduceMotion ? 0 : 16 },
        show: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.8, ease: EASE_OUT } },
    };

    return (
        <motion.header
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={VIEWPORT_ONCE}
            className={`${align === 'center' ? 'mx-auto text-center' : 'text-left'} ${className}`}
        >
            {eyebrow && (
                <motion.p
                    variants={fade}
                    className={`mb-3 text-xs font-semibold uppercase tracking-[0.3em] sm:text-sm ${eyebrowClassName}`}
                >
                    {eyebrow}
                </motion.p>
            )}
            <h2 className={`leading-tight ${titleClassName}`}>
                {lines.map((text, i) => (
                    // La máscara (overflow-hidden) deja ver la línea solo cuando sube.
                    <span key={i} className="block overflow-hidden pb-[0.1em]">
                        <motion.span variants={line} className="block">
                            {text}
                        </motion.span>
                    </span>
                ))}
            </h2>
            {children && (
                <motion.div variants={fade} className="mt-5">
                    {children}
                </motion.div>
            )}
        </motion.header>
    );
}
