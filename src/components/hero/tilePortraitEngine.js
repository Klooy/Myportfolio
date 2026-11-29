import { TILE_FRAGMENT, TILE_VERTEX } from './tileShaders';

// Motor del retrato de teselas. No depende de React: recibe un <canvas> y
// devuelve { play, toggleCat, dispose }. El componente TilePortrait lo envuelve.
//
// Cada tesela tiene dos destinos: una celda del retrato y una celda del gato.
// El shader mezcla ambos según el progreso de la transformación.

const FLOATS_PER_TILE = 16; // home(4) + weight(4) + seed(4) + uv(2) + presence(2)
const ATLAS_WINDOW = 0.06; // cada tesela muestra ~60 px del atlas de 1024 px
const DUST_RATIO = 0.06;
const MORPH_SPEED = 700; // px/s a los que avanza la onda de la transformación
const MORPH_TAIL = 1.6; // retardo aleatorio + duración máxima de cada tesela (s)

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

const loadImage = (src) =>
    new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
        img.src = src;
    });

function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const log = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(log || 'Error compilando shader');
    }
    return shader;
}

function createProgram(gl) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, TILE_VERTEX);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, TILE_FRAGMENT);
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'Error enlazando shaders');
    }
    return program;
}

const smoothstep = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
};
// Curvas de contraste. En tema claro (tinta) basta una S suave; en tema oscuro
// las luces se saturan antes para que la piel se lea limpia y no moteada.
const shape = (v) => 0.3 * v + 0.7 * smoothstep(0, 1, v);
const glowCurve = (v) => 0.35 * Math.pow(v, 0.6) + 0.65 * smoothstep(0.06, 0.7, v);

function shuffle(list) {
    for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
}

/**
 * Reduce una imagen con fondo transparente a una cuadrícula de `cols`
 * columnas y devuelve sus celdas visibles con dos pesos: cuánta luz emite
 * (tema oscuro) y cuánta tinta lleva (tema claro).
 * - `dissolve`: los bordes donde la foto se corta se deshacen en teselas sueltas.
 * - `glowFloor`: brillo mínimo en tema oscuro (para siluetas muy oscuras, como un gato negro).
 */
function sampleCells(image, cols, { dissolve = false, glowFloor = 0 } = {}) {
    const rows = Math.max(12, Math.round((cols * image.naturalHeight) / image.naturalWidth));
    const sampler = document.createElement('canvas');
    sampler.width = cols;
    sampler.height = rows;
    const ctx = sampler.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, cols, rows);
    const px = ctx.getImageData(0, 0, cols, rows).data;

    const total = cols * rows;
    const lum = new Float32Array(total);
    const alpha = new Float32Array(total);
    const subject = [];
    for (let i = 0; i < total; i++) {
        const o = i * 4;
        lum[i] = (0.2126 * px[o] + 0.7152 * px[o + 1] + 0.0722 * px[o + 2]) / 255;
        alpha[i] = px[o + 3] / 255;
        if (alpha[i] > 0.5) subject.push(lum[i]);
    }

    // Estirado de contraste con percentiles del propio sujeto.
    subject.sort((a, b) => a - b);
    const lo = subject[Math.floor(subject.length * 0.03)] ?? 0;
    const hi = subject[Math.floor(subject.length * 0.97)] ?? 1;
    const range = Math.max(0.05, hi - lo);

    const cells = [];
    for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
            const i = y * cols + x;
            const a = alpha[i];
            // Bordes irregulares: las celdas semitransparentes sobreviven al azar.
            if (a < 0.12 || (a < 0.5 && Math.random() > a)) continue;
            const hx = (x + 0.5) / cols;
            const hy = (y + 0.5) / rows;
            // Donde la foto se corta (hombros y borde inferior) las teselas se
            // disuelven en vez de terminar en una línea recta.
            const edge = dissolve ? smoothstep(0, 0.16, Math.min(hx, 1 - hx)) * (1 - smoothstep(0.84, 1, hy)) : 1;
            if (dissolve && Math.random() > edge * 1.35) continue;
            const l = clamp((lum[i] - lo) / range, 0, 1);
            const light = Math.max(glowCurve(l), glowFloor);
            cells.push({ x: hx, y: hy, light: light * a * edge, ink: shape(1 - l) * a * edge });
        }
    }
    return { cells, cols, rows };
}

/**
 * Construye el búfer de teselas. Las celdas del retrato y del gato se
 * emparejan al azar (los caminos se cruzan como un enjambre). Si una figura
 * tiene más celdas que la otra, las sobrantes aparecen o se desvanecen
 * durante la transformación.
 */
function buildTiles(face, cat, faceWidth, catWidth, dpr) {
    // La separación es un número entero de píxeles físicos: así las teselas
    // quedan alineadas con la pantalla y no aparecen líneas de moiré.
    const pitch = Math.max(3, Math.round(clamp(faceWidth / 170, 3.5, 7) * dpr)) / dpr;
    const A = sampleCells(face, Math.max(24, Math.floor(faceWidth / pitch)), { dissolve: true });
    const B = cat ? sampleCells(cat, Math.max(16, Math.floor(catWidth / pitch)), { glowFloor: 0.34 }) : null;

    const a = shuffle(A.cells);
    const b = B ? shuffle(B.cells) : [];
    const n = Math.max(a.length, b.length);
    const out = new Float32Array(Math.round(n * (1 + DUST_RATIO)) * FLOATS_PER_TILE);
    let o = 0;
    const push = (fa, fb, presA, presB) => {
        out.set([
            fa.x, fa.y, fb.x, fb.y,
            fa.light, fa.ink, fb.light, fb.ink,
            Math.random(), Math.random(), Math.random(), Math.random(),
            Math.random() * (1 - ATLAS_WINDOW), Math.random() * (1 - ATLAS_WINDOW),
            presA, presB,
        ], o);
        o += FLOATS_PER_TILE;
    };

    const any = (list) => list[Math.floor(Math.random() * list.length)];
    for (let i = 0; i < n; i++) {
        const inA = i < a.length;
        const inB = i < b.length;
        // Sin pareja: va hacia (o sale de) una celda cualquiera de la otra figura.
        const fa = inA ? a[i] : any(a);
        const fb = inB ? b[i] : b.length ? any(b) : fa;
        push(fa, fb, inA ? 1 : 0, inB ? 1 : 0);
    }
    const dust = { x: 0, y: 0, light: 0, ink: 0 };
    while (o < out.length) {
        dust.x = Math.random();
        dust.y = Math.random();
        push(dust, dust, -1, -1);
    }

    return {
        data: out,
        count: out.length / FLOATS_PER_TILE,
        pitch,
        face: { cols: A.cols, rows: A.rows },
        cat: B ? { cols: B.cols, rows: B.rows } : null,
    };
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ src: string, catSrc?: string, atlas: string, scatterEl?: HTMLElement|null, onFallback?: () => void }} options
 */
export function createTilePortrait(canvas, { src, catSrc, atlas, scatterEl = null, onFallback }) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const noop = { play() {}, toggleCat: () => null, dispose() {} };

    let disposed = false;
    let fellBack = false;
    const fallback = (error) => {
        if (fellBack || disposed) return;
        fellBack = true;
        if (error) console.warn('[TilePortrait] usando imagen estática:', error);
        onFallback?.();
    };

    const gl = canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        powerPreference: 'high-performance',
    });
    if (!gl) {
        fallback();
        return noop;
    }

    let program;
    try {
        program = createProgram(gl);
    } catch (error) {
        fallback(error);
        return noop;
    }

    const u = {};
    [
        'uView', 'uRect', 'uRect2', 'uPitch', 'uDpr', 'uTime', 'uGather', 'uScatter', 'uInk',
        'uPointer', 'uRipple', 'uMorph', 'uMotion', 'uAtlas', 'uWin',
    ].forEach((name) => { u[name] = gl.getUniformLocation(program, name); });

    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const stride = FLOATS_PER_TILE * 4;
    // [location, componentes, desplazamiento en floats]
    [[0, 4, 0], [1, 4, 4], [2, 4, 8], [3, 2, 12], [4, 2, 14]].forEach(([loc, size, offset]) => {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride, offset * 4);
    });

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1f(u.uWin, ATLAS_WINDOW);
    gl.uniform1f(u.uMotion, reducedMotion ? 0 : 1);
    gl.uniform1i(u.uAtlas, 0);

    // Estado
    const startTime = performance.now() / 1000;
    let portrait = null;
    let catImage = null;
    let count = 0;
    let pitch = 4;
    let builtWidth = -1;
    let builtDpr = 0;
    let grids = { face: { cols: 1, rows: 1 }, cat: null };
    let rect = { x: 0, y: 0, w: 0, h: 0 };
    let rect2 = { x: 0, y: 0, w: 0, h: 0 };
    let view = { w: 0, h: 0 };
    let wantsPlay = false;
    let texture = null;
    let gatherStart = null;
    let visible = true;
    let raf = 0;

    const isDark = () => document.documentElement.classList.contains('dark');
    let ink = isDark() ? 0 : 1;
    let inkTarget = ink;

    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999, strength: 0, target: 0 };
    const ripple = { x: 0, y: 0, t: -10, strength: 0 };
    // dir 1 = hacia el retrato (estado inicial), 0 = hacia el gato.
    const morph = { start: -100, dir: 1, x: 0, y: 0 };
    let catShown = false;
    const morphDuration = () => Math.hypot(view.w, view.h) / MORPH_SPEED + MORPH_TAIL;

    const fit = (aspect, maxW, maxH) => {
        let h = maxH;
        let w = h * aspect;
        if (w > maxW) {
            w = maxW;
            h = w / aspect;
        }
        return { w, h };
    };

    // Las figuras se dibujan "contain" y apoyadas en el borde inferior del canvas.
    const layout = () => {
        const box = canvas.getBoundingClientRect();
        view = { w: Math.max(1, box.width), h: Math.max(1, box.height) };
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const pw = Math.round(view.w * dpr);
        const ph = Math.round(view.h * dpr);
        if (canvas.width !== pw || canvas.height !== ph) {
            canvas.width = pw;
            canvas.height = ph;
        }
        if (!portrait) return;
        const faceSize = fit(portrait.naturalWidth / portrait.naturalHeight, view.w, view.h);
        const catSize = catImage ? fit(catImage.naturalWidth / catImage.naturalHeight, view.w * 0.95, view.h * 0.86) : null;
        if (Math.abs(faceSize.w - builtWidth) > 2 || dpr !== builtDpr) {
            builtWidth = faceSize.w;
            builtDpr = dpr;
            const tiles = buildTiles(portrait, catImage, faceSize.w, catSize?.w ?? 0, dpr);
            count = tiles.count;
            pitch = tiles.pitch;
            grids = { face: tiles.face, cat: tiles.cat };
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, tiles.data, gl.STATIC_DRAW);
        }
        // Cada rectángulo mide exactamente columnas × separación y empieza en
        // un píxel físico entero.
        const snap = (v) => Math.round(v * dpr) / dpr;
        const place = (grid) => {
            const w = grid.cols * pitch;
            const h = grid.rows * pitch;
            return { x: snap((view.w - w) / 2), y: snap(view.h - h), w, h };
        };
        rect = place(grids.face);
        rect2 = grids.cat ? place(grids.cat) : rect;
    };

    const startGather = () => {
        if (gatherStart !== null || !portrait) return;
        // Con movimiento reducido el retrato aparece ya formado.
        gatherStart = performance.now() / 1000 - (reducedMotion ? 100 : 0);
    };

    const frame = (now) => {
        raf = visible && !disposed ? requestAnimationFrame(frame) : 0;
        if (!portrait || !count) return;

        // Si la ventana pasa a otra pantalla cambia la densidad de píxeles.
        if (Math.min(window.devicePixelRatio || 1, 2) !== builtDpr) layout();

        const t = now / 1000;
        ink += (inkTarget - ink) * 0.08;
        pointer.x += (pointer.tx - pointer.x) * 0.2;
        pointer.y += (pointer.ty - pointer.y) * 0.2;
        pointer.strength += (pointer.target - pointer.strength) * 0.1;

        let scatter = 0;
        if (scatterEl && !reducedMotion) {
            const box = scatterEl.getBoundingClientRect();
            scatter = clamp(-box.top / (box.height * 0.8), 0, 1);
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(u.uView, view.w, view.h);
        gl.uniform4f(u.uRect, rect.x, rect.y, rect.w, rect.h);
        gl.uniform4f(u.uRect2, rect2.x, rect2.y, rect2.w, rect2.h);
        gl.uniform1f(u.uPitch, pitch);
        gl.uniform1f(u.uDpr, dpr);
        gl.uniform1f(u.uTime, t - startTime);
        gl.uniform1f(u.uGather, gatherStart === null ? -1 : t - gatherStart);
        gl.uniform1f(u.uScatter, scatter);
        gl.uniform1f(u.uInk, ink);
        gl.uniform3f(u.uPointer, pointer.x, pointer.y, pointer.strength);
        gl.uniform4f(u.uRipple, ripple.x, ripple.y, ripple.t - startTime, ripple.strength);
        gl.uniform4f(u.uMorph, t - morph.start, morph.dir, morph.x, morph.y);
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.POINTS, 0, count);

        canvas.dataset.shape = catShown ? 'cat' : 'face';
        canvas.dataset.state =
            gatherStart === null ? 'idle'
                : scatter >= 1 ? 'gone'
                    : scatter > 0 ? 'scattering'
                        : t - gatherStart < 3.6 ? 'gathering'
                            : t - morph.start < morphDuration() ? 'morphing' : 'formed';
    };

    const run = () => {
        if (!raf && visible && !disposed) raf = requestAnimationFrame(frame);
    };

    // Eventos
    const onPointerMove = (e) => {
        if (e.pointerType !== 'mouse') return;
        const box = canvas.getBoundingClientRect();
        const x = e.clientX - box.left;
        const y = e.clientY - box.top;
        pointer.tx = x;
        pointer.ty = y;
        if (pointer.x < -999) {
            pointer.x = x;
            pointer.y = y;
        }
        const r = catShown ? rect2 : rect;
        pointer.target = x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h ? 1 : 0;
    };
    const onPointerLeave = () => { pointer.target = 0; };

    if (finePointer && !reducedMotion) {
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        document.documentElement.addEventListener('pointerleave', onPointerLeave);
    }

    const themeObserver = new MutationObserver(() => { inkTarget = isDark() ? 0 : 1; });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    let resizeTimer = 0;
    const resizeObserver = new ResizeObserver(() => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(layout, 120);
    });
    resizeObserver.observe(canvas);

    // Solo se dibuja mientras el canvas está en pantalla.
    const visibilityObserver = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) run();
    });
    visibilityObserver.observe(canvas);

    const onContextLost = (e) => {
        e.preventDefault();
        fallback(new Error('Contexto WebGL perdido'));
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    Promise.all([
        loadImage(src),
        loadImage(atlas),
        catSrc ? loadImage(catSrc).catch(() => null) : null,
    ])
        .then(([img, atlasImg, catImg]) => {
            if (disposed) return;
            texture = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlasImg);
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            portrait = img;
            catImage = catImg;
            layout();
            if (wantsPlay) startGather();
            run();
        })
        .catch(fallback);

    return {
        play() {
            wantsPlay = true;
            startGather();
        },
        /**
         * Alterna entre el retrato y el gato. La onda sale de `origin`
         * (px dentro del canvas) o del centro de la figura actual.
         * Devuelve el nuevo estado (true = gato) o null si no se pudo.
         */
        toggleCat(origin) {
            if (!portrait || !catImage || gatherStart === null) return null;
            const now = performance.now() / 1000;
            if (now - morph.start < morphDuration()) return null; // aún en transición
            const from = catShown ? rect2 : rect;
            const o = origin ?? { x: from.x + from.w / 2, y: from.y + from.h * 0.4 };
            catShown = !catShown;
            morph.dir = catShown ? 0 : 1;
            morph.x = o.x;
            morph.y = o.y;
            // Con movimiento reducido el cambio es instantáneo.
            morph.start = reducedMotion ? now - 100 : now;
            if (!reducedMotion) {
                ripple.x = o.x;
                ripple.y = o.y;
                ripple.t = now;
                ripple.strength = 1;
            }
            run();
            return catShown;
        },
        dispose() {
            disposed = true;
            cancelAnimationFrame(raf);
            clearTimeout(resizeTimer);
            window.removeEventListener('pointermove', onPointerMove);
            document.documentElement.removeEventListener('pointerleave', onPointerLeave);
            canvas.removeEventListener('webglcontextlost', onContextLost);
            themeObserver.disconnect();
            resizeObserver.disconnect();
            visibilityObserver.disconnect();
            if (texture) gl.deleteTexture(texture);
            gl.deleteBuffer(buffer);
            gl.deleteVertexArray(vao);
            gl.deleteProgram(program);
        },
    };
}
