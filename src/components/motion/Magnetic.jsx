/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useRef, useState, useEffect } from 'react';
import { motion, useReducedMotion, useSpring } from 'framer-motion';

/**
 * Envuelve un botón o enlace para que se desplace un poco hacia el cursor
 * (efecto "magnético") y vuelva con un muelle al salir.
 * Solo con ratón y sin prefers-reduced-motion.
 */
export default function Magnetic({ children, strength = 0.3, className = '' }) {
    const ref = useRef(null);
    const reduceMotion = useReducedMotion();
    const [finePointer, setFinePointer] = useState(false);
    const spring = { stiffness: 220, damping: 16, mass: 0.4 };
    const x = useSpring(0, spring);
    const y = useSpring(0, spring);

    useEffect(() => {
        const query = window.matchMedia('(pointer: fine)');
        const update = () => setFinePointer(query.matches);
        update();
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);

    const enabled = finePointer && !reduceMotion;

    const onPointerMove = (event) => {
        if (!enabled || !ref.current) return;
        const box = ref.current.getBoundingClientRect();
        x.set((event.clientX - (box.left + box.width / 2)) * strength);
        y.set((event.clientY - (box.top + box.height / 2)) * strength);
    };
    const reset = () => {
        x.set(0);
        y.set(0);
    };

    return (
        <motion.span
            ref={ref}
            style={{ x, y }}
            onPointerMove={onPointerMove}
            onPointerLeave={reset}
            onBlur={reset}
            className={`inline-flex ${className}`}
        >
            {children}
        </motion.span>
    );
}
