# Notas para Pedraza

Resumen técnico de las ramas locales de diciembre de 2026. Nada está en `main` ni publicado.

## Ramas (cada una sale de la anterior)

1. `diseno-login-y-paneles`: login con código, perfil y configuración del proveedor.
2. `fase-1-seguridad`: accesos de demo cerrados fuera de pruebas.
3. `fase-2-whatsapp`: botón único, registro de clicks, barra fija en celular.
4. `fase-3-testimonios`: reseñas detrás de un interruptor.
5. `fase-4-detalles`: globo, fechas, filtros en la URL, 404, títulos.
6. `fase-5-configuracion`: configuración de admin, avisos, privacidad, `/preferencias`, filtro de invitados.

La última contiene todo.

## Lo más importante: esto sigue siendo una demo

- El estado vive en `localStorage` (`planneo-mvp-v1`, en `src/lib/store.ts`). No hay base de datos, correos ni autenticación real.
- Ocultar los accesos de demo cierra la interfaz. **No es seguridad**: la sesión se puede escribir a mano en el navegador.
- `/registrarme` no manda la solicitud a nadie, tampoco en la versión publicada hoy.
- La app con Supabase está en el historial, en `35adab0`: login con código, revisión de roles en `src/proxy.ts`, 16 migraciones, clicks como leads, importación de CSV como borrador. El commit `d10c702` la reemplazó por la demo.

**Decisión pendiente:** recuperar esa app y ponerle estas pantallas (recomendado), o seguir con la demo.

## Variables

| Variable | Efecto |
|---|---|
| `NEXT_PUBLIC_DEMO_ACCESS` | Sin definir: se entra a los paneles con un correo de ejemplo y el código, pero el login no los muestra. `on`: además los muestra. `off`: nadie entra. |
| `NEXT_PUBLIC_FEATURE_REVIEWS=on` | Vuelve a mostrar las reseñas. |

Las dos se leen al compilar.

## Qué datos necesitaría el servidor (propuesta, sin migraciones)

Comparar primero con las 16 migraciones de `35adab0`; varios ya pueden existir.

- **Proveedor:** tipos de evento, servicios, zonas extra, dirección, capacidad, redes, preguntas frecuentes, mensaje de WhatsApp, horario, tiempo de respuesta.
- **Pausa:** motivo y fecha de regreso. Reactivar con una tarea programada; hoy ocurre al abrir el sitio.
- **Cuenta (privado):** correo de acceso, responsable, teléfono, avisos elegidos.
- **Click a WhatsApp:** proveedor, fecha y página de origen. Sin datos del cliente.
- **Solicitud:** datos del registro, estado, motivo, mensaje, quién decidió y cuándo.
- **Testimonio:** proveedor, texto, autor, tipo de evento, fecha del consentimiento, oculto.
- **Sitio:** destacados, zonas, meta, plantillas y motivos de rechazo.
- **Equipo:** correo y rol. Los permisos por rol se deben validar en el servidor; hoy solo se guarda el rol.

## Detalles útiles

- Las páginas son estáticas. No usar `new Date()` al renderizar: queda fija la fecha del build. Usar `useToday()` o `todayISO()` (hora de Monterrey).
- Los teléfonos de ejemplo nunca abren WhatsApp (`isSampleNumber`), porque podrían ser de alguien.
- Las métricas de ejemplo salen de `src/lib/metrics.ts`. Panel y admin leen de ahí.
- Todo el sitio sigue con `noindex`. Quitarlo cuando haya proveedores reales.
- Textos legales: `src/content/legal.ts`. Siguen como borrador y un párrafo todavía menciona reseñas.
