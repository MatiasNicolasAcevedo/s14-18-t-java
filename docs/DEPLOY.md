# Despliegue

Guía para poner la app en un servidor propio con Docker. Un solo archivo, [`docker-compose.prod.yml`](../docker-compose.prod.yml), levanta la base, el back y el front. El front (Nginx) atiende todo: sirve la SPA y le pasa `/v1/api` al back, así que hay un solo origen y no hace falta CORS.

```mermaid
flowchart LR
  N[Navegador] -->|HTTPS| P["proxy (Caddy)<br/>perfil tls"]
  P --> C["client (Nginx)<br/>SPA"]
  C -->|/v1/api| S["server<br/>Spring Boot"]
  S --> D[("db<br/>PostgreSQL")]
```

Solo el proxy queda abierto a internet. La base y el back no publican puertos.

## Requisitos

- Un servidor Linux con Docker y Compose v2 (2 GB de memoria alcanzan para compilar).
- Para HTTPS: un dominio que apunte al servidor y los puertos 80 y 443 abiertos.

## Primera vez

1. Clonar el repo en el servidor y crear la configuración:

```bash
cp deploy.env.example deploy.env && chmod 600 deploy.env
```

2. Completar `deploy.env`. Los comandos para generar cada secreto están en el archivo. No reutilices los valores locales. `DOMAIN` es obligatorio para el HTTPS automático: vacío, el sitio solo atiende en `localhost`.

3. Levantar con HTTPS automático (Caddy pide y renueva el certificado):

```bash
docker compose -f docker-compose.prod.yml --env-file deploy.env --profile tls up -d --build --wait
```

**Resultado esperado:** `db`, `server` y `client` en `Healthy`, y la app en `https://TU-DOMINIO`. Si falta un secreto, no arranca y dice cuál.

Si el servidor ya tiene su propio proxy con HTTPS, sacá `--profile tls` y apuntalo a `127.0.0.1:8080` (o al `PORT` elegido). Tiene que conservar `Host` y mandar `X-Forwarded-Proto` (en Nginx, `proxy_set_header Host $http_host;` y `proxy_set_header X-Forwarded-Proto $scheme;`): sin eso, el login responde 403 «Invalid CORS request».

## Primer administrador

Registrate desde la web y después, en el servidor, cambiá el rol con tu mail:

```bash
docker compose -f docker-compose.prod.yml --env-file deploy.env exec db psql -U aware -d aware_gaming -c "UPDATE \"user\" SET role = 'ADMIN' WHERE email = 'TU-MAIL'"
```

`UPDATE 1` confirma el cambio.

> No actives `DEMO_DATA` en un sitio público: crea cuentas, incluida una ADMIN, con una contraseña que está en este repo. El compose de producción no la pasa.

## Actualizar

```bash
git pull
docker compose -f docker-compose.prod.yml --env-file deploy.env --profile tls up -d --build --wait
```

Las migraciones de la base (Flyway) corren solas al arrancar el back. Hacé una copia antes.

## Copias de seguridad

Guardar:

```bash
docker compose -f docker-compose.prod.yml --env-file deploy.env exec -T db pg_dump -U aware -Fc aware_gaming > aware-$(date +%F).dump
```

Recuperar **borra los datos actuales**. Primero comprobá que la copia esté entera:

```bash
docker compose -f docker-compose.prod.yml --env-file deploy.env exec -T db pg_restore -f /dev/null < aware-AAAA-MM-DD.dump && echo "copia entera"
```

Si no dice «copia entera», no sigas. Si lo dice:

```bash
docker compose -f docker-compose.prod.yml --env-file deploy.env stop server
docker compose -f docker-compose.prod.yml --env-file deploy.env exec -T db dropdb -U aware --maintenance-db=postgres --force aware_gaming
docker compose -f docker-compose.prod.yml --env-file deploy.env exec -T db createdb -U aware --maintenance-db=postgres aware_gaming
docker compose -f docker-compose.prod.yml --env-file deploy.env exec -T db pg_restore -U aware -d aware_gaming --single-transaction < aware-AAAA-MM-DD.dump
```

Y volvé a arrancar el back:

```bash
docker compose -f docker-compose.prod.yml --env-file deploy.env start server
```

### Volver a una versión anterior

Hace falta la copia de antes de actualizar.

1. Recuperala con los pasos de arriba, **sin el último** (`start server`): el contenedor que ya está es el de la versión nueva y volvería a migrar la base.
2. Pasá a la versión anterior con `git checkout <commit>`.
3. Construila y arrancala con el comando `up` de [Actualizar](#actualizar), sin el `git pull`.

La base se vacía entera porque una tabla agregada por la versión nueva haría fallar la recuperación.

La copia tiene mails y DNI: guardala fuera del servidor y del repo (git ignora los `.dump`).

## Ver qué pasa

| Qué | Comando |
|---|---|
| Estado | `docker compose -f docker-compose.prod.yml --env-file deploy.env ps` |
| Registros del back | `docker compose -f docker-compose.prod.yml --env-file deploy.env logs --tail 100 server` |
| Apagar, sin borrar datos | `docker compose -f docker-compose.prod.yml --env-file deploy.env --profile tls down` |

El estado del back lo da su healthcheck (`ps`). `/actuator/health` no sale por Nginx: ahí responde la SPA, siempre con 200.

`down -v` borra la base. Cambiar `DB_PASSWORD` con la base ya creada no la cambia adentro de PostgreSQL. Cambiar `JWT_SECRET` cierra todas las sesiones.

## Qué falta para un uso real

Es un proyecto de portfolio con créditos virtuales. Antes de abrirlo a público real harían falta, como mínimo, límite de intentos en el login, verificación de identidad y edad, y monitoreo.
