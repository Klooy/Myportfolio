/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useId, useMemo, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { ICON_COLS, LOGO_COLS, LOGO_ROWS, LOGO_TILES } from './pixelLogoTiles';

// Número pseudoaleatorio estable en [0, 1): cada tesela se dispersa siempre igual.
const noise = (n) => {
  const v = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return v - Math.floor(v);
};

// Cada tesela con su posición, su dispersión (en celdas) y su retraso: el logo se
// arma de izquierda a derecha, como se lee.
function buildTiles() {
  const tiles = [];
  for (let i = 0; i < LOGO_TILES.length; i += 3) {
    const [col, row, size] = LOGO_TILES.slice(i, i + 3);
    const angle = noise(i) * Math.PI * 2;
    const dist = 12 + noise(i + 1) * 26;
    tiles.push({
      key: i,
      x: col + (1 - size) / 2,
      y: row + (1 - size) / 2,
      size,
      icon: col < ICON_COLS,
      style: {
        '--dx': `${(Math.cos(angle) * dist).toFixed(1)}px`,
        '--dy': `${(Math.sin(angle) * dist * 0.6).toFixed(1)}px`,
        '--d': `${((col / LOGO_COLS) * 0.7 + noise(i + 2) * 0.25).toFixed(2)}s`,
      },
    });
  }
  return tiles;
}

// Logo MC Klooy.Dev hecho de teselas, como en el banner del perfil de GitHub: se
// arma al entrar en pantalla y, al tocarlo, se dispersa y se vuelve a armar.
export default function PixelLogo({ className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const [bursts, setBursts] = useState(0);
  const tiles = useMemo(buildTiles, []);
  const gradientId = `logo-${useId().replace(/:/g, '')}`;
  const stage = bursts ? 'is-burst' : inView ? 'is-in' : '';

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${LOGO_COLS} ${LOGO_ROWS}`}
      role="img"
      aria-label="Klooy.Dev"
      onClick={() => setBursts((n) => n + 1)}
      className={`pixel-logo cursor-pointer overflow-visible ${stage} ${className}`}
    >
      <defs>
        <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={ICON_COLS} y2="0">
          <stop offset="0" className="pixel-logo-stop-a" />
          <stop offset="1" className="pixel-logo-stop-b" />
        </linearGradient>
      </defs>
      {/* La clave cambia en cada toque: las teselas se montan de nuevo y repiten la animación. */}
      <g key={bursts}>
        {tiles.map((tile) => (
          <rect
            key={tile.key}
            x={tile.x}
            y={tile.y}
            width={tile.size}
            height={tile.size}
            fill={tile.icon ? `url(#${gradientId})` : 'currentColor'}
            style={tile.style}
          />
        ))}
      </g>
    </svg>
  );
}
