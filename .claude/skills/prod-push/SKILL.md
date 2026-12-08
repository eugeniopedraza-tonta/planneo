---
name: prod-push
description: Publica los cambios de Planneo en https://www.planneo.com.mx. Revisa que el sitio compile, sube el código a la rama main de GitHub, sigue el deploy de Vercel hasta el final, arregla por su cuenta los errores que aparezcan y confirma que el cambio ya se ve en la página en vivo. Pensado para alguien que no programa. Úsalo cuando el usuario escriba /prod-push o pida publicar, subir o mandar a producción sus cambios.
disable-model-invocation: true
---

# prod-push: publicar Planneo en producción

Quien usa este skill **no es programador**. Su única preocupación es: "¿ya se ve mi cambio en planneo.com.mx?". Tu trabajo es llevarlo de "tengo cambios en mi compu" a "está publicado y lo comprobé", resolviendo tú los problemas técnicos.

## Cómo hablarle al usuario

- En español, frases cortas, sin jerga. Di "la página", "tus cambios", "la versión anterior". Evita "commit", "merge", "build", "branch". Si hace falta, explica en una línea ("guardé tus cambios en GitHub").
- Avisa el avance en una línea por paso: `1/5 Revisando que todo funcione…`.
- Nunca le pidas que corra comandos ni que lea código. Si algo requiere que él haga algo (un login, revisar un enlace), dale instrucciones de un clic.
- Si algo falla y tú lo arreglas, cuéntaselo en una frase ("había un error de escritura en el catálogo; lo corregí").

## Reglas que no se rompen

1. **Nunca** `git push --force`, `--force-with-lease`, `git reset --hard` sobre main, ni reescribir historia. Si GitHub rechaza el push, se integra lo nuevo (merge) y se vuelve a intentar.
2. **Nunca** subir secretos: archivos `.env*`, llaves, tokens, `credentials*.json`, `.claude/settings.local.json`. Si aparecen en los cambios, quítalos del commit y avisa.
3. **Nunca** borrar ramas, apagar reglas de lint de forma general, ni poner `// @ts-ignore` o `eslint-disable` en masa para "pasar" un error. Arregla la causa. Un `eslint-disable-next-line` puntual con su motivo está bien si es un falso positivo claro.
4. Los arreglos automáticos son **mínimos**: lo justo para que compile y funcione. No cambies el diseño, los textos ni el comportamiento que el usuario quería publicar.
5. **Una sola confirmación** antes de publicar (paso 3). Después de esa confirmación ya no preguntes: trabaja hasta terminar.
6. Máximo **3 rondas** de arreglo por etapa. Si a la tercera sigue fallando, para y explica (ver "Si no se pudo").

## Pasos

### 0. Preparación (en silencio)

- Ubica el proyecto. Si la carpeta actual no es el repo de Planneo (su `origin` debe ser `…/planneo.git`), búscalo: primero `~/mvp/planneo`, luego `find ~ -maxdepth 4 -type d -name planneo -not -path "*/node_modules/*"` y quédate con el que tenga ese remoto. Si no lo encuentras, pregúntale al usuario dónde está. Trabaja siempre desde su raíz (`git rev-parse --show-toplevel`), con `cd <raíz> && …` en cada comando.
- Los scripts de este skill están en la carpeta `scripts/` junto a este archivo (el "Base directory" que se muestra al cargar el skill). Llámalos con esa ruta absoluta; abajo aparece como `$SKILL_DIR`.
- `gh auth status`. Si no hay sesión, pídele al usuario que escriba `! gh auth login` y siga los pasos del navegador; luego continúa.
- `git fetch origin`. Anota la rama actual (`git branch --show-current`).
- Si hay un merge o rebase a medias (`git status`), resuélvelo antes de seguir (`resolving-merge-conflicts` si hace falta).

### 1/5 Revisando que todo funcione

En la raíz del proyecto:

```bash
pnpm install --frozen-lockfile   # si falla porque el lockfile cambió: pnpm install
pnpm lint
npx tsc --noEmit
pnpm build
```

Si algo falla: lee el error, arregla el código, vuelve a correr **todo** el bloque. Hasta 3 rondas. Antes de editar código de Next.js, consulta `node_modules/next/dist/docs/` (esta versión de Next tiene cambios incompatibles, ver AGENTS.md).

### 2/5 Preparando el resumen

- Cambios pendientes: `git status --porcelain` y lo que la rama actual tiene que main no: `git diff --stat origin/main...HEAD` más lo no guardado.
- Revisa que no haya secretos (regla 2).
- Escribe un resumen **por página o sección**, en lenguaje del usuario: "Catálogo: nuevo selector de servicios", "Perfil de músicos: botón para escuchar audio". Máximo 6 puntos.
- **Detecta cambios grandes.** Es grande si se cumple cualquiera:
  - se borran más de 20 archivos respecto a `origin/main`,
  - desaparece alguna página que hoy existe en producción (compara las carpetas de rutas en `src/app` entre `origin/main` y lo que se va a publicar),
  - se quitan dependencias o integraciones (Supabase, Resend, pagos, autenticación) de `package.json`.
  Si es grande, dilo claramente en el resumen: qué páginas o funciones **dejarán de existir** en planneo.com.mx.

### 3/5 Confirmación (la única pregunta)

Muestra el resumen y pregunta con `AskUserQuestion`:

- "Publicar ahora" (recomendado si no es un cambio grande)
- "Todavía no"

Si es un cambio grande, la pregunta debe nombrar lo que se pierde (p. ej. "Esto reemplaza la versión actual de planneo.com.mx por la demo: desaparecen el login real y el panel conectado a Supabase. ¿Publicar?"). Si responde "Todavía no", termina sin tocar nada.

### 4/5 Subiendo a GitHub

1. Guarda los cambios pendientes: `git add -A` (sin secretos) y `git commit` con un mensaje en español que describa el cambio, terminado con las líneas de atribución que indique el sistema.
2. Integra lo último de producción: `git merge origin/main --no-edit`. Si hay conflictos, resuélvelos respetando ambos lados (lo nuevo del usuario manda en lo que él cambió). Si el merge trajo cambios, repite el paso 1/5 completo.
3. Publica: `git push origin HEAD:main`. Si la rama actual no es main, también `git push origin HEAD` para que su rama quede al día.
4. Si el push es rechazado (alguien más publicó entretanto): `git fetch origin`, vuelve al punto 2. Hasta 3 veces.
5. Anota el SHA publicado: `git rev-parse HEAD`.

### 5/5 Esperando a Vercel y comprobando la página

1. Sigue el deploy (corre en segundo plano o con timeout de 10 min; tarda de 1 a 5 min normalmente):
   ```bash
   $SKILL_DIR/scripts/watch-deploy.sh <sha>
   ```
   La última línea dice el resultado:
   - `READY <url>`: el deploy terminó. Sigue al punto 2.
   - `FAILED …`: Vercel no pudo construir la página. Ve a "Si Vercel falla". **La página en vivo sigue mostrando la versión anterior**; díselo al usuario para que esté tranquilo.
   - `NOT_STARTED`: Vercel no tomó el commit en 5 min. Revisa `gh api repos/<repo>/commits/<sha>/status` y `.../check-runs`. Puede ser un "Ignored Build Step" o la integración desconectada; explícale al usuario que hay que revisar la conexión de Vercel con GitHub (el dueño del proyecto en Vercel).
   - `TIMEOUT`: vuelve a correr el script una vez más.
2. Comprueba la página en vivo. Elige un **texto visible nuevo** de este cambio (un título o etiqueta añadido en el diff que se renderice en el servidor) y las rutas que tocó el cambio:
   ```bash
   $SKILL_DIR/scripts/verify-live.sh "<texto nuevo>" / /ruta-cambiada
   ```
   - `LIVE_OK`: publicado y comprobado.
   - `LIVE_STALE`: responde pero el texto no aparece. Prueba con otro texto (puede que se pinte solo en el navegador) y vuelve a intentar. Si con dos textos sigue igual, dilo con honestidad: "Vercel dice que está publicado, pero aún no veo el cambio; puede ser caché. Recarga en unos minutos".
   - `LIVE_BROKEN`: la página nueva da error. Ve a "Si la página quedó rota".
3. Si tienes herramientas de navegador o Chrome headless, toma una captura de la página cambiada y muéstrasela.

## Si Vercel falla

Los logs de Vercel no se leen con `gh`. Para encontrar el error:

1. Reproduce el build limpio igual que Vercel: `rm -rf .next && pnpm install --frozen-lockfile && pnpm build`. Revisa también diferencias de entorno: versión de Node (`engines` en package.json), variables `NEXT_PUBLIC_*` que el código lee (si faltan en Vercel, no las puedes poner tú: explícale al usuario cuáles y que las agregue el dueño del proyecto en Vercel, Settings → Environment Variables).
2. Si existe el CLI de Vercel con sesión (`vercel whoami`), usa `vercel inspect <url> --logs` para leer el error exacto.
3. Si no reproduces el error, pídele al usuario: "Abre este enlace, copia el mensaje en rojo y pégamelo aquí" con el `log_url`.
4. Arregla, guarda en un **commit nuevo** (nunca reescribas), `git push origin HEAD:main` y vuelve a 5/5. Hasta 3 rondas.

## Si la página quedó rota

Si el deploy terminó pero la página en vivo da errores (`LIVE_BROKEN`) y no es un arreglo de un minuto:

1. Restaura la versión anterior **sin borrar nada**: `git revert --no-edit <sha>` (o `git revert -m 1 <sha>` si es un merge), `git push origin HEAD:main`, y sigue el deploy con `watch-deploy.sh` hasta `READY`.
2. Confirma con `verify-live.sh "" /` que la página volvió a funcionar.
3. Explícale al usuario: "Tu cambio rompía la página, así que la regresé a como estaba. Tus cambios no se perdieron." Luego investiga el error, arréglalo y ofrece volver a publicar.

## Si no se pudo

Después de 3 rondas sin éxito en cualquier etapa, para y dale al usuario:

- Qué intentaste, en 2 o 3 frases simples.
- En qué estado está la página en vivo (sigue la versión anterior / está restaurada).
- Qué hace falta y quién lo puede hacer (p. ej. "falta una variable en Vercel; pásale este mensaje a Eugenio:" y un texto listo para copiar).

## Mensaje final

Cuando todo salió bien, termina con:

```
✅ Publicado y comprobado en https://www.planneo.com.mx
Lo que cambió:
• …
• …
(Tardó X min. Si no lo ves, recarga la página con Cmd+Shift+R.)
```

No digas "publicado" si no viste `READY` **y** `LIVE_OK`. Si solo tienes uno de los dos, dilo así.
