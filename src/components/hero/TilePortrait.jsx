/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useEffect, useRef, useState } from 'react';
import { createTilePortrait } from './tilePortraitEngine';

/**
 * Retrato formado por teselas (WebGL2).
 * - `src`: foto con fondo transparente.
 * - `atlas`: imagen con capturas de proyectos; de ahí sale el color de cada tesela.
 * - `play`: cuando pasa a true, las teselas vuelan desde el aire hasta formar la cara.
 * - `scatterRef`: sección cuyo scroll dispersa las teselas.
 * Si el navegador no soporta WebGL2 se muestra la foto recortada.
 */
export default function TilePortrait({ src, atlas, play = false, label, scatterRef, className = '' }) {
    const canvasRef = useRef(null);
    const engineRef = useRef(null);
    const [fallback, setFallback] = useState(false);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return undefined;
        const engine = createTilePortrait(canvas, {
            src,
            atlas,
            scatterEl: scatterRef?.current ?? null,
            onFallback: () => setFallback(true),
        });
        engineRef.current = engine;
        return () => {
            engine.dispose();
            engineRef.current = null;
        };
    }, [src, atlas, scatterRef]);

    useEffect(() => {
        if (play) engineRef.current?.play();
    }, [play, fallback]);

    return (
        <div className={`relative ${className}`}>
            {fallback ? (
                <img
                    src={src}
                    alt={label}
                    className={`absolute bottom-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 object-contain object-bottom transition-opacity duration-700 ${play ? 'opacity-100' : 'opacity-0'}`}
                />
            ) : (
                <canvas ref={canvasRef} role="img" aria-label={label} className="absolute inset-0 h-full w-full" />
            )}
        </div>
    );
}
