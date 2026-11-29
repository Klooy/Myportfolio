/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */

// Cinta infinita de tecnologías: dos filas en sentidos opuestos. El contenido
// se duplica para que el bucle no tenga corte (la animación recorre el 50 %).
// Se pausa al pasar el ratón y, con movimiento reducido, queda como lista fija.

const ROWS = [
    {
        label: 'Frontend y lenguajes',
        duration: 48,
        items: [
            ['React', '#61dafb'],
            ['React Native', '#61dafb'],
            ['Next.js', '#9ca3af'],
            ['Vite', '#646cff'],
            ['Tailwind CSS', '#38bdf8'],
            ['JavaScript', '#f7df1e'],
            ['TypeScript', '#3178c6'],
            ['HTML', '#e34c26'],
            ['CSS', '#1572b6'],
            ['Vue', '#42b883'],
            ['C#', '#953dac'],
            ['Python', '#3776ab'],
            ['Java', '#f89820'],
            ['PHP', '#777bb4'],
        ],
    },
    {
        label: 'Backend, datos y herramientas',
        duration: 54,
        reverse: true,
        items: [
            ['Node.js', '#83cd29'],
            ['NestJS', '#e0234e'],
            ['ASP.NET MVC', '#512bd4'],
            ['.NET Core', '#512bd4'],
            ['SQL Server', '#cc2927'],
            ['PostgreSQL', '#336791'],
            ['Supabase', '#3ecf8e'],
            ['APIs REST', '#2563eb'],
            ['Power BI', '#f2c811'],
            ['Excel', '#217346'],
            ['Gemini AI', '#8e75f6'],
            ['Git', '#f1502f'],
            ['GitHub', '#9ca3af'],
        ],
    },
];

function Pill({ name, color, copy }) {
    return (
        <li
            data-copy={copy ? '' : undefined}
            className="mx-1.5 inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full border border-[#2563eb]/15 bg-white/70 px-4 py-2 text-sm font-medium text-[#1f2937] shadow-sm transition-colors duration-300 hover:border-[#2563eb]/40 dark:border-white/10 dark:bg-white/[0.04] dark:text-gray-200 dark:hover:border-white/25 dark:hover:bg-white/[0.08] md:px-5 md:py-2.5 md:text-base"
        >
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
            {name}
        </li>
    );
}

export default function TechMarquee({ className = '' }) {
    return (
        <div className={`flex flex-col gap-3 md:gap-4 ${className}`}>
            {ROWS.map((row) => (
                <div key={row.label} className="marquee overflow-hidden py-1">
                    <ul
                        aria-label={row.label}
                        className="marquee-track"
                        style={{
                            '--marquee-duration': `${row.duration}s`,
                            '--marquee-direction': row.reverse ? 'reverse' : 'normal',
                        }}
                    >
                        {row.items.map(([name, color]) => (
                            <Pill key={name} name={name} color={color} />
                        ))}
                        {/* Copia para el bucle continuo (oculta para lectores de pantalla) */}
                        {row.items.map(([name, color]) => (
                            <Pill key={`copia-${name}`} name={name} color={color} copy />
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}
