/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import ParallaxBackground from './ParallaxBackground';
import TilePortrait from './hero/TilePortrait';
import Magnetic from './motion/Magnetic';

const PORTRAIT_LABEL =
    'Retrato de Michael Felipe Corrales Flórez formado por teselas con fragmentos de capturas de sus proyectos';
const CAT_LABEL = 'Mishi, un gato negro con gafas y una copa de vino, formado por las mismas teselas';

const EASE = [0.22, 1, 0.36, 1];

export default function Header({ ready = true }) {
    const sectionRef = useRef(null);
    const reduceMotion = useReducedMotion();

    const container = {
        hidden: {},
        show: { transition: { staggerChildren: reduceMotion ? 0 : 0.12, delayChildren: reduceMotion ? 0 : 0.25 } },
    };
    const item = {
        hidden: { opacity: 0, y: 28 },
        show: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.7, ease: EASE } },
    };
    // El título sube desde detrás de una máscara (el h1 recorta con overflow-hidden).
    const titleLine = {
        hidden: { y: '105%' },
        show: { y: '0%', transition: { duration: reduceMotion ? 0 : 0.9, ease: EASE } },
    };

    return (
        <ParallaxBackground className="w-full">
            <section id="top" ref={sectionRef} className="relative w-full overflow-hidden lg:min-h-[100svh]">
                <div className="mx-auto grid w-11/12 max-w-7xl grid-cols-1 lg:min-h-[100svh] lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10">
                    {/* Texto */}
                    <motion.div
                        variants={container}
                        initial="hidden"
                        animate={ready ? 'show' : 'hidden'}
                        className="order-2 flex min-w-0 flex-col items-center gap-5 pb-16 text-center sm:gap-6 sm:pb-20 font-montserrat text-[#1f2937] dark:text-white lg:order-1 lg:items-start lg:justify-center lg:pb-0 lg:pt-24 lg:text-left"
                    >
                        <motion.h3
                            variants={item}
                            className="text-balance text-xl font-semibold text-[#2563eb] dark:text-[#60a5fa] md:text-2xl"
                        >
                            ¡Hola! Soy Michael Felipe Corrales Flórez
                            <img src="./assets/hand-icon.png" alt="mano saludando" className="mb-1 ml-2 inline-block w-6 animate-bounce align-bottom" />
                        </motion.h3>

                        <h1 className="w-full overflow-hidden pb-2 text-[clamp(1.85rem,8.4vw,2.25rem)] font-bold leading-tight sm:text-5xl lg:text-5xl xl:text-6xl">
                            <motion.span
                                variants={titleLine}
                                className="animate-gradient block text-balance bg-gradient-to-r from-[#2563eb] via-[#1f2937] to-[#2563eb] bg-[length:200%_auto] bg-clip-text text-transparent dark:from-[#60a5fa] dark:via-white dark:to-[#60a5fa]"
                            >
                                {/* En escritorio, una frase por línea; en móvil el texto se reparte solo */}
                                <span className="lg:block">Ingeniero Full Stack &amp; </span>
                                <span className="lg:block">Forward Deployed Engineer</span>
                            </motion.span>
                        </h1>

                        <motion.p
                            variants={item}
                            className="mx-auto max-w-2xl text-base leading-relaxed text-[#1f2937]/80 dark:text-gray-300 sm:text-lg lg:mx-0"
                        >
                            Llevo software a producción de punta a punta, junto al negocio: un e-commerce con pagos a crédito en línea, un punto de venta SaaS multi-negocio y asistentes con IA. Trabajo con React, TypeScript, Node.js, PostgreSQL, Supabase y Python.
                        </motion.p>

                        <motion.div variants={item} className="mt-2 flex w-full max-w-sm flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-4 lg:justify-start">
                            <Magnetic strength={0.25} className="w-full sm:w-auto">
                            <motion.a
                                href="#contact"
                                className="group flex w-full transform items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-8 py-3 font-semibold sm:w-auto lg:px-6 text-white transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-[#2563eb]/50"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                Contáctame
                                <svg className="h-4 w-4 transition group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </motion.a>
                            </Magnetic>

                            <Magnetic strength={0.25} className="w-full sm:w-auto">
                            <motion.a
                                href="./assets/CV_MFCF.pdf"
                                download="CV_Michael_Felipe_Corrales.pdf"
                                className="group relative flex w-full transform items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] px-8 py-3 font-bold sm:w-auto lg:px-6 text-white transition-all duration-300 hover:scale-110 hover:from-[#1d4ed8] hover:to-[#2563eb] hover:shadow-2xl hover:shadow-[#2563eb]/50"
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.95 }}
                                animate={{
                                    boxShadow: [
                                        '0 0 0 0 rgba(37, 99, 235, 0)',
                                        '0 0 0 10px rgba(37, 99, 235, 0.1)',
                                        '0 0 0 0 rgba(37, 99, 235, 0)',
                                    ],
                                }}
                                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                            >
                                {/* Efecto de brillo */}
                                <span className="absolute inset-0 translate-x-[-200%] bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-[200%]"></span>

                                <svg className="relative z-10 h-5 w-5 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 2v16m0 0l-4-4m4 4l4-4M2 20h20" />
                                </svg>
                                <span className="relative z-10">Descargar CV</span>
                            </motion.a>
                            </Magnetic>

                            <Magnetic strength={0.25} className="w-full sm:w-auto">
                            <motion.a
                                href="#work"
                                className="group flex w-full transform items-center justify-center gap-2 rounded-full border-2 border-[#2563eb] px-8 py-3 font-semibold sm:w-auto lg:px-6 text-[#2563eb] transition-all duration-300 hover:scale-105 hover:bg-[#2563eb]/10 dark:border-[#60a5fa] dark:text-[#60a5fa] dark:hover:bg-[#60a5fa]/10"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                            >
                                Ver proyectos
                                <svg className="h-4 w-4 transition group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </motion.a>
                            </Magnetic>
                        </motion.div>
                    </motion.div>

                    {/* Retrato de teselas: apoyado en el borde inferior del héroe */}
                    <div className="relative order-1 mt-20 h-[44svh] min-h-[280px] [-webkit-mask-image:linear-gradient(to_bottom,black_80%,transparent)] [mask-image:linear-gradient(to_bottom,black_80%,transparent)] sm:h-[60svh] lg:order-2 lg:mt-0 lg:h-auto lg:min-h-0 lg:pt-20 lg:[-webkit-mask-image:linear-gradient(to_bottom,black_88%,transparent)] lg:[mask-image:linear-gradient(to_bottom,black_88%,transparent)]">
                        <TilePortrait
                            src="./assets/hero-portrait.webp"
                            catSrc="./assets/hero-cat.webp"
                            atlas="./assets/hero-atlas.webp"
                            play={ready}
                            scatterRef={sectionRef}
                            label={PORTRAIT_LABEL}
                            catLabel={CAT_LABEL}
                            className="h-full w-full"
                        />
                    </div>
                </div>

                {/* CSS para gradiente animado */}
                <style>{`
                    @keyframes gradient {
                        0% { background-position: 0% 50%; }
                        50% { background-position: 100% 50%; }
                        100% { background-position: 0% 50%; }
                    }

                    .animate-gradient {
                        animation: gradient 8s ease infinite;
                    }
                `}</style>
            </section>
        </ParallaxBackground>
    );
}
