# T-023 · API del foro y del soporte
- Estado: Lista · Esfuerzo: M · Ejecuta: 🧠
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
- [ ] `./scripts/verify.sh` en verde.
- [ ] Nadie publica en nombre de otro (test).
- [ ] Con el SMTP caído, el pedido de soporte queda guardado (test).

## Notas y resultado
- Pendiente.
