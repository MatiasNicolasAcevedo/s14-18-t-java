# T-023 · API del foro y del soporte
- Estado: En revisión · Esfuerzo: M · Ejecuta: 🧠
- Rama: `feat/T-023-community-api` · Depende de: T-021
- Título del PR: `feat(server): finish forum and support endpoints`

## Por qué
El foro no tiene fechas, categorías ni me gusta, y el soporte no guarda nada si el mail falla.

## Incluye
- Publicaciones con fecha, categoría, paginado, comentarios y me gusta.
- Soporte guardado siempre; el mail es un aviso aparte, con Mailpit en local.
- Datos de demo sin nombres de personas reales ni testimonios presentados como verdaderos.

## No incluye
- Panel de moderación.

## Criterios de aceptación
- [x] `./scripts/verify.sh` en verde.
- [x] Nadie publica en nombre de otro (test).
- [x] Con el SMTP caído, el pedido de soporte queda guardado (test).

## Notas y resultado
- El front todavía no usaba el foro ni el soporte de la API, así que las rutas pasan a `/posts` y `/comments` sin mantener las viejas. Se retiraron los listados globales de comentarios.
- Un pedido de soporte responde 204 aunque el mail falle: ya quedó guardado. El SMTP tiene 5 segundos para contestar.
- Las horas viejas se guardaron sin zona y se toman como UTC.
- Los usuarios de ejemplo nuevos aparecen en una base vacía: `docker compose down -v` para verlos en una que ya existía.
- Las jugadas de ejemplo de Mora pierden 130 créditos en un mes, cerca de los 126 que predice la matemática.
