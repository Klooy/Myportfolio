/* eslint-disable react/prop-types -- el proyecto no usa PropTypes */
import { useEffect, useRef } from 'react';
import { markIntroSeen } from './introGate';

// Intro: un punto cae, rebota sobre cada letra de "Klooy" mientras van
// apareciendo y aterriza como el punto de ".Dev". Después todo el telón se
// cierra sobre ese punto y deja ver la página.
//
// Toda la animación es una función del tiempo: render(t) calcula la posición
// y la deformación de cada pieza. Saltar la intro = mover t al final.

const BRAND = 'Klooy';
const TLD = 'Dev';
const CHARS = [...BRAND, '.', ...TLD];
const PERIOD_INDEX = BRAND.length;

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const easeOutBack = (x, s = 1.70158) => 1 + (s + 1) * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2);

const CONTACT = 0.065; // tiempo que el punto pasa apoyado en cada letra
const LETTER_LEAD = 0.17; // la letra empieza a crecer antes de que llegue el punto
const RING_LIFE = 0.5;
const DEV_STAGGER = 0.07;
const DEV_DURATION = 0.45;
const HOLD = 0.35;
const EXIT_DURATION = 0.75;
const MAX_FALL = 0.42; // la primera caída nunca tarda más que esto

// Espera a que la fuente de la marca esté cargada (con límite de tiempo), para
// medir las letras con su forma definitiva.
function waitForFont(spec = '800 1em Montserrat', limit = 1500) {
    return new Promise((resolve) => {
        const fonts = document.fonts;
        if (!fonts) {
            resolve();
            return;
        }
        const deadline = performance.now() + limit;
        const declared = () => [...fonts].some((f) => f.family.replace(/["']/g, '') === 'Montserrat');
        const attempt = () => {
            if (performance.now() > deadline) {
                resolve();
                return;
            }
            // La hoja de Google Fonts puede no haber llegado todavía.
            if (!declared()) {
                setTimeout(attempt, 50);
                return;
            }
            fonts.load(spec).then(() => resolve(), () => resolve());
        };
        attempt();
    });
}

// Mide dónde está realmente la tinta de cada letra (no la caja del <span>).
function measure(word, glyphs, probe) {
    const style = getComputedStyle(word);
    const fs = parseFloat(style.fontSize) || 100;
    const baseline = probe.getBoundingClientRect().top;
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;

    const info = glyphs.map((el, i) => {
        const box = el.getBoundingClientRect();
        const m = ctx.measureText(CHARS[i]);
        const hasInk = Number.isFinite(m.actualBoundingBoxAscent);
        const left = hasInk ? box.left - m.actualBoundingBoxLeft : box.left;
        const right = hasInk ? box.left + m.actualBoundingBoxRight : box.right;
        const ascent = hasInk ? m.actualBoundingBoxAscent : (baseline - box.top) * 0.75;
        return { box, cx: (left + right) / 2, top: baseline - ascent, inkWidth: right - left, ascent };
    });

    const period = info[PERIOD_INDEX];
    const periodR = Math.max(fs * 0.04, Math.min(period.inkWidth, period.ascent) / 2);
    return { fs, baseline, info, period: { x: period.cx, y: baseline - periodR, r: periodR } };
}

// Construye el plan: saltos parabólicos con gravedad constante entre letras.
function buildPlan(m) {
    const g = 42 * m.fs; // gravedad en px/s²
    const R = m.fs * 0.085; // radio del punto en vuelo
    const hops = [];
    const impacts = [];
    let t = 0.15;

    const hop = (x0, y0, x1, y1, lift) => {
        const apex = Math.min(y0, y1) - lift;
        const tUp = Math.sqrt((2 * (y0 - apex)) / g);
        const tDown = Math.sqrt((2 * (y1 - apex)) / g);
        hops.push({ t0: t, t1: t + tUp + tDown, x0, y0, x1, y1, apex, tUp });
        t += tUp + tDown;
    };

    // Caída inicial desde fuera de la pantalla hasta la "K".
    const first = m.info[0];
    const y0 = first.top - R;
    const startY = -R * 3;
    const gFall = Math.max(g, (2 * (y0 - startY)) / (MAX_FALL * MAX_FALL));
    const tFall = Math.sqrt((2 * (y0 - startY)) / gFall);
    hops.push({ t0: t, t1: t + tFall, x0: first.cx, y0: startY, x1: first.cx, y1: y0, apex: startY, tUp: 0, g: gFall });
    t += tFall;
    impacts.push({ t, x: first.cx, y: first.top, letter: 0 });

    for (let i = 1; i < BRAND.length; i++) {
        t += CONTACT;
        const a = m.info[i - 1];
        const b = m.info[i];
        hop(a.cx, a.top - R, b.cx, b.top - R, m.fs * 0.42);
        impacts.push({ t, x: b.cx, y: b.top, letter: i });
    }

    // Último salto: baja al renglón y se convierte en el punto de ".Dev".
    t += CONTACT;
    const last = m.info[BRAND.length - 1];
    hop(last.cx, last.top - R, m.period.x, m.baseline - R, m.fs * 0.5);
    impacts.push({ t, x: m.period.x, y: m.baseline, letter: -1 });
    const tLand = t;
    const devStart = tLand + 0.08;
    const tEnd = devStart + DEV_STAGGER * (TLD.length - 1) + DEV_DURATION + HOLD;

    return { g, R, hops, impacts, tLand, devStart, tEnd, tDone: tEnd + EXIT_DURATION };
}

function dotState(p, m, t) {
    const hop = p.hops.find((h) => t >= h.t0 && t < h.t1);
    if (hop) {
        const u = t - hop.t0;
        const T = hop.t1 - hop.t0;
        const g = hop.g ?? p.g;
        let y;
        let vy;
        if (u < hop.tUp) {
            const v0 = g * hop.tUp;
            y = hop.y0 - (v0 * u - 0.5 * g * u * u);
            vy = -(v0 - g * u);
        } else {
            const d = u - hop.tUp;
            y = hop.apex + 0.5 * g * d * d;
            vy = g * d;
        }
        const vx = (hop.x1 - hop.x0) / T;
        // Estirado en la dirección del movimiento (más rápido = más largo).
        const stretch = 1 + 0.4 * clamp01(Math.hypot(vx, vy) / (18 * m.fs));
        return {
            x: lerp(hop.x0, hop.x1, u / T),
            y,
            angle: Math.atan2(-vx, vy),
            sx: 1 / Math.sqrt(stretch),
            sy: stretch,
            r: p.R,
            visible: true,
        };
    }

    if (t < p.hops[0].t0) return { visible: false };

    // Apoyado tras un impacto: aplastado contra la superficie.
    let last = p.impacts[0];
    for (const imp of p.impacts) if (imp.t <= t) last = imp;
    const v = t - last.t;
    const landed = last.letter === -1;
    let r = p.R;
    let squash = v < CONTACT ? Math.sin((Math.PI * v) / CONTACT) : 0;
    if (landed) {
        // Se encoge hasta el tamaño exacto del punto tipográfico.
        r = lerp(p.R, m.period.r, easeOutBack(clamp01(v / 0.22), 2.2));
        squash = v < 0.16 ? Math.sin((Math.PI * v) / 0.16) * 0.9 : 0;
    }
    const sy = 1 - 0.38 * squash;
    const sx = 1 + 0.5 * squash;
    return { x: last.x, y: last.y - r * sy, angle: 0, sx, sy, r, visible: true };
}

function letterState(p, i, t) {
    const hit = p.impacts[i].t;
    const u = t - (hit - LETTER_LEAD);
    if (u <= 0) return { sx: 0.6, sy: 0, o: 0 };
    let sy = easeOutBack(clamp01(u / 0.2), 2.4);
    const v = t - hit;
    // Al recibir el punto la letra se comprime y rebota como un muelle.
    if (v > 0) sy -= 0.16 * Math.sin(v * 24) * Math.exp(-v * 7);
    const sx = sy < 0.5 ? lerp(0.6, 1.25, sy / 0.5) : 1 + (1 - sy) * 0.45;
    return { sx, sy: Math.max(0, sy), o: clamp01(u / 0.06) };
}

function devState(p, m, j, t) {
    const start = p.devStart + j * DEV_STAGGER;
    if (t < start) return null;
    const k = clamp01((t - start) / DEV_DURATION);
    const e = easeOutBack(k, 1.6);
    const target = m.info[PERIOD_INDEX + 1 + j].cx;
    return { dx: (m.period.x - target) * (1 - e), s: 0.25 + 0.75 * e, rot: (1 - e) * -14, o: clamp01(k * 3) };
}

export default function Intro({ onReveal, onFinish }) {
    const stageRef = useRef(null);
    const wordRef = useRef(null);
    const probeRef = useRef(null);
    const dotRef = useRef(null);
    const glyphRefs = useRef([]);
    const ringRefs = useRef([]);
    const skipRef = useRef(() => {});
    const callbacks = useRef({ onReveal, onFinish });
    callbacks.current = { onReveal, onFinish };

    useEffect(() => {
        const stage = stageRef.current;
        const word = wordRef.current;
        const dot = dotRef.current;
        const glyphs = glyphRefs.current;
        const rings = ringRefs.current;
        const html = document.documentElement;

        // Bloquea el scroll mientras dura la intro.
        window.scrollTo(0, 0);
        const prevOverflow = html.style.overflow;
        html.style.overflow = 'hidden';
        document.body.style.overflow = 'hidden';

        let raf = 0;
        let clock = 0;
        let last = 0;
        let plan = null;
        let metrics = null;
        let revealed = false;
        let finished = false;
        let cancelled = false;

        const finish = () => {
            if (finished) return;
            finished = true;
            markIntroSeen();
            callbacks.current.onFinish?.();
        };

        const reveal = () => {
            if (revealed) return;
            revealed = true;
            callbacks.current.onReveal?.();
        };

        const render = (t) => {
            const m = metrics;
            const p = plan;

            for (let i = 0; i < BRAND.length; i++) {
                const s = letterState(p, i, t);
                glyphs[i].style.opacity = s.o;
                glyphs[i].style.transform = `scale(${s.sx.toFixed(3)}, ${s.sy.toFixed(3)})`;
            }
            for (let j = 0; j < TLD.length; j++) {
                const el = glyphs[PERIOD_INDEX + 1 + j];
                const s = devState(p, m, j, t);
                el.style.opacity = s ? s.o : 0;
                if (s) el.style.transform = `translateX(${s.dx.toFixed(1)}px) rotate(${s.rot.toFixed(2)}deg) scale(${s.s.toFixed(3)})`;
            }

            const d = dotState(p, m, t);
            dot.style.opacity = d.visible ? 1 : 0;
            if (d.visible) {
                const k = d.r / p.R;
                dot.style.transform = `translate(${(d.x - p.R).toFixed(1)}px, ${(d.y - p.R).toFixed(1)}px) rotate(${d.angle.toFixed(3)}rad) scale(${(d.sx * k).toFixed(3)}, ${(d.sy * k).toFixed(3)})`;
            }

            p.impacts.forEach((imp, i) => {
                const ring = rings[i];
                const v = t - imp.t;
                if (v < 0 || v > RING_LIFE) {
                    ring.style.opacity = 0;
                    return;
                }
                const q = v / RING_LIFE;
                const size = m.fs * 0.7;
                const s = 0.3 + 1.9 * easeOutCubic(q);
                ring.style.opacity = (0.7 * (1 - q)).toFixed(3);
                ring.style.transform = `translate(${(imp.x - size / 2).toFixed(1)}px, ${(imp.y - size / 2).toFixed(1)}px) scale(${s.toFixed(3)}, ${(s * 0.32).toFixed(3)})`;
            });

            // Salida: el telón se cierra en un círculo sobre el punto final.
            if (t >= p.tEnd) {
                reveal();
                const q = clamp01((t - p.tEnd) / EXIT_DURATION);
                const far = Math.hypot(
                    Math.max(m.period.x, window.innerWidth - m.period.x),
                    Math.max(m.period.y, window.innerHeight - m.period.y),
                );
                const radius = far * (1 - easeInOutCubic(q));
                stage.style.clipPath = `circle(${radius.toFixed(1)}px at ${m.period.x.toFixed(1)}px ${m.period.y.toFixed(1)}px)`;
                word.style.transform = `translate(-50%, -50%) scale(${(1 - 0.06 * easeInOutCubic(q)).toFixed(4)})`;
            }
        };

        const tick = (now) => {
            if (cancelled) return;
            const dt = last ? Math.min((now - last) / 1000, 1 / 20) : 0;
            last = now;
            clock += dt;
            render(clock);
            if (clock >= plan.tDone) {
                finish();
                return;
            }
            raf = requestAnimationFrame(tick);
        };

        // Mide y (re)construye el plan. Se repite si la fuente cambia a mitad.
        const fit = () => {
            // Medir sin las transformaciones de la animación (render() las repone).
            glyphs.forEach((el) => { el.style.transform = 'none'; });
            metrics = measure(word, glyphs, probeRef.current);
            plan = buildPlan(metrics);
            const wordBox = word.getBoundingClientRect();
            word.style.transformOrigin = `${(metrics.period.x - wordBox.left).toFixed(1)}px ${(metrics.period.y - wordBox.top).toFixed(1)}px`;
            // Las letras crecen desde su línea base.
            glyphs.forEach((el, i) => {
                el.style.transformOrigin = `50% ${(metrics.baseline - metrics.info[i].box.top).toFixed(1)}px`;
            });
            const size = 2 * plan.R;
            dot.style.width = `${size}px`;
            dot.style.height = `${size}px`;
            const ringSize = metrics.fs * 0.7;
            rings.forEach((ring) => {
                ring.style.width = `${ringSize}px`;
                ring.style.height = `${ringSize}px`;
            });
        };

        const start = () => {
            if (cancelled) return;
            fit();
            stage.dataset.ready = 'true';
            raf = requestAnimationFrame(tick);
        };

        const onFontsChanged = () => {
            if (plan && clock < plan.tLand) fit();
        };
        document.fonts?.addEventListener?.('loadingdone', onFontsChanged);

        skipRef.current = () => {
            if (plan && clock < plan.tEnd) clock = plan.tEnd;
        };
        const onKey = (e) => {
            if (['Escape', 'Enter', ' '].includes(e.key)) {
                e.preventDefault();
                skipRef.current();
            }
        };
        const onResize = () => skipRef.current();
        window.addEventListener('keydown', onKey);
        window.addEventListener('resize', onResize);

        waitForFont().then(() => requestAnimationFrame(start));

        return () => {
            cancelled = true;
            cancelAnimationFrame(raf);
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('resize', onResize);
            document.fonts?.removeEventListener?.('loadingdone', onFontsChanged);
            html.style.overflow = prevOverflow;
            document.body.style.overflow = '';
        };
    }, []);

    return (
        <div ref={stageRef} className="intro-stage fixed inset-0 z-[9998]" data-lenis-prevent onClick={() => skipRef.current()}>
            <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
                <div
                    ref={wordRef}
                    className="intro-word absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap font-extrabold leading-none tracking-tight"
                >
                    {CHARS.map((char, i) => (
                        <span
                            key={`${char}-${i}`}
                            ref={(el) => { glyphRefs.current[i] = el; }}
                            className={`intro-glyph inline-block ${i === PERIOD_INDEX ? 'intro-glyph--slot' : ''}`}
                        >
                            {char}
                        </span>
                    ))}
                    <span ref={probeRef} className="inline-block h-0 w-0 align-baseline" />
                </div>
                {Array.from({ length: BRAND.length + 1 }, (_, i) => (
                    <span key={i} ref={(el) => { ringRefs.current[i] = el; }} className="intro-ring" />
                ))}
                <span ref={dotRef} className="intro-dot" />
            </div>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    skipRef.current();
                }}
                className="intro-skip absolute bottom-6 right-6 rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em]"
            >
                Saltar intro
            </button>
        </div>
    );
}
