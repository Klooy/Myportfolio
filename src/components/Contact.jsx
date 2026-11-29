import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Send, CheckCircle, AlertCircle, Mail, Linkedin, Github, Instagram, ArrowUpRight } from 'lucide-react';
import ScrollReveal from './ScrollReveal';
import ParallaxBackground from './ParallaxBackground';
import SectionHeading from './motion/SectionHeading';
import Magnetic from './motion/Magnetic';
import { EASE_OUT, VIEWPORT_ONCE } from './motion/constants';

const CHANNELS = [
  { label: 'Correo', value: 'mfcorrales26@gmail.com', href: 'mailto:mfcorrales26@gmail.com', icon: Mail },
  { label: 'LinkedIn', value: 'in/mfcorrales', href: 'https://www.linkedin.com/in/mfcorrales/', icon: Linkedin },
  { label: 'GitHub', value: 'github.com/Klooy', href: 'https://github.com/Klooy', icon: Github },
  { label: 'Instagram', value: '@mc_klooy', href: 'https://www.instagram.com/mc_klooy/', icon: Instagram },
];

// Panel con los canales directos: cada fila sube desde detrás de una máscara
// y al pasar el ratón se ilumina y aparece una flecha.
function ContactPanel() {
  const reduceMotion = useReducedMotion();
  const group = {
    hidden: {},
    show: { transition: { staggerChildren: reduceMotion ? 0 : 0.08, delayChildren: reduceMotion ? 0 : 0.2 } },
  };
  const row = {
    hidden: { y: reduceMotion ? '0%' : '105%', opacity: 0 },
    show: { y: '0%', opacity: 1, transition: { duration: reduceMotion ? 0 : 0.85, ease: EASE_OUT } },
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: reduceMotion ? 0 : 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT_ONCE}
      transition={{ duration: reduceMotion ? 0 : 1, ease: EASE_OUT }}
      className="self-start overflow-hidden rounded-3xl border border-black/5 bg-white/70 shadow-xl backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04]"
    >
      <div className="border-b border-black/5 px-6 py-5 dark:border-white/10 md:px-8">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#2563eb] dark:text-[#60a5fa]">Contacto directo</p>
        <p className="mt-2 text-sm text-[#1f2937]/70 dark:text-gray-400">Escríbeme por el canal que prefieras.</p>
      </div>
      <motion.ul
        variants={group}
        initial="hidden"
        whileInView="show"
        viewport={VIEWPORT_ONCE}
        className="divide-y divide-black/5 dark:divide-white/10"
      >
        {CHANNELS.map(({ label, value, href, icon: Icon }) => {
          const external = href.startsWith('http');
          return (
            <li key={label}>
              <a
                href={href}
                target={external ? '_blank' : undefined}
                rel={external ? 'noopener noreferrer' : undefined}
                className="group/row flex items-center justify-between gap-4 overflow-hidden px-6 py-5 transition-colors duration-500 hover:bg-[#2563eb]/[0.06] focus-visible:bg-[#2563eb]/[0.06] focus-visible:outline-none md:px-8"
              >
                <motion.span variants={row} className="flex min-w-0 items-center gap-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#2563eb]/10 text-[#2563eb] dark:bg-[#60a5fa]/10 dark:text-[#60a5fa]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-[0.24em] text-[#1f2937]/70 dark:text-gray-300">{label}</span>
                    <span className="block truncate text-base text-[#1f2937] transition-colors dark:text-white/85 dark:group-hover/row:text-white md:text-lg">{value}</span>
                  </span>
                </motion.span>
                <ArrowUpRight className="h-5 w-5 shrink-0 -translate-x-2 text-[#2563eb] opacity-0 transition-all duration-500 group-hover/row:translate-x-0 group-hover/row:opacity-100 dark:text-[#60a5fa]" />
              </a>
            </li>
          );
        })}
      </motion.ul>
    </motion.div>
  );
}

export default function Contact() {
  const [result, setResult] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setResult("Enviando...");
    setIsSuccess(false);
    setIsError(false);

    const formData = new FormData(event.target);
    formData.append("access_key", "4f340e12-d80c-451b-849c-0da667db241e");

    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: formData
      }).then((res) => res.json());

      if (res.success) {
        console.log("Éxito", res);
        setResult("¡Mensaje enviado con éxito! Te responderé pronto.");
        setIsSuccess(true);
        event.target.reset();
      } else {
        console.log("Error", res);
        setResult("Hubo un error al enviar el mensaje. Intenta de nuevo.");
        setIsError(true);
      }
    } catch (error) {
      setResult("Error de conexión. Verifica tu internet e intenta de nuevo.");
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ParallaxBackground>
      <div id="contact" className="w-full overflow-x-clip px-[6%] md:px-[8%] xl:px-[12%] py-20 scroll-mt-20 text-[#1f2937] dark:text-white font-montserrat relative">

        <SectionHeading eyebrow="Contáctame" title="Ponte en contacto" className="mb-16 max-w-3xl">
          <p className="text-center max-w-2xl mx-auto text-[#1f2937]/80 dark:text-gray-300 text-lg">
            ¿Tienes un proyecto en mente? Me encantaría colaborar contigo. Déjame un mensaje y te responderé lo antes posible.
          </p>
        </SectionHeading>

        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
        <ContactPanel />

        <ScrollReveal animation="slideUp" delay={0.3}>
          <form onSubmit={onSubmit} className="w-full">
            <input type="hidden" name="subject" value="Nuevo envío de formulario" />

            <div className="grid grid-cols-auto gap-6 mb-8">
              <motion.input
                type="text"
                placeholder="Tu nombre"
                className="flex-1 px-4 py-3 focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] dark:focus:ring-[#60a5fa] dark:focus:border-[#60a5fa] outline-none border-2 border-gray-200 dark:border-[#60a5fa]/30 rounded-xl bg-white dark:bg-white/5 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all duration-300"
                required
                name="name"
                whileFocus={{ scale: 1.02 }}
              />
              <motion.input
                type="email"
                placeholder="tu@correo.com"
                className="flex-1 px-4 py-3 focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] dark:focus:ring-[#60a5fa] dark:focus:border-[#60a5fa] outline-none border-2 border-gray-200 dark:border-[#60a5fa]/30 rounded-xl bg-white dark:bg-white/5 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 transition-all duration-300"
                required
                name="email"
                whileFocus={{ scale: 1.02 }}
              />
            </div>

            <motion.textarea
              rows="6"
              placeholder="Cuéntame sobre tu proyecto o pregunta..."
              className="w-full px-4 py-3 focus:ring-2 focus:ring-[#2563eb] focus:border-[#2563eb] dark:focus:ring-[#60a5fa] dark:focus:border-[#60a5fa] outline-none border-2 border-gray-200 dark:border-[#60a5fa]/30 rounded-xl bg-white dark:bg-white/5 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 mb-6 transition-all duration-300 resize-none"
              required
              name="message"
              whileFocus={{ scale: 1.01 }}
            ></motion.textarea>

            <div className="flex justify-center lg:justify-start">
              <Magnetic strength={0.25}>
              <motion.button
                type='submit'
                className="group relative py-3 px-10 flex items-center justify-center gap-2 bg-gradient-to-r from-[#2563eb] to-[#1d4ed8] text-white font-bold rounded-full hover:shadow-2xl hover:shadow-[#2563eb]/50 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
                disabled={isLoading}
                whileHover={{ scale: isLoading ? 1 : 1.05 }}
                whileTap={{ scale: isLoading ? 1 : 0.95 }}
              >
                {/* Efecto de brillo */}
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700"></span>

                {isLoading ? (
                  <>
                    <motion.div
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    />
                    <span className="relative z-10">Enviando...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5 relative z-10" />
                    <span className="relative z-10">Enviar mensaje</span>
                  </>
                )}
              </motion.button>
              </Magnetic>
            </div>

            {/* Mensaje de resultado con animación */}
            {result && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-6 p-4 rounded-xl flex items-center gap-3 ${isSuccess
                    ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-500/30 text-green-700 dark:text-green-400'
                    : isError
                      ? 'bg-red-50 dark:bg-red-900/20 border-2 border-red-500/30 text-red-700 dark:text-red-400'
                      : 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-500/30 text-blue-700 dark:text-blue-400'
                  }`}
              >
                {isSuccess && <CheckCircle className="w-6 h-6 flex-shrink-0" />}
                {isError && <AlertCircle className="w-6 h-6 flex-shrink-0" />}
                <p className='font-semibold'>{result}</p>
              </motion.div>
            )}
          </form>
        </ScrollReveal>
        </div>
      </div>
    </ParallaxBackground>
  );
}
