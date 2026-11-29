import { TILE_FRAGMENT, TILE_VERTEX } from './tileShaders';

// Motor del retrato de teselas. No depende de React: recibe un <canvas> y
// devuelve { play, dispose }. El componente TilePortrait lo envuelve.

const FLOATS_PER_TILE = 10; // home(2) + weight(2) + seed(4) + uv(2)
const ATLAS_WINDOW = 0.06; // cada tesela muestra ~60 px del atlas de 1024 px
const DUST_RATIO = 0.06;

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

/**
 * Convierte la foto (con fondo transparente) en una lista de teselas.
 * Reduce la imagen a una cuadrícula, calcula la luminancia de cada celda y
 * guarda dos pesos: cuánta luz emite (tema oscuro) y cuánta tinta lleva
 * (tema claro). Así el cambio de tema no necesita reconstruir nada.
 */
function buildTiles(image, drawWidth, dpr) {
    // La separación es un número entero de píxeles físicos: así las teselas
    // quedan alineadas con la pantalla y no aparecen líneas de moiré.
    const pitch = Math.max(3, Math.round(clamp(drawWidth / 170, 3.5, 7) * dpr)) / dpr;
    const cols = Math.max(24, Math.floor(drawWidth / pitch));
    const rows = Math.max(24, Math.round((cols * image.naturalHeight) / image.naturalWidth));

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

    const out = [];
    const pushTile = (hx, hy, light, ink) => {
        out.push(
            hx, hy,
            light, ink,
            Math.random(), Math.random(), Math.random(), Math.random(),
            Math.random() * (1 - ATLAS_WINDOW), Math.random() * (1 - ATLAS_WINDOW),
        );
    };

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
            const edge = smoothstep(0, 0.16, Math.min(hx, 1 - hx)) * (1 - smoothstep(0.84, 1, hy));
            if (Math.random() > edge * 1.35) continue;
            const l = clamp((lum[i] - lo) / range, 0, 1);
            pushTile(hx, hy, glowCurve(l) * a * edge, shape(1 - l) * a * edge);
        }
    }

    const tiles = out.length / FLOATS_PER_TILE;
    for (let i = 0; i < Math.round(tiles * DUST_RATIO); i++) {
        pushTile(Math.random(), Math.random(), -1, -1);
    }

    return { data: new Float32Array(out), count: out.length / FLOATS_PER_TILE, pitch, cols, rows };
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ src: string, atlas: string, scatterEl?: HTMLElement|null, onFallback?: () => void }} options
 */
export function createTilePortrait(canvas, { src, atlas, scatterEl = null, onFallback }) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;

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
        return { play() {}, dispose() {} };
    }

    let program;
    try {
        program = createProgram(gl);
    } catch (error) {
        fallback(error);
        return { play() {}, dispose() {} };
    }

    const u = {};
    ['uView', 'uRect', 'uPitch', 'uDpr', 'uTime', 'uGather', 'uScatter', 'uInk', 'uPointer', 'uRipple', 'uMotion', 'uAtlas', 'uWin']
        .forEach((name) => { u[name] = gl.getUniformLocation(program, name); });

    const vao = gl.createVertexArray();
    const buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    const stride = FLOATS_PER_TILE * 4;
    [[0, 2, 0], [1, 2, 2], [2, 4, 4], [3, 2, 8]].forEach(([loc, size, offset]) => {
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
    let count = 0;
    let pitch = 4;
    let builtWidth = -1;
    let builtDpr = 0;
    let grid = { cols: 1, rows: 1 };
    let rect = { x: 0, y: 0, w: 0, h: 0 };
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

    // El retrato se dibuja "contain" y apoyado en el borde inferior del canvas.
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
        const aspect = portrait.naturalWidth / portrait.naturalHeight;
        let h = view.h;
        let w = h * aspect;
        if (w > view.w) {
            w = view.w;
            h = w / aspect;
        }
        if (Math.abs(w - builtWidth) > 2 || dpr !== builtDpr) {
            builtWidth = w;
            builtDpr = dpr;
            const tiles = buildTiles(portrait, w, dpr);
            count = tiles.count;
            pitch = tiles.pitch;
            grid = { cols: tiles.cols, rows: tiles.rows };
            gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
            gl.bufferData(gl.ARRAY_BUFFER, tiles.data, gl.STATIC_DRAW);
        }
        // El rectángulo mide exactamente columnas × separación y empieza en un
        // píxel físico entero.
        const snap = (v) => Math.round(v * dpr) / dpr;
        const rw = grid.cols * pitch;
        const rh = grid.rows * pitch;
        rect = { x: snap((view.w - rw) / 2), y: snap(view.h - rh), w: rw, h: rh };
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
        gl.uniform1f(u.uPitch, pitch);
        gl.uniform1f(u.uDpr, dpr);
        gl.uniform1f(u.uTime, t - startTime);
        gl.uniform1f(u.uGather, gatherStart === null ? -1 : t - gatherStart);
        gl.uniform1f(u.uScatter, scatter);
        gl.uniform1f(u.uInk, ink);
        gl.uniform3f(u.uPointer, pointer.x, pointer.y, pointer.strength);
        gl.uniform4f(u.uRipple, ripple.x, ripple.y, ripple.t - startTime, ripple.strength);
        gl.bindVertexArray(vao);
        gl.drawArrays(gl.POINTS, 0, count);

        canvas.dataset.state =
            gatherStart === null ? 'idle'
                : scatter >= 1 ? 'gone'
                    : scatter > 0 ? 'scattering'
                        : t - gatherStart < 3.6 ? 'gathering' : 'formed';
    };

    const run = () => {
        if (!raf && visible && !disposed) raf = requestAnimationFrame(frame);
    };

    // Eventos
    const toLocal = (e) => {
        const box = canvas.getBoundingClientRect();
        return { x: e.clientX - box.left, y: e.clientY - box.top };
    };
    const insidePortrait = (p) =>
        p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y && p.y <= rect.y + rect.h;

    const onPointerMove = (e) => {
        if (e.pointerType !== 'mouse') return;
        const p = toLocal(e);
        pointer.tx = p.x;
        pointer.ty = p.y;
        if (pointer.x < -999) {
            pointer.x = p.x;
            pointer.y = p.y;
        }
        pointer.target = insidePortrait(p) ? 1 : 0;
    };
    const onPointerLeave = () => { pointer.target = 0; };
    const onPointerDown = (e) => {
        if (reducedMotion || gatherStart === null) return;
        const p = toLocal(e);
        if (!insidePortrait(p)) return;
        ripple.x = p.x;
        ripple.y = p.y;
        ripple.t = performance.now() / 1000;
        ripple.strength = 1;
    };

    if (finePointer && !reducedMotion) {
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        document.documentElement.addEventListener('pointerleave', onPointerLeave);
    }
    window.addEventListener('pointerdown', onPointerDown, { passive: true });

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

    Promise.all([loadImage(src), loadImage(atlas)])
        .then(([img, atlasImg]) => {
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
        dispose() {
            disposed = true;
            cancelAnimationFrame(raf);
            clearTimeout(resizeTimer);
            window.removeEventListener('pointermove', onPointerMove);
            document.documentElement.removeEventListener('pointerleave', onPointerLeave);
            window.removeEventListener('pointerdown', onPointerDown);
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
