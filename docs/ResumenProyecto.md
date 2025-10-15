# Resumen ultra-detallado del proyecto web de CONSTRUCCIONES Y REFORMAS JR

## 1. Contexto general
- **Objetivo**: Crear y adaptar un sitio web estático para CONSTRUCCIONES Y REFORMAS JR, enfocado en generar contactos de reformas en Badajoz.
- **Alcance**: Home, servicios (6 secciones), portfolio con casos, páginas legales, contacto y landing de zonas. El blog/guías queda pendiente para la fase con backend.
- **Arquitectura**: HTML/CSS/JS estático con hoja de estilos central (`assets/css/styles.css`) y script de comportamiento (`assets/js/main.js`).

## 2. Identidad visual consolidada
- **Fuentes**: Importadas desde Google Fonts y aplicadas con variables CSS:
  - Titulares → `Manrope` (var(--font-heading)).
  - Texto base → `Source Sans 3` (var(--font-body)).
- **Paleta cromática final**:
  - Primario `#1F3B63` (azul petróleo) y degradado hero `rgba(31,59,99,0.88) → rgba(19,35,61,0.92)`.
  - Secundario `#F3943A` (ámbar) para botones y avisos.
  - Acento `#4AA5A0` usado en detalles (iconos, badges).
  - Neutros `#22242C` (texto), `#F5F6F8` (fondos), `#D3D8E1` (bordes/sombras).
- **Botones y badges**:
  - Botón primario con fondo azul, hover `#14294A`.
  - Botón outline secundario en ámbar y variante blanca para hero.
  - Badges e iconos SVG personalizados con color adaptado a la paleta.
- **Sombra y fondos** revisados para usar variaciones del primario y evitar tonalidades antiguas.

## 3. Hero y elementos destacados
- **Imagen hero**: Reemplazada por `assets/img/gallery/hero-bg.jpg` (derivada de `fondojuan4`) con overlay azul.
- **Formulario hero**: Compactado (gap 0.75 rem, inputs más bajos) y consentimiento rediseñado:
  - Contenedor sombreado, icono de check SVG, texto con enlace a privacidad.
  - Checkbox ampliado (1.1 rem) y alineado verticalmente.
- **Galería “Antes y después”**: Nueva sección en home con collages (`collage-before-after-1.jpg`, etc.) y estilos `.collage-grid`.

## 4. Iconografía y consistencia visual
- **Iconos SVG** integrados en:
  - Badges hero.
  - Tarjetas de servicios, ventajas competitivas y cards de contacto.
  - Pasos de procesos (`.process-steps`).
- **Clases añadidas**: `.icon`, `.collage-grid`, `.form-consent`, con adaptaciones responsivas.
- **Corrección layout**: Ajuste `.step > span` para evitar solapamiento con iconos.

## 5. Formularios y UX
- **Validaciones**: Todos los inputs relevantes usan `required`, placeholders actualizados (`06001`).
- **Consentimiento**: Mismo patrón en home y contacto.
- **Contact options**: Tarjetas estilizadas con la nueva paleta.

## 6. Contenido y geolocalización
- **Cambio de plaza**: Todo el sitio migra de Madrid a **Badajoz**:
  - Títulos, meta descriptions, OG tags, structured data, textos, listados y testimonios.
  - Sin sede física: se eliminan direcciones y mapa, reforzando el servicio itinerante desde Badajoz.
  - Región en JSON-LD → `Extremadura`; áreas servidas actualizadas a Badajoz, Mérida, Almendralejo, etc.
- **Zonas**: `zonas/reformas-badajoz.html` reemplaza a la antigua landing:
  - Contenido nuevo para barrios locales, municipios y tabla de licencias.
  - Breadcrumbs, títulos y enlaces en sitemap y home actualizados.
- **Portfolio**: Cada caso reubicado en entornos reales de Badajoz (Centro histórico, Las Vaguadas, Santa Marina, calle Menacho, etc.) con descripciones y timelines adaptados.
- **Servicios**: Tarjetas, ejemplos y secciones de procesos hablan de zonas y requisitos de Badajoz.
- **Legales**: Responsable actualizado a “Juan Martínez García (CONSTRUCCIONES Y REFORMAS JR)”, NIF genérico, jurisdicción Badajoz.

## 7. Mensajes comerciales y FAQ
- **Financiación**: eliminado todo ofrecimiento directo; ahora se indica que no se gestiona financiación y se orienta al cliente para consultar bancos.
- **Contenido experto**: Redescripción de misión (“autónomo con red de colaboradores”), cards de ventajas (`Servicio postventa`, etc.).
- **Badges hero**: Sustituidos por mensajes verificables (trato directo, selección de colaboradores, reportes opcionales).
- **Blog/Guías**: Se elimina temporalmente del front hasta lanzar el backend; enlaces y sitemap actualizados.

## 8. Estructura de assets
- **Imágenes**:
  - `assets/img/gallery/hero-bg.jpg` → hero.
  - `assets/img/gallery/collage-before-after-*.jpg` → galería.
  - `assets/img/gallery/living-floor.jpg`, `floor-close.jpg`, etc. → reforzados en tarjetas.
  - Carpetas `assets/img/process/` (pladur, tabique, comercial, patio) y `assets/img/gallery/` gestionadas como repositorio visual.

## 9. Scripts y funcionalidad
- **`assets/js/main.js`**: Se mantiene la lógica original (toggle menú, banner cookies, formulario simulado) sin cambios funcionales después de la última revisión.

## 10. Navegación y enlaces
- **Hero CTA**: Llama y WhatsApp con prefijo +34.
- **Zona**: Botón “Ver cobertura completa” apunta a `zonas/reformas-badajoz.html`.
- **Sitemap**: Incluye la nueva URL de zonas.
- **Formularios**: Placeholder de CP y mensaje de contacto actualizados a Badajoz.

## 11. Documentos y archivos añadidos
- `docs/ResumenProyecto.md` (este documento).
- Creación de `zonas/reformas-badajoz.html` y eliminación/renombrado del antiguo archivo de Madrid.

## 12. Tareas pendientes o notas finales
- Optimización de imágenes (hero y collages) para reducir peso si se desea.
- Sustituir el ID `G-XXXXXXX` por el real de GA4 y conectar formularios a backend/CRM.
- Revisar materiales “casos” si se añaden nuevos proyectos reales en Badajoz.

## 13. Panel de administración (nuevo)
- Carpetas añadidas: `admin/` con `index.html`, `css/admin.css`, `js/admin.js`.
- Navegación lateral con tres secciones: Panel, Facturación y Preferencias.
- **Facturación**: generador completo de presupuestos/facturas con partidas dinámicas, IVA, retenciones, recargo de equivalencia, estados, previsualización DIN A4, impresión y exportación a PDF.
- **Historial local**: guardado de documentos en `localStorage`, filtrado por estado, carga/edición y borrado seguro.
- **Autosave y numeración**: borrador automático opcional, numeración correlativa configurable (prefijo + secuencia) y recuperación tras reinicio del navegador.
- **Preferencias**: gestión de formato numérico, moneda por defecto, autosave y reinicio de parámetros. Todo funciona 100 % en local, sin backend.
