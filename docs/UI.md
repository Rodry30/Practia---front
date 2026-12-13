# Practia · Navy on marble

Tema basado en la referencia Calendly proporcionada. Navy #0b3558 para texto,
azul #006bff para acciones, lienzo #f8f9fb y superficies blancas. Botones e inputs
con radio de 8px; tarjetas de 16px y paneles de 24px. Sombras teñidas de azul;
formas cian/magenta exclusivamente decorativas. Fuente Manrope alojada localmente.
La escala editorial se adapta a las pantallas de trabajo y al ancho móvil.

## Iconos Practia Outline

23 dibujos SVG originales en `src/app/shared/components/icon.component.ts`.
Retícula 24×24, trazo 1.7px, extremos y uniones redondos, color heredado.
Marca propia: una P abierta con un check que representa avance.

Uso: importar IconComponent y escribir `<app-icon name="folder" />`.
Los nombres admitidos tienen comprobación de tipos: practia, home, folder,
certificate, review, chat, spark, bell, arrow, chevron, check, lock, mail, eye,
eyeOff, info, alert, logout, menu, close, clock, book y upload.
Los iconos son decorativos para lectores de pantalla. El botón o enlace que los
contenga debe aportar texto visible o aria-label. El favicon usa la misma marca.

## Estados e interacciones

- Login: mensajes por campo después de interacción o envío; correo requerido y
  válido, contraseña requerida. No se imponen reglas de registro al acceso.
- Envío: se evita duplicar solicitudes y se mantienen los valores. Los campos
  son de solo lectura durante la petición. Botón con spinner y estado anunciado.
- Errores: credenciales (401), acceso (403), demasiados intentos (429) y conexión.
  Se permite corregir y reintentar, con el aviso anterior eliminado al editar.
- Navegación diferida: skeleton del espacio mientras se resuelve la ruta;
  desaparece con éxito, cancelación o error. El error permite volver a elegir
  una sección. Sin temporizadores ni esperas artificiales para mostrar skeletons.
- Módulos pendientes: ilustración y aviso Próximamente, sin datos o progresos
  ficticios. La tarjeta de ruta profesional explica las etapas, no su estado real.
- Accesibilidad: enlace para saltar al contenido, foco tras navegar, aria-current,
  aria-busy, alertas y regiones de estado; menú móvil desplegable con aria-expanded.
- Transiciones: entradas suaves de 240ms y hover de 180ms. Con movimiento reducido
  se desactivan animaciones y transiciones. Soporte de colores forzados.

## Comprobar manualmente

1. En /login enviar vacío: ambos mensajes aparecen y el foco va al correo.
2. Probar correo inválido, contraseña vacía y alternar visibilidad con teclado.
3. Probar errores de backend y envío lento: sin solicitudes duplicadas y con
   recuperación del botón. Para éxito se necesita una cuenta real del backend.
4. Iniciar sesión, navegar entre secciones y comprobar foco, skeleton con red
   lenta y aviso ante un chunk fallido. La sesión sigue viviendo en memoria.
5. Comprobar 390px, 768px y escritorio; abrir menú móvil y cerrar al navegar.
6. Activar movimiento reducido y recorrer enlaces/campos usando Tab.

Comandos: `npm run typecheck` y `npm run build`.


Catálogo visual: /icons/index.html. Sprite SVG: /icons/practia-outline.svg.
