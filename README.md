# 🚀 MC Klooy.Dev - Portafolio Personal

Portafolio interactivo y moderno de **Michael Felipe Corrales Flórez**, Ingeniero de Sistemas especializado en desarrollo Full Stack.

## 🌟 Características

- ✨ **Diseño moderno y responsivo** - Adaptado para todos los dispositivos
- 🌓 **Tema claro/oscuro automático** - Detecta las preferencias del sistema y permite cambio manual
- ⚡ **Rendimiento optimizado** - Construido con Vite para máxima velocidad
- 📱 **Mobile-first** - Totalmente optimizado para dispositivos móviles
- 🎨 **UI/UX atractiva** - Gradientes, animaciones y efectos visuales modernos
- 🔧 **Totalmente funcional** - Formulario de contacto, proyectos interactivos y navegación fluida
- 🎓 **Certificaciones interactivas** - Tarjetas con efecto flip 3D para mostrar certificaciones verificables
- 💫 **Efectos de animación** - Botones con brillo, pulso y efectos hover avanzados

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 18** - Librería de interfaz de usuario
- **Vite** - Herramienta de construcción rápida
- **Tailwind CSS** - Framework de estilos utility-first
- **Lucide React** - Iconos modernos
- **Lenis Scroll** - Desplazamiento suave

### Herramientas de Desarrollo
- **Node.js** - Runtime de JavaScript
- **npm** - Gestor de paquetes
- **Git** - Control de versiones

### Backend/Servicios
- **Web3Forms** - Servicio para formularios (configurable)
- **Netlify** - Despliegue de proyectos

## 📦 Instalación

1. **Clonar el repositorio**
```bash
git clone https://github.com/Klooy/Myportfolio.git
cd Myportfolio
```

2. **Instalar dependencias**
```bash
npm install
```

3. **Ejecutar en desarrollo**
```bash
npm run dev
```

4. **Compilar para producción**
```bash
npm run build
```

## 🎯 Secciones del Portafolio

### 1. **Header**
Sección de bienvenida con presentación personal y botones de acción rápida con efectos de brillo y animación.

El retrato está dibujado con WebGL2 como un mosaico de teselas (ver [Intro y retrato de teselas](#-intro-y-retrato-de-teselas)).

### 2. **About (Sobre mí)**
Información profesional, educación, experiencia y herramientas/tecnologías utilizadas. Incluye botón de descarga de CV con efectos visuales llamativos.

### 3. **Services (Servicios)**
Servicios profesionales ofrecidos:
- Desarrollo Web Full Stack
- Análisis de Datos
- Soporte TI y Ciberseguridad

### 4. **Work (Proyectos)**
Proyectos destacados en filas grandes que alternan imagen y texto. Cada imagen va en un marco con parallax y cada fila tiene número, categoría, tecnologías, botones (demo, código o "código privado") y un modal de detalles:
- **URBMAN** - E-commerce con IA (React + TypeScript, API en Hono + PostgreSQL, agente con Gemini)
- **Merkapital** - Punto de venta SaaS multi-negocio (React 19 + Supabase con RLS, PWA)
- **NEO** - Asistente de IA de escritorio para Windows (Python, Gemini Live, Claude CLI)
- **Pasarela Store** - E-commerce de moda en producción

Debajo, en tarjetas compactas: **Cúspide Store**, **CaféGest** y **Portfolio Desktop**. Las capturas están en `public/assets/projects/` (WebP).

### 5. **Certifications (Certificaciones)** 🆕
Sección innovadora con tarjetas interactivas de certificaciones:
- **Efecto flip 3D** - Haz clic en las tarjetas para voltearlas
- **Enlaces verificables** - Acceso directo a certificados de Coursera y Google Drive
- **Iconos temáticos** - Cada certificación tiene su icono representativo
- **Diseño profesional** - Cara frontal con info básica, reverso con descripción completa

### 6. **Contact (Contacto)**
Formulario funcional para contacto directo mediante Web3Forms.

### 7. **Footer**
Enlaces a redes sociales y contacto.

## ✨ Intro y retrato de teselas

**Intro** (`src/components/Intro.jsx`): un punto cae y rebota sobre cada letra de "Klooy" mientras aparecen (con *squash & stretch*), aterriza como el punto de ".Dev" y la pantalla se cierra en un círculo sobre él. Toda la animación es una función del tiempo, sin librerías.
- Solo se ve la primera vez por sesión (`sessionStorage`), se puede saltar (botón, clic, Enter, Espacio o Escape) y no aparece con `prefers-reduced-motion` ni al entrar con un enlace a una sección (`/#contact`).
- El scroll queda bloqueado mientras dura.

**Retrato** (`src/components/hero/`): la foto recortada se reduce a una cuadrícula y cada celda se dibuja como un punto WebGL (`gl.POINTS`):
- El tamaño de cada tesela depende del brillo (efecto *halftone*). En tema oscuro las teselas emiten luz; en tema claro son tinta.
- El color de cada tesela sale de un trocito de las capturas de los proyectos (`hero-atlas.webp`).
- Al cargar, las teselas vuelan desde el aire hasta formar la cara. El puntero las aparta y al hacer scroll se dispersan.
- **Easter egg:** al hacer clic (o tocar) sobre el retrato, las teselas viajan en una onda desde ese punto y forman a Mishi, el gato; otro clic devuelve el retrato. También funciona con teclado (Tab + Enter).
- Sin WebGL2 se muestra la foto recortada. Con movimiento reducido, el retrato aparece ya formado y quieto.

**Cambiar la foto o el atlas**
- `public/assets/hero-portrait.webp`: foto con **fondo transparente** (cualquier herramienta de quitar fondos sirve), exportada a WebP con alfa, ~760 px de ancho. El busto debe tocar el borde inferior.
- `public/assets/hero-cat.webp`: la figura del easter egg, también con fondo transparente.
- `public/assets/hero-atlas.webp`: collage de 1024×1024 con 4 recortes de capturas de proyectos en cuadrícula 2×2. Conviene usar zonas con color y detalle de interfaz.

## 🧭 Enfoque y trayectoria

- **Forward Deployed Engineering:** el héroe, "Sobre mí" y la insignia giratoria (`RoleBadge`, texto en SVG) reflejan el enfoque actual.
- **En números** (`Stats`): solo cifras con respaldo, cada una con su origen (tiendas en producción, pruebas automatizadas de URBMAN y Merkapital).
- **Servicios** (`Services`): filas numeradas que se despliegan (producto de punta a punta, integraciones y pagos, IA aplicada, datos y finanzas, infraestructura y soporte).
- **Trayectoria** (`Milestones`): hitos de 2026 con una línea que se dibuja con el scroll.
- **Vista previa al compartir:** meta descripción y Open Graph con `public/og-image.jpg` (1200 × 630, generada del héroe).

## 🎞️ Movimiento al hacer scroll

Piezas reutilizables en `src/components/motion/`:
- `SectionHeading`: títulos que suben línea a línea desde detrás de una máscara.
- `ScrollWords`: párrafo que se ilumina palabra a palabra al hacer scroll (Sobre mí).
- `Parallax`: desplaza su contenido más lento que la página.
- `Magnetic`: botones que se acercan un poco al cursor (solo con ratón).

Además: cinta infinita de tecnologías (`TechMarquee`), menú que resalta la sección visible, contadores con aceleración suave y panel de contacto directo. Todo respeta `prefers-reduced-motion`.

## 🎨 Tema Claro/Oscuro

El portafolio incluye un sistema de temas inteligente:
- **Detección automática** - Identifica el tema del sistema operativo
- **Preferencia persistente** - Recuerda la elección del usuario en localStorage
- **Cambio manual** - Botón en la navbar para alternar entre temas
- **Sincronización en tiempo real** - Se actualiza automáticamente si cambia el sistema

## 📱 Responsividad

Optimizado para todos los tamaños de pantalla:
- **Móvil** - Menú lateral, navbar compacto
- **Tablet** - Adaptaciones de espaciado y tamaño
- **Desktop** - Experiencia completa con efectos visuales

## 🚀 Despliegue

El proyecto está configurado para desplegar en:
- **Netlify** (recomendado)
- **Vercel**
- **GitHub Pages**

### Desplegar en Netlify
```bash
npm run build
# Arrastra la carpeta 'dist' a Netlify
```

## 🔗 Enlaces Importantes

- **Sitio en vivo** - https://mcklooy.dev (cuando esté desplegado)
- **LinkedIn** - https://www.linkedin.com/in/mfcorrales/
- **GitHub** - https://github.com/Klooy
- **Email** - mfcorrales26@gmail.com

## 📧 Configuración del Formulario

Para que el formulario de contacto funcione:

1. Visita [Web3Forms](https://web3forms.com)
2. Registrate con tu correo
3. Copia tu Access Key
4. Abre `src/components/Contact.jsx`
5. Reemplaza `"--- ingresa tu access key aquí ---"` con tu clave

```jsx
formData.append("access_key", "TU_CLAVE_AQUI");
```
              # Sección sobre mí
│   │   ├── Certifications.jsx     # Certificaciones con flip 3D 🆕
│   │   ├── Contact.jsx            # Formulario de contacto
│   │   ├── Footer.jsx             # Pie de página
│   │   ├── Header.jsx             # Encabezado principal
│   │   ├── LenisScroll.jsx        # Scroll suave
│   │   ├── Navbar.jsx             # Barra de navegación
│   │   ├── Services.jsx           # Servicios ofrecidos
│   │   └── Work.jsx               # Proyectos destacados
│   ├── App.jsx                    # Componente principal
│   ├── index.css                  # Estilos globales
│   └── main.jsx                   # Punto de entrada
├── public/
│   └── assets/
│       └── CV_MFCF.pdf           # Curriculum vitae 🆕bar.jsx
│   │   ├── Services.jsx
│   │   └── Work.jsx
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── public/
│   └── assets/
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
└── README.md
```

## 🛡️ Licencia

Este proyecto está disponible bajo la Licencia MIT. Siéntete libre de usarlo como referencia o adaptarlo para tu propio portafolio.

## 👤 Autor

**Michael Felipe Corrales Flórez**
- Ingeniero de Sistemas
- Desarrollador Full Stack
- Especialista en C#, ASP.NET, React, Node.js
- Apasionado por crear soluciones tecnológicas innovadoras

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Si tienes sugerencias o encuentras errores, no dudes en abrir un issue.

## 📞 Contacto

¿Tienes un proyecto en mente? ¡Contáctame!
- 📧 Email: mfcorrales26@gmail.com
- 📱 WhatsApp: +57 310 622 6041
- 💼 LinkedIn: [@mfcorrales](https://www.linkedin.com/in/mfcorrales/)

## 🎨 Nuevas Funcionalidades (Enero 2026)

### ✨ Certificaciones Interactivas
- Tarjetas con efecto flip 3D usando CSS transforms
- 5 certificaciones verificables (Coursera + Google Drive)
- Iconos SVG personalizados para cada tipo de certificación
- Descripciones detalladas en el reverso de cada tarjeta
- Botón directo para verificar cada certificado

### 💫 Botón de Descarga CV Mejorado
- Efecto de brillo deslizante animado
- Animación de pulso que se detiene al hover
- Sombra expansiva con resplandor
- Icono con bounce animation
- Escalado más pronunciado (110%)
- Gradiente de fondo con blur

### 🎯 Mejoras de UX
- Navegación más fluida entre secciones
- Efectos hover mejorados en todas las tarjetas
- Mejor contraste para modo oscuro
- Animaciones optimizadas para rendimiento

**Última actualización**: Enero 9,

**Última actualización**: Enero 2026

⭐ Si te gusta este proyecto, ¡considera darle una estrella en GitHub!
