/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useId } from 'react';
import { Rocket } from 'lucide-react';

// Insignia giratoria con el rol. El texto va sobre un círculo SVG (nítido a
// cualquier tamaño y fácil de cambiar). Gira despacio; con movimiento
// reducido queda quieta.
const ROLE = 'FORWARD DEPLOYED ENGINEER · FULL STACK · ';
const RADIUS = 37;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function RoleBadge({ className = '' }) {
    const pathId = `badge-ring-${useId().replace(/:/g, '')}`;

    return (
        <div className={`relative grid place-items-center ${className}`} role="img" aria-label="Forward Deployed Engineer · Full Stack">
            <svg viewBox="0 0 100 100" className="role-badge-ring absolute inset-0 h-full w-full" aria-hidden="true">
                <defs>
                    <path
                        id={pathId}
                        d={`M 50,50 m -${RADIUS},0 a ${RADIUS},${RADIUS} 0 1,1 ${RADIUS * 2},0 a ${RADIUS},${RADIUS} 0 1,1 -${RADIUS * 2},0`}
                    />
                </defs>
                <text fill="#ffffff" fontSize="7.4" fontWeight="700" fontFamily="Montserrat, sans-serif">
                    <textPath href={`#${pathId}`} textLength={CIRCUMFERENCE - 1} lengthAdjust="spacing">
                        {ROLE}
                    </textPath>
                </text>
            </svg>
            <Rocket className="relative h-[34%] w-[34%] text-white" aria-hidden="true" />
        </div>
    );
}
