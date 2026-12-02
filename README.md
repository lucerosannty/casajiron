# Casa Jirón · App móvil de Autogestión Cultural (prototipo académico)

App móvil (PWA) interactiva en HTML + CSS + JavaScript puros, pensada para usarse en el celular (pestañas inferiores, hojas deslizables, botón flotante, gestos). Sin backend, sin base de datos, sin claves.
Todos los datos son ficticios y viven en el navegador (localStorage opcional).

## Cómo usarlo
- En el celular: publicala (GitHub Pages / Cloudflare Pages), abrí el enlace y elegí "Agregar a pantalla de inicio" (Compartir en iPhone, menú ⋮ en Android): se abre a pantalla completa, como una app.
- En la computadora se adapta a pantalla ancha: menú lateral fijo, contenido amplio y ventanas centradas.
- Cuentas por vista: la vista de coordinación solo admite cuentas de Coordinación (Luz) y la vista de integrante solo admite integrantes. Para cambiar de vista hay que cerrar sesión.
- Abrí `index.html` con doble clic (funciona sin servidor).
- Para publicarlo gratis: subí la carpeta a GitHub Pages o a Cloudflare Pages (proyecto estático, sin comando de build, directorio de salida `/`).

## Recorrido sugerido para la exposición
1. Pantalla de bienvenida → elegir un integrante (por ejemplo Tomás) → "Ingresar a la plataforma".
2. Dashboard: indicadores y puestos pendientes.
3. Tocá "Cubrir un puesto pendiente" (o Ver evento en uno incompleto).
4. "Tomar turno" → cambia la cobertura, aparece el toast y el turno queda en "Mis turnos".
5. Volver a Inicio: los indicadores se actualizaron (turnos disponibles 12 → 11).
6. "¿Qué problema resolvemos?": comparación Antes vs. Después.

## Notas
- "Restablecer demo" (abajo en el menú lateral) vuelve a los datos iniciales y recalcula las fechas a partir del día actual.
- Las fechas de los eventos se generan relativas al día en que se carga o restablece la demo, para que siempre sean "próximas".
- Modo oscuro y claro: botón "Modo claro / Modo oscuro" en la barra superior y en la pantalla de bienvenida (se recuerda la elección).
- Fuentes: se cargan de Google Fonts (gratis, sin clave). Sin conexión se usa una tipografía del sistema.

## Navegación
- Pestañas abajo: Inicio, Calendario, Mis turnos, Cobertura y Más (Eventos, Inventario, Asistencia, Reservas, ¿Qué problema resolvemos?).
- Arriba a la derecha, tu perfil: cambiar de integrante, vista de coordinación/integrante, modo claro/oscuro, restablecer demo y salir.
- Las ventanas son hojas que suben desde abajo; se cierran arrastrando hacia abajo o con la X.

