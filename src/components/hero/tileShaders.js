// Shaders del retrato de teselas (WebGL2 / GLSL ES 3.00).
//
// Cada celda de la foto es un punto (gl.POINTS). Un punto se dibuja como un
// cuadrado, así que el "píxel" sale gratis; su tamaño depende del brillo
// (efecto halftone) y su color sale de un atlas con capturas de los proyectos.
// Cada tesela conoce su celda en el retrato y en el gato, y viaja entre ambas.

export const TILE_VERTEX = /* glsl */ `#version 300 es
precision highp float;

layout(location = 0) in vec4 aHome;     // xy: celda en el retrato, zw: celda en el gato (0..1 de cada rectángulo)
layout(location = 1) in vec4 aWeight;   // retrato (luz, tinta), gato (luz, tinta)
layout(location = 2) in vec4 aSeed;     // aleatorios 0..1 por partícula
layout(location = 3) in vec2 aUV;       // origen de la ventana del atlas
layout(location = 4) in vec2 aPresence; // 1 si existe en el retrato / en el gato; -1 = polvo

uniform vec2  uView;     // tamaño del canvas en px CSS
uniform vec4  uRect;     // rectángulo del retrato: x, y, ancho, alto (px CSS)
uniform vec4  uRect2;    // rectángulo del gato
uniform float uPitch;    // separación entre celdas (px CSS)
uniform float uDpr;
uniform float uTime;     // segundos, siempre corriendo
uniform float uGather;   // segundos desde que empezó a formarse (< 0: oculto)
uniform float uScatter;  // 0..1 según el scroll
uniform float uInk;      // 0 = tema oscuro, 1 = tema claro
uniform vec3  uPointer;  // x, y (px CSS) e intensidad 0..1
uniform vec4  uRipple;   // x, y, instante del toque, intensidad
uniform vec4  uMorph;    // s desde el último cambio, dirección (0: hacia el gato, 1: hacia el retrato), origen x, y
uniform float uMotion;   // 1 normal, 0 con prefers-reduced-motion

out vec2  vUV;
out float vWeight;
out float vLand;
out float vAlpha;
out float vSeed;

const float PI = 3.14159265;

float easeInOutCubic(float x) {
  return x < 0.5 ? 4.0 * x * x * x : 1.0 - pow(-2.0 * x + 2.0, 3.0) * 0.5;
}

vec2 safeDir(vec2 v) {
  float l = length(v);
  return l > 0.001 ? v / l : vec2(0.0);
}

void main() {
  bool dust = aPresence.x < 0.0;

  // Retrato ↔ gato: la onda sale del punto del clic; cada tesela despega
  // cuando la alcanza y vuela en arco hasta su celda de la otra figura.
  vec2 homeA = uRect.xy + aHome.xy * uRect.zw;
  vec2 homeB = uRect2.xy + aHome.zw * uRect2.zw;
  vec2 from = uMorph.y < 0.5 ? homeA : homeB;
  float wait = length(from - uMorph.zw) / 700.0 + aSeed.z * 0.3;
  float mp = easeInOutCubic(clamp((uMorph.x - wait) / (0.75 + 0.55 * aSeed.w), 0.0, 1.0));
  float m = uMorph.y < 0.5 ? mp : 1.0 - mp; // 0 = retrato, 1 = gato
  float flight = sin(PI * m);

  vec2 home = mix(homeA, homeB, m);
  vec2 dm = homeB - homeA;
  home += vec2(-dm.y, dm.x) * flight * (aSeed.y - 0.5) * 0.6;

  float w = dust ? 0.0 : mix(mix(aWeight.x, aWeight.y, uInk), mix(aWeight.z, aWeight.w, uInk), m);
  float present = dust ? 1.0 : mix(aPresence.x, aPresence.y, m);

  // En el aire: un punto cualquiera del canvas que orbita despacio.
  vec2 air = (aSeed.xy * 1.2 - 0.1) * uView;
  float orbit = uTime * (0.18 + 0.3 * aSeed.z) * uMotion + aSeed.w * 2.0 * PI;
  air += vec2(cos(orbit), sin(orbit * 1.31)) * (6.0 + 26.0 * aSeed.z) * uMotion;

  // Formación: primero las filas de arriba, con algo de desorden.
  float delay = 0.2 + aHome.y * 0.85 + aSeed.z * 0.55;
  float dur = 1.0 + aSeed.w * 0.6;
  float k = dust ? 0.0 : easeInOutCubic(clamp((uGather - delay) / dur, 0.0, 1.0));

  // Trayectoria curva: una recta parece interpolada, una curva parece "reunida".
  vec2 pos = mix(air, home, k);
  vec2 d = home - air;
  pos += vec2(-d.y, d.x) * sin(PI * k) * (aSeed.x - 0.5) * 0.45;

  // Scroll: cada tesela se suelta en su propio momento y el viento la sube.
  float s = clamp(uScatter * 1.8 - aSeed.w * 0.8, 0.0, 1.0);
  s = s * s * (3.0 - 2.0 * s);
  vec2 blown = home + vec2((aSeed.x - 0.5) * 0.8 * uView.x, -(0.3 + 0.7 * aSeed.y) * uView.y);
  blown += vec2(-(blown.y - home.y), blown.x - home.x) * 0.15 * (aSeed.z - 0.5);
  pos = mix(pos, blown, s * k);

  // Puntero: una lupa que aparta y agranda las teselas cercanas.
  vec2 toPointer = pos - uPointer.xy;
  float lens = uPointer.z * (1.0 - smoothstep(0.0, 140.0, length(toPointer))) * k * uMotion;
  pos += safeDir(toPointer) * lens * 18.0;

  // Toque / clic: una onda que recorre el retrato.
  float wave = 0.0;
  float rt = uTime - uRipple.z;
  if (rt > 0.0 && rt < 1.8) {
    vec2 toRipple = pos - uRipple.xy;
    float front = rt * 460.0;
    float gap = (length(toRipple) - front) / 34.0;
    wave = exp(-gap * gap) * (1.0 - rt / 1.8) * uRipple.w * uMotion * k;
    pos += safeDir(toRipple) * wave * 24.0;
  }

  float land = smoothstep(0.55, 1.0, k) * (1.0 - s);
  float speck = mix(1.1, 2.5, aSeed.y);
  // Halftone: incluso las zonas oscuras dejan una tesela pequeña (se ve la silueta).
  float boost = 1.0 + lens * 0.4 + wave * 0.6;
  float tile = uPitch * (0.26 + 0.7 * w) * boost * (1.0 - 0.45 * flight);
  float size = mix(speck, tile, land);

  float appear = smoothstep(0.0, 0.7, uGather - aSeed.z * 0.6);
  float dustFade = dust ? mix(0.55, 0.22, smoothstep(2.5, 4.5, uGather)) : 1.0;
  vAlpha = appear * dustFade * present * mix(0.5, 1.0, land) * (1.0 - s * s);
  vWeight = w;
  vLand = land;
  vUV = aUV;
  vSeed = aSeed.w;

  // Ya en su sitio, cada tesela se alinea al píxel físico: bordes nítidos y
  // separaciones iguales (sin líneas de moiré).
  vec2 posDev = pos * uDpr;
  float sizeDev = max(size * uDpr, 1.0);
  if (land > 0.98 && flight < 0.001) {
    // Siempre queda al menos 1 px de separación entre teselas vecinas.
    float cap = max(1.0, floor(uPitch * uDpr + 0.5) - 1.0) * boost;
    sizeDev = clamp(floor(sizeDev + 0.5), 1.0, floor(cap + 0.5));
    // Los centros ideales caen en enteros o medios píxeles; el sesgo de 0.25
    // evita que el redondeo dude justo en el borde (filas desalineadas).
    posDev = mod(sizeDev, 2.0) > 0.5 ? floor(posDev + 0.25) + 0.5 : floor(posDev + 0.75);
  }

  vec2 clip = posDev / (uView * uDpr) * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = sizeDev;
}
`;

export const TILE_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;

uniform sampler2D uAtlas;
uniform float uWin;     // tamaño de la ventana del atlas (uv)
uniform float uInk;
uniform float uTime;
uniform float uMotion;

in vec2  vUV;
in float vWeight;
in float vLand;
in float vAlpha;
in float vSeed;
out vec4 outColor;

const vec3 BRAND_GLOW = vec3(0.376, 0.647, 0.980); // #60a5fa
const vec3 BRAND_INK  = vec3(0.114, 0.306, 0.847); // #1d4ed8
const vec3 NIGHT      = vec3(0.059, 0.067, 0.157);

void main() {
  vec3 src = texture(uAtlas, vUV + gl_PointCoord * uWin).rgb;

  // El tono sale de la captura (llevado a valor máximo) y el brillo, de la cara.
  float peak = max(max(src.r, src.g), max(src.b, 0.08));
  vec3 hue = src / peak;

  // Tema oscuro: teselas que emiten luz, inclinadas hacia el azul de la marca.
  vec3 glow = mix(hue, BRAND_GLOW, 0.42);
  glow = mix(glow, vec3(1.0), smoothstep(0.72, 1.0, vWeight) * 0.35);
  float twinkle = 1.0 + 0.08 * sin(uTime * 1.9 + vSeed * 53.0) * uMotion;
  glow *= (0.14 + 0.92 * vWeight) * twinkle;

  // Tema claro: tinta. Puntos claros en las luces y oscuros en las sombras,
  // como una impresión a trama.
  vec3 inkSoft = mix(hue, BRAND_INK, 0.55) * 0.8 + 0.08;
  vec3 inkDeep = mix(hue * 0.35, NIGHT, 0.6);
  vec3 ink = mix(inkSoft, inkDeep, smoothstep(0.15, 0.9, vWeight));

  vec3 tile = mix(glow, ink, uInk);
  vec3 speck = mix(vec3(0.78, 0.86, 1.0), vec3(0.16, 0.24, 0.5), uInk);
  vec3 color = mix(speck, tile, vLand);

  outColor = vec4(color * vAlpha, vAlpha); // alfa premultiplicado
}
`;
