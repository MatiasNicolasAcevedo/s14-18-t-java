# T-029 · Contenedores de producción
- Estado: Hecho (PR [#16](https://github.com/MatiasNicolasAcevedo/s14-18-t-java/pull/16)) · Esfuerzo: M · Ejecuta: 🧠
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
- [x] `./scripts/verify.sh` en verde.
- [x] El compose de producción levanta y el login funciona.
- [x] Las imágenes no contienen `env.properties` ni `.env`.

## Notas y resultado
- Una sola imagen por parte, para local y producción: se fueron los `Dockerfile.dev`.
- El front y la API comparten origen. Nginx agrega CSP y las demás cabeceras; los archivos con hash se guardan un año y `index.html` no.
- De la revisión: Nginx vuelve a resolver el nombre del back, así que sobrevive a un cambio de IP, y la guía dice qué cabeceras tiene que mandar un proxy propio.
- HTTPS con Caddy en el perfil `tls`, probado con `localhost` y su certificado propio. Falta probarlo con un dominio real.
- Probado con el compose de producción: registro, login, una partida, soporte sin cuenta de mail, Swagger por HTTPS, otro origen rechazado (403), copia y recuperación de la base, y el arranque sin secretos (no levanta).
- En la nube, las imágenes se construyeron con el certificado del proxy agregado a copias locales de las imágenes base; eso no se commitea.
