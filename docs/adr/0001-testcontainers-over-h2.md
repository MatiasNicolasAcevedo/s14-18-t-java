# ADR 0001 · Testcontainers en lugar de H2
- Estado: aceptada · 2026-12-25 · T-005

## Contexto
El único test necesitaba una PostgreSQL levantada a mano en `localhost:5432`. H2 evitaría Docker, pero el SQL, los tipos y las migraciones no son los mismos que en producción.

## Decisión
Los tests de integración usan una PostgreSQL 16 descartable de Testcontainers. Todas las clases extienden `support/IntegrationTest` y comparten contexto y contenedor, así que la app arranca una sola vez.

## Consecuencias
- Hace falta Docker para correr los tests; no hacen falta ni la base del compose ni `env.properties`.
- La base se comparte: cada test crea sus propios usuarios.
