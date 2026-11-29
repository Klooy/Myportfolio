import { Code2, GraduationCap, FolderCode, Rocket } from "lucide-react";
import ScrollReveal from './ScrollReveal';
import ParallaxBackground from './ParallaxBackground';
import SectionHeading from './motion/SectionHeading';
import ScrollWords from './motion/ScrollWords';
import Parallax from './motion/Parallax';
import Magnetic from './motion/Magnetic';
import TechMarquee from './TechMarquee';
import RoleBadge from './RoleBadge';

const HIGHLIGHT = 'font-semibold text-[#1f2937] dark:text-white';
const BRAND = 'font-bold text-[#2563eb] dark:text-[#60a5fa]';

// Texto de presentación: se ilumina palabra a palabra al hacer scroll.
const INTRO = [
  { text: 'Soy' },
  { text: 'Michael Felipe Corrales Flórez,', className: BRAND },
  { text: 'Ingeniero de Sistemas', className: HIGHLIGHT },
  { text: 'enfocado en' },
  { text: 'Forward Deployed Engineering:', className: BRAND },
  { text: 'entiendo el problema junto al negocio, construyo la solución completa y la llevo a producción. En 2026 puse en línea' },
  { text: 'URBMAN,', className: HIGHLIGHT },
  { text: 'un e-commerce con pagos a crédito en línea; construí' },
  { text: 'Merkapital,', className: HIGHLIGHT },
  { text: 'un punto de venta SaaS multi-negocio, y' },
  { text: 'NEO,', className: HIGHLIGHT },
  { text: 'un asistente de escritorio que conversa por voz con IA. Trabajo con' },
  { text: 'React, TypeScript, Node.js, PostgreSQL, Supabase y Python,', className: HIGHLIGHT },
  { text: 'además de' },
  { text: 'C#, ASP.NET y SQL Server.', className: HIGHLIGHT },
];

export default function About() {
  const data = [
    {
      name: "Enfoque",
      icon: <Rocket className="w-7 h-7 text-[#2563eb]" />,
      description: "Forward Deployed Engineering: del problema del cliente a una solución en producción.",
    },
    {
      name: "Lenguajes",
      icon: <Code2 className="w-7 h-7 text-[#2563eb]" />,
      description: "TypeScript, JavaScript, Python, C#, SQL, Java y PHP.",
    },
    {
      name: "Educación",
      icon: <GraduationCap className="w-7 h-7 text-[#2563eb]" />,
      description:
        "Ingeniero de Sistemas - Universidad de Pamplona. Diplomados en Minería de Datos y Protección de Datos.",
    },
    {
      name: "Proyectos",
      icon: <FolderCode className="w-7 h-7 text-[#2563eb]" />,
      description:
        "URBMAN, Merkapital (KashApp), NEO, Pasarela Store, CaféGest y más.",
    },
  ];

  return (
    <ParallaxBackground>
      <div
        id="about"
        className="w-full overflow-x-clip px-[6%] md:px-[8%] xl:px-[12%] py-20 scroll-mt-20 text-[#1f2937] dark:text-white font-montserrat relative"
      >

        <SectionHeading eyebrow="Introducción" title="Sobre mí" className="mb-16 text-[#1f2937] dark:text-white" />

        <div className="mx-auto flex w-full max-w-6xl flex-col lg:flex-row items-center gap-16 lg:gap-20 my-12 lg:my-16">
          {/* Imagen de perfil mejorada */}
          <ScrollReveal animation="slideRight" delay={0.3}>
            <Parallax amount={30} className="max-w-max mx-auto">
            <div className="max-w-max mx-auto relative">
              <div className="absolute inset-0 bg-gradient-to-r from-[#2563eb] to-[#60a5fa] rounded-3xl blur-2xl opacity-40"></div>
              <img
                src="./assets/user-image.webp"
                alt="Michael Felipe Corrales Flórez"
                width="640"
                height="960"
                loading="lazy"
                decoding="async"
                className="relative w-56 sm:w-72 md:w-80 h-auto rounded-3xl max-w-none border-4 border-white dark:border-[#1f2937] shadow-2xl"
              />

              <div className="bg-gradient-to-br from-[#2563eb] to-[#1d4ed8] w-1/2 aspect-square absolute right-0 bottom-0 rounded-full translate-x-1/4 translate-y-1/3 shadow-2xl border-4 border-white">
                <RoleBadge className="h-full w-full" />
              </div>
            </div>
            </Parallax>
          </ScrollReveal>

          {/* Descripción mejorada */}
          <div className="flex-1">
            <ScrollWords
              segments={INTRO}
              className="mb-10 max-w-2xl text-lg sm:text-xl text-[#1f2937] dark:text-gray-100 leading-relaxed"
            />

            {/* Botón descargar CV */}
            <ScrollReveal animation="scale" delay={0.5}>
              <Magnetic strength={0.25}>
              <a
                href="./assets/CV_MFCF.pdf"
                download="CV_Michael_Felipe_Corrales.pdf"
                className="group relative inline-flex items-center gap-2 px-8 py-4 mb-10 bg-gradient-to-r from-[#2563eb] via-[#1d4ed8] to-[#2563eb] text-white font-bold text-lg rounded-xl hover:shadow-2xl hover:shadow-[#2563eb]/60 transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 animate-pulse hover:animate-none overflow-hidden"
              >
                {/* Efecto de brillo animado */}
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></span>

                <svg className="w-6 h-6 group-hover:animate-bounce relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2v16m0 0l-4-4m4 4l4-4M2 20h20" />
                </svg>
                <span className="relative z-10">Descargar CV</span>

                {/* Brillo de fondo */}
                <span className="absolute inset-0 rounded-xl bg-[#2563eb] blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></span>
              </a>
              </Magnetic>
            </ScrollReveal>

            {/* Secciones de información mejoradas */}
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-2xl mb-10">
              {data.map((item, index) => (
                <ScrollReveal key={item.name} animation="slideUp" delay={0.6 + index * 0.1}>
                  <li
                    className="group bg-gradient-to-br from-[#f0f9ff] to-[#eff6ff] dark:from-[#0f172a] dark:to-[#1e3a8a] border-2 border-[#2563eb]/20 dark:border-[#60a5fa]/30 rounded-2xl p-6 cursor-pointer hover:shadow-xl hover:border-[#2563eb]/50 dark:hover:border-[#60a5fa]/50 hover:-translate-y-2 transition-all duration-500"
                  >
                    <div className="text-3xl mb-3 group-hover:scale-110 transition">
                      {item.icon}
                    </div>
                    <h3 className="mb-2 font-bold text-[#2563eb] dark:text-[#60a5fa] text-lg">
                      {item.name}
                    </h3>
                    <p className="text-gray-600 text-sm dark:text-white/80 leading-relaxed">
                      {item.description}
                    </p>
                  </li>
                </ScrollReveal>
              ))}
            </ul>

          </div>
        </div>

        {/* Cinta de tecnologías a todo el ancho de la pantalla */}
        <div className="relative left-1/2 mt-8 w-screen -translate-x-1/2">
          <ScrollReveal animation="fade">
            <p className="mb-5 text-center text-xs font-semibold uppercase tracking-[0.3em] text-[#2563eb] dark:text-[#60a5fa] sm:text-sm">
              Tecnologías con las que trabajo
            </p>
          </ScrollReveal>
          <TechMarquee />
        </div>
      </div>
    </ParallaxBackground>
  );
}
