/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

/**
 * Desplaza su contenido verticalmente según el scroll (de +amount a -amount
 * px mientras cruza la pantalla). El contenedor exterior se mide y el
 * interior se mueve, para que la medición no dependa del propio movimiento.
 */
export default function Parallax({ children, amount = 40, className = '' }) {
    const ref = useRef(null);
    const reduceMotion = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const y = useTransform(scrollYProgress, [0, 1], reduceMotion ? [0, 0] : [amount, -amount]);

    return (
        <div ref={ref} className={className}>
            <motion.div style={{ y }}>{children}</motion.div>
        </div>
    );
}
