# T-027 · Foro y soporte en la interfaz
- Estado: En revisión · Esfuerzo: M · Ejecuta: 🧠
- Rama: `feat/T-027-client-community` · Depende de: T-023, T-024
- Título del PR: `feat(client): connect forum and support to the api`

## Por qué
El foro es una maqueta y el soporte no tiene pantalla.

## Incluye
- Lista, lectura, publicación, comentarios y me gusta.
- Soporte con líneas oficiales de ayuda, verificadas y con fuente.

## No incluye
- Chat privado y café virtual.

## Criterios de aceptación
- [x] `./scripts/verify.sh` en verde.
- [x] Capturas a 375 y 1280 px, sin scroll horizontal desde 320 px.
- [x] Cada línea de ayuda enlaza a su fuente oficial.

## Notas y resultado
- Pantallas: `/foro`, `/foro/nuevo`, `/foro/:id`, `/foro/:id/editar`, `/soporte` y `/ayuda`, que se lee sin cuenta y está en la portada.
- La categoría y la página del foro van en la dirección, así que al volver de un tema la lista sigue igual.
- Cada persona edita y borra lo suyo. El equipo puede borrar lo ajeno, pero no editarlo, como en la API.
- El panel muestra los tres últimos temas. Los avisos de descanso y de pausa enlazan a la ayuda.
- Líneas de ayuda, comprobadas el 2026-12-26 en páginas oficiales: 141 de Sedronar, 0800-444-4000 de la Provincia de Buenos Aires y 0800-666-6006 de la Ciudad. Conviene repasarlas antes de cada versión.
- De la revisión: el foco queda en «Comentarios» al borrar uno (la ventana se cierra antes de moverlo), si falla «Me gusta» se avisa, y las líneas citan los diez centros de la Provincia y el sitio de LOTBA, comprobados el 2026-12-28.
- Se fueron las pantallas y los nombres de color de 2024 que quedaban.
- Probado en Chromium a 320 px contra el back real: publicar, corregir, comentar, dar me gusta, borrar y escribir a soporte.

| Foro | Tema | Soporte |
|---|---|---|
| ![Foro en celular](../images/T-027-foro-375.webp) | ![Tema en celular](../images/T-027-post-375.webp) | ![Soporte en celular](../images/T-027-soporte-375.webp) |

![Foro en escritorio](../images/T-027-foro-1280.webp)

![Soporte en escritorio](../images/T-027-soporte-1280.webp)
