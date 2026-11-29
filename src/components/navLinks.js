// Secciones de la página, en orden. Las usan el menú y el pie de página.
export const LINKS = [
  { id: 'top', label: 'Inicio', mobile: 'Inicio' },
  { id: 'about', label: 'Sobre mí', mobile: 'Sobre mí' },
  { id: 'services', label: 'Servicios', mobile: 'Servicios' },
  { id: 'work', label: 'Proyectos', mobile: 'Mis proyectos' },
  // En escritorio no cabe un enlace más: allí "Trayectoria" cuenta como "Proyectos".
  { id: 'trayectoria', label: 'Trayectoria', mobile: 'Trayectoria', desktop: false },
  { id: 'certifications', label: 'Certificaciones', mobile: 'Certificaciones' },
  { id: 'contact', label: 'Contacto', mobile: 'Contáctame' },
];

export const DESKTOP_LINKS = LINKS.filter((link) => link.desktop !== false);
