# T-029 · Contenedores de producción
- Estado: Lista · Esfuerzo: M · Ejecuta: 🧠
- Rama: `build/T-029-production-docker` · Depende de: T-021
- Título del PR: `build(infra): add production images and compose`

## Por qué
El Dockerfile de producción usa imágenes sin soporte y copia secretos.

## Incluye
- Imágenes por etapas, sin root y con healthcheck.
- Front servido por Nginx, con la API en el mismo origen.
- Compose de producción con secretos por variable y sin valores por defecto.
- Guía de despliegue.
- De la revisión de T-007: detrás de un proxy TLS, el Swagger de la propia API recibe 403 por CORS (`server.forward-headers-strategy=framework`).

## No incluye
- Desplegar.

## Criterios de aceptación
- [ ] `./scripts/verify.sh` en verde.
- [ ] El compose de producción levanta y el login funciona.
- [ ] Las imágenes no contienen `env.properties` ni `.env`.

## Notas y resultado
- Pendiente.
