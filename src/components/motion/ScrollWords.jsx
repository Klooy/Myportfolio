/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useEffect, useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';

/**
 * Párrafo que se va "encendiendo" palabra a palabra mientras se hace scroll.
 * `segments`: lista de { text, className? }. Cada palabra recibe su índice
 * (--i) y el contenedor un único valor de progreso (--p); el CSS calcula la
 * opacidad de cada palabra, así solo se escribe un estilo por fotograma.
 */
export default function ScrollWords({ segments, as: Tag = 'p', className = '' }) {
    const ref = useRef(null);
    const reduceMotion = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] });

    let index = 0;
    const words = segments.flatMap((segment, s) =>
        segment.text
            .split(/\s+/)
            .filter(Boolean)
            .map((word, w) => ({ word, i: index++, key: `${s}-${w}`, className: segment.className }))
    );
    const total = words.length;

    const paint = (progress) => {
        ref.current?.style.setProperty('--p', (progress * (total + 2)).toFixed(2));
    };

    useMotionValueEvent(scrollYProgress, 'change', (v) => {
        if (!reduceMotion) paint(v);
    });

    useEffect(() => {
        // Con movimiento reducido el texto se muestra completo.
        paint(reduceMotion ? 1 : scrollYProgress.get());
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [reduceMotion, total]);

    return (
        <Tag ref={ref} className={`scroll-words ${className}`}>
            {words.map(({ word, i, key, className: wordClass }) => (
                <span key={key}>
                    <span className={`scroll-word ${wordClass ?? ''}`} style={{ '--i': i }}>
                        {word}
                    </span>{' '}
                </span>
            ))}
        </Tag>
    );
}
