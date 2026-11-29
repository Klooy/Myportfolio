/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useEffect, useRef, useState } from 'react';
import { createTilePortrait } from './tilePortraitEngine';

/**
 * Retrato formado por teselas (WebGL2).
 * - `src`: foto con fondo transparente.
 * - `catSrc`: segunda figura (con fondo transparente). Al hacer clic, las
 *   teselas viajan del retrato al gato y viceversa.
 * - `atlas`: imagen con capturas de proyectos; de ahí sale el color de cada tesela.
 * - `play`: cuando pasa a true, las teselas vuelan desde el aire hasta formar la cara.
 * - `scatterRef`: sección cuyo scroll dispersa las teselas.
 * Si el navegador no soporta WebGL2 se muestran las imágenes recortadas.
 */
export default function TilePortrait({
    src,
    catSrc,
    atlas,
    play = false,
    label,
    catLabel,
    scatterRef,
    className = '',
}) {
    const canvasRef = useRef(null);
    const engineRef = useRef(null);
    const [fallback, setFallback] = useState(false);
    const [cat, setCat] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const engine = createTilePortrait(canvas, {
            src,
            catSrc,
            atlas,
            scatterEl: scatterRef?.current ?? null,
            onFallback: () => setFallback(true),
        });
        engineRef.current = engine;
        return () => {
            engine.dispose();
            engineRef.current = null;
        };
    }, [src, catSrc, atlas, scatterRef]);

    useEffect(() => {
        if (play) engineRef.current?.play();
    }, [play, fallback]);

    const toggle = (event) => {
        if (fallback) {
            setCat((value) => !value);
            return;
        }
        const canvas = canvasRef.current;
        if (!canvas || !engineRef.current) return;
        // Con teclado (detail === 0) la onda sale del centro de la figura.
        let origin = null;
        if (event.detail > 0) {
            const box = canvas.getBoundingClientRect();
            origin = { x: event.clientX - box.left, y: event.clientY - box.top };
        }
        const next = engineRef.current.toggleCat(origin);
        if (typeof next === 'boolean') setCat(next);
    };

    const imgClass = 'absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 object-contain object-bottom transition-opacity duration-700';

    return (
        <div className={`relative ${className}`}>
            {fallback ? (
                <>
                    <img src={src} alt={label} className={`${imgClass} ${play && !cat ? 'opacity-100' : 'opacity-0'}`} />
                    {catSrc && (
                        <img src={catSrc} alt={catLabel} className={`${imgClass} h-[86%] ${play && cat ? 'opacity-100' : 'opacity-0'}`} />
                    )}
                </>
            ) : (
                <canvas ref={canvasRef} role="img" aria-label={cat ? catLabel : label} className="absolute inset-0 h-full w-full" />
            )}
            {catSrc && play && (
                <button
                    type="button"
                    onClick={toggle}
                    aria-pressed={cat}
                    aria-label={cat ? 'Volver al retrato' : 'Mostrar a Mishi, el gato'}
                    title={cat ? 'Volver al retrato' : '¿Y si haces clic?'}
                    className="absolute inset-0 cursor-pointer rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60a5fa]"
                />
            )}
        </div>
    );
}
