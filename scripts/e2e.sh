#!/usr/bin/env bash
# Pruebas de punta a punta: levanta el compose de producción con secretos inventados y corre Playwright.
# Usa un proyecto de compose propio (aware-gaming-e2e): no toca los datos de desarrollo y borra los suyos al terminar.
# Uso: ./scripts/e2e.sh [--keep] [opciones de Playwright]
#   --keep   deja la app levantada, para repetir pruebas con `npx playwright test` desde e2e/
# Reporte en e2e/playwright-report/; logs en .verify-logs/e2e-*.log.
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
LOGS="$ROOT/.verify-logs"
mkdir -p "$LOGS"
KEEP=0; UP=0
case "${1:-}" in
  --keep) KEEP=1; shift ;;
  -h|--help) sed -n '2,6p' "$0"; exit 0 ;;
esac

export PORT="${E2E_PORT:-8090}"
export DB_PASSWORD=e2e-sin-datos-reales
JWT_SECRET="$(head -c 48 /dev/urandom | base64 | tr -d '\n')"
export JWT_SECRET
# Se puede sumar otro archivo con COMPOSE_FILE (ver docs/SETUP.md, Nube)
export COMPOSE_FILE="${COMPOSE_FILE:-docker-compose.prod.yml}"
compose() { (cd "$ROOT" && docker compose -p aware-gaming-e2e --env-file /dev/null "$@"); }

finish() {
  local rc=$?
  trap - EXIT
  compose logs --no-color >"$LOGS/e2e-app.log" 2>&1
  if [ $KEEP = 1 ] && [ $UP = 1 ]; then
    echo "■ La app sigue en http://localhost:$PORT. Para apagarla: docker compose -p aware-gaming-e2e down -v --remove-orphans"
  else
    compose down -v >"$LOGS/e2e-down.log" 2>&1 || echo "⚠️  No se pudo apagar la app: .verify-logs/e2e-down.log"
  fi
  exit $rc
}

docker info >/dev/null 2>&1 || { echo "❌ Docker no responde"; exit 1; }

echo "· Dependencias (npm ci)…"
cd "$ROOT/e2e" || exit 1
npm ci --no-audit --no-fund >"$LOGS/e2e-install.log" 2>&1 || { echo "❌ npm ci"; tail -5 "$LOGS/e2e-install.log"; exit 1; }
# Con PLAYWRIGHT_BROWSERS_PATH definido, el entorno ya trae el navegador
if [ -z "${PLAYWRIGHT_BROWSERS_PATH:-}" ]; then
  npx playwright install chromium >>"$LOGS/e2e-install.log" 2>&1 \
    || { echo "❌ No se pudo instalar Chromium"; tail -5 "$LOGS/e2e-install.log"; exit 1; }
fi

trap finish EXIT
trap 'exit 130' INT TERM

echo "· App en contenedores (la primera vez tarda unos minutos)…"
compose up -d --build --wait >"$LOGS/e2e-up.log" 2>&1 || { echo "❌ La app no levantó"; tail -15 "$LOGS/e2e-up.log"; exit 1; }
UP=1

echo "· Playwright…"
npx tsc -p . && E2E_BASE_URL="http://localhost:$PORT" npx playwright test "$@"
