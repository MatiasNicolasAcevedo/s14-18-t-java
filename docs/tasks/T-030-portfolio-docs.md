# T-030 · README, capturas y v1.0.0
- Estado: Hecho (PR [#19](https://github.com/MatiasNicolasAcevedo/s14-18-t-java/pull/19)) · Esfuerzo: M · Ejecuta: 🧠
- Rama: `docs/T-030-portfolio-docs` · Depende de: T-013, T-028, T-029
- Título del PR: `docs: present the project for portfolio`

## Por qué
El README describe un proyecto a medio hacer.

## Incluye
- README nuevo con capturas actuales, arquitectura y créditos del equipo de 2024.
- CHANGELOG y notas de v1.0.0.

## No incluye
- Publicar el release: lo hace Matias.

## Criterios de aceptación
- [x] Todos los pasos del README corridos desde un clon limpio.
- [x] Todos los enlaces internos existen.

## Notas y resultado
- Capturas y recorrido animado hechos sobre el build de la demo, con su aviso oculto: son las mismas pantallas que la app local. Los datos de ejemplo también, salvo el mes de jugadas de Mora, que se sortea aparte.
- Probado desde un clon limpio: opción A (contenedores) y opción B (`dev.sh`, que hace el paso a paso), login por API, Swagger, Mailpit y `verify.sh`.
- Enlaces internos comprobados con un script: ninguno roto.
- La tabla del equipo reemplaza las fotos enlazadas de otros sitios. El sitio viejo ya no se enlaza (T-017).
- Versión 1.0.0 en `pom.xml` y `package.json`. El tag lo crea Matias.
- Queda para cuando exista el repositorio de las demos: el enlace a la demo online arriba del README.
