# Cambios

Formato de [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y [versionado semántico](https://semver.org/lang/es/).

## [Sin publicar]

Va a ser `1.0.0`: [borrador de las notas](docs/releases/v1.0.0.md). Los cambios son respecto de la versión del equipo, de 2024.

### Agregado
- Límites de pérdida por día, de apuesta y de tiempo de juego. Bajarlos rige en el momento; subirlos, a las 24 horas.
- Pausas de 1, 7 o 30 días, y un descanso de 15 minutos al llegar al tiempo de juego.
- Probabilidad, pago y pérdida promedio a la vista antes de cada apuesta.
- Los juegos Dice Aware (dados) y Slot Care (tragamonedas), además de la ruleta.
- Historial y estadísticas de 7 y 30 días, con el resultado esperable y su equivalente en dinero.
- Foro con categorías, me gusta, comentarios, edición y borrado.
- Soporte y líneas públicas de ayuda.
- Demo sin servidor, con la API simulada en el navegador y un recorrido guiado.
- Imágenes de producción con Nginx, HTTPS automático y guía de despliegue.
- Pruebas del back con PostgreSQL real, del front y de punta a punta.

### Cambiado
- Pantallas nuevas para celular y escritorio, con la identidad visual original y accesibles con teclado y lector de pantalla.
- Java 21, Spring Boot 4.2, React 19, TypeScript 6, Vite 8 y Tailwind 4. La base se crea y se actualiza con migraciones de Flyway.
- Los errores de la API tienen un solo formato (`application/problem+json`) y dicen qué campo está mal.
- El registro pide la fecha de nacimiento en lugar de la edad.

### Corregido
- Se puede entrar desde la app: el front llamaba a direcciones que la API ya no tenía.
- En los dados, apostar al 7 ganaba siempre a la larga: cada suma paga ahora según su probabilidad.
- Dos apuestas a la vez ya no gastan los mismos créditos.

### Seguridad
- Cada persona ve y cambia solo lo suyo, y nadie puede sumarse créditos por la API.
- El secreto de sesión y las credenciales salen del entorno. La contraseña de mail que quedó en el historial de 2024 hay que rotarla ([T-010](docs/tasks/T-010-rotate-leaked-mail-credentials.md)).
