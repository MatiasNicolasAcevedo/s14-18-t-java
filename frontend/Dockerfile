# Imagen del front, la misma en local (`docker compose --profile app`) y en producción (docs/DEPLOY.md).
# Nginx sirve la app y pasa la API al back: para el navegador es todo el mismo sitio.
FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Vite incrusta la dirección al compilar. Relativa, sirve para cualquier dominio.
ENV VITE_API_URL=/v1
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.30-alpine
COPY nginx/default.conf.template /etc/nginx/templates/
COPY nginx/security-headers.conf /etc/nginx/
COPY --from=build /app/dist /usr/share/nginx/html
ENV API_ORIGIN=http://server:8080
EXPOSE 8080
HEALTHCHECK --interval=10s --timeout=3s --start-period=20s --start-interval=1s \
  CMD wget -q -O /dev/null http://localhost:8080/ || exit 1
