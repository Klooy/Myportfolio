/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { motion, useReducedMotion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { useMediaQuery } from './motion/useMediaQuery';

const EASE_OUT = [0.22, 1, 0.36, 1];
const DISTANCE = 40;

const animations = {
    fade: { initial: { opacity: 0 }, animate: { opacity: 1 } },
    slideUp: { initial: { opacity: 0, y: DISTANCE }, animate: { opacity: 1, y: 0 } },
    slideDown: { initial: { opacity: 0, y: -DISTANCE }, animate: { opacity: 1, y: 0 } },
    slideLeft: { initial: { opacity: 0, x: DISTANCE }, animate: { opacity: 1, x: 0 } },
    slideRight: { initial: { opacity: 0, x: -DISTANCE }, animate: { opacity: 1, x: 0 } },
    scale: { initial: { opacity: 0, scale: 0.94 }, animate: { opacity: 1, scale: 1 } },
    rotate: { initial: { opacity: 0, rotate: -6, scale: 0.96 }, animate: { opacity: 1, rotate: 0, scale: 1 } },
};

/**
 * Componente wrapper para animaciones de entrada al hacer scroll.
 * Se dispara una sola vez, un poco antes de que el elemento llegue a la
 * pantalla, con una curva de salida suave. Los retrasos se acortan a la mitad
 * para que las secuencias largas no hagan esperar. Respeta prefers-reduced-motion.
 * @param {'fade'|'slideUp'|'slideDown'|'slideLeft'|'slideRight'|'scale'|'rotate'} props.animation
 */
export default function ScrollReveal({
    children,
    animation = 'slideUp',
    delay = 0,
    duration = 0.8,
    className = '',
}) {
    const reduceMotion = useReducedMotion();
    const wide = useMediaQuery('(min-width: 768px)');
    const [ref, inView] = useInView({
        triggerOnce: true,
        threshold: 0.1,
        rootMargin: '0px 0px -10% 0px',
    });

    // En móvil, entrar desde un lado sacaría el elemento de la pantalla.
    const sideways = animation === 'slideLeft' || animation === 'slideRight';
    const selected = (sideways && !wide ? animations.slideUp : animations[animation]) || animations.slideUp;
    const initial = reduceMotion ? { opacity: 0 } : selected.initial;

    return (
        <motion.div
            ref={ref}
            initial={initial}
            animate={inView ? selected.animate : initial}
            transition={{ duration: reduceMotion ? 0.3 : duration, delay: reduceMotion ? 0 : delay * 0.5, ease: EASE_OUT }}
            className={className}
        >
            {children}
        </motion.div>
    );
}

/**
 * Componente para animar listas con efecto stagger (escalonado)
 */
export function ScrollRevealList({ children, staggerDelay = 0.1, animation = 'slideUp' }) {
    return (
        <div>
            {Array.isArray(children) ? (
                children.map((child, index) => (
                    <ScrollReveal key={index} animation={animation} delay={index * staggerDelay}>
                        {child}
                    </ScrollReveal>
                ))
            ) : (
                <ScrollReveal animation={animation}>{children}</ScrollReveal>
            )}
        </div>
    );
}
