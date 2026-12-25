#!/usr/bin/env bash
# Gate rápido del proyecto: build (con clean) + lint + tests de cada parte.
# Uso: ./scripts/verify.sh [--server] [--client]   (sin opciones: ambas partes)
# Sale con código != 0 si algo falla. Detalle en .verify-logs/ (ignorado por git).
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SERVER_DIR="$ROOT/backend/AwareGaming"
CLIENT_DIR="$ROOT/frontend"
LOGS="$ROOT/.verify-logs"
mkdir -p "$LOGS"

RUN_SERVER=0; RUN_CLIENT=0
for arg in "$@"; do
  case "$arg" in
    --server) RUN_SERVER=1 ;;
    --client) RUN_CLIENT=1 ;;
    -h|--help) sed -n '2,4p' "$0"; exit 0 ;;
    *) echo "Opción desconocida: $arg" >&2; exit 2 ;;
  esac
done
if [ $RUN_SERVER -eq 0 ] && [ $RUN_CLIENT -eq 0 ]; then RUN_SERVER=1; RUN_CLIENT=1; fi

FAILED=0
SUMMARY=()

# Usa el archivo real si existe; si no, copia el .example (valores válidos para local)
ensure_config() {
  local example="$1" real="$2"
  if [ ! -f "$real" ]; then
    cp "$example" "$real"
    echo "· Copiado ${example#"$ROOT"/} -> ${real#"$ROOT"/}"
  fi
}

verify_server() {
  local log="$LOGS/server.log" s="server:"
  if ! docker info >/dev/null 2>&1; then
    echo "  ⚠️  Docker no responde: los tests usan una PostgreSQL descartable (Testcontainers) y van a fallar"
  fi

  local jdk
  jdk=$(java -version 2>&1 | grep -m1 -Eo 'version "[0-9]+' | grep -Eo '[0-9]+$' || echo "?")
  echo "· Backend: ./mvnw -B clean verify (JDK $jdk)…"
  if (cd "$SERVER_DIR" && ./mvnw -B clean verify) >"$log" 2>&1; then
    local tests
    tests=$(grep -E 'Tests run: [0-9]+, Failures' "$log" | tail -1 | grep -Eo 'Tests run: [0-9]+' | grep -Eo '[0-9]+')
    s="$s ✅ build ✅ tests (${tests:-0}) ✅ cobertura [JDK $jdk]"
  else
    FAILED=1
    if grep -q 'Coverage checks have not been met' "$log"; then
      s="$s ✅ build ✅ tests ❌ cobertura [JDK $jdk]"
      grep -m3 'Rule violated' "$log" | sed 's/^/  /'
    elif grep -q 'Tests run:.*\(Failures: [1-9]\|Errors: [1-9]\)' "$log"; then
      local failing
      failing=$(grep -E '^\[ERROR\]   [A-Za-z]' "$log" | head -3 | sed 's/^\[ERROR\] *//' | tr '\n' ';')
      s="$s ✅ build ❌ tests (${failing:-ver log}) [JDK $jdk]"
      if grep -q 'Could not find a valid Docker environment' "$log"; then
        echo "  Pista: los tests de integración necesitan Docker corriendo (docker info)."
      fi
    else
      s="$s ❌ build [JDK $jdk]"
      grep -m5 -E '^\[ERROR\]' "$log" | sed 's/^/  /'
      if grep -q 'release version\|invalid target release\|UnsupportedClassVersion' "$log"; then
        echo "  Pista: versión de JDK incompatible. Usá JDK 21 (sdk env install)."
      fi
    fi
    echo "  Detalle: .verify-logs/server.log"
  fi
  SUMMARY+=("$s")
}

verify_client() {
  local s="client:"
  ensure_config "$CLIENT_DIR/.env.local.example" "$CLIENT_DIR/.env.local"
  echo "· Frontend: Node $(node -v 2>/dev/null || echo '?')"

  # npm deja una copia del lockfile en node_modules: si el del repo es más nuevo, hay que reinstalar
  if [ ! "$CLIENT_DIR/node_modules/.package-lock.json" -nt "$CLIENT_DIR/package-lock.json" ]; then
    echo "· npm ci…"
    if ! (cd "$CLIENT_DIR" && npm ci --no-audit --no-fund) >"$LOGS/client-install.log" 2>&1; then
      FAILED=1; SUMMARY+=("$s ❌ install (ver .verify-logs/client-install.log)"); return
    fi
  fi

  echo "· npm run lint…"
  if (cd "$CLIENT_DIR" && npm run lint) >"$LOGS/client-lint.log" 2>&1; then
    s="$s ✅ lint"
  else
    FAILED=1
    local n
    n=$(grep -Eo '\([0-9]+ errors?' "$LOGS/client-lint.log" | tail -1 | tr -d '(')
    s="$s ❌ lint (${n:-ver log})"
    grep -E '^\s+[0-9]+:[0-9]+\s+error' "$LOGS/client-lint.log" | head -3 | sed 's/^/  /'
  fi

  echo "· npm run build…"
  if (cd "$CLIENT_DIR" && npm run build) >"$LOGS/client-build.log" 2>&1; then
    s="$s ✅ build"
  else
    FAILED=1; s="$s ❌ build"
    grep -m5 -E 'error' "$LOGS/client-build.log" | sed 's/^/  /'
  fi

  echo "· Tests con cobertura…"
  local log="$LOGS/client-test.log" n
  if (cd "$CLIENT_DIR" && NO_COLOR=1 npm run test:coverage) >"$log" 2>&1; then
    n=$(grep -Eo 'Tests +[0-9]+ passed' "$log" | grep -Eo '[0-9]+')
    s="$s ✅ tests (${n:-?}) ✅ cobertura"
  elif grep -q 'does not meet' "$log"; then
    FAILED=1; s="$s ❌ cobertura (ver .verify-logs/client-test.log)"
  else
    FAILED=1; s="$s ❌ tests (ver .verify-logs/client-test.log)"
    grep -m5 'FAIL' "$log" | sed 's/^/  /'
  fi
  SUMMARY+=("$s")
}

# Back y front no comparten archivos: corren a la vez, cada uno con su salida, su resumen y su código.
run_part() {
  local name="$1"
  : >"$LOGS/$name.summary"
  (
    "verify_$name"
    printf '%s\n' "${SUMMARY[@]}" >"$LOGS/$name.summary"
    exit $FAILED
  ) >"$LOGS/$name.out" 2>&1
}

PARTS=(); PIDS=()
[ $RUN_SERVER -eq 1 ] && PARTS+=(server)
[ $RUN_CLIENT -eq 1 ] && PARTS+=(client)
for part in "${PARTS[@]}"; do echo "▶ $part…"; run_part "$part" & PIDS+=($!); done
for i in "${!PARTS[@]}"; do
  wait "${PIDS[$i]}" || FAILED=1
  cat "$LOGS/${PARTS[$i]}.out"
  # Si la parte se cortó antes de escribir su resumen, también es una falla
  if [ -s "$LOGS/${PARTS[$i]}.summary" ]; then
    SUMMARY+=("$(cat "$LOGS/${PARTS[$i]}.summary")")
  else
    FAILED=1; SUMMARY+=("${PARTS[$i]}: ❌ se cortó (ver .verify-logs/${PARTS[$i]}.out)")
  fi
done

echo
RESUMEN=""
for part in "${SUMMARY[@]}"; do RESUMEN="${RESUMEN:+$RESUMEN · }$part"; done
echo "Resumen: $RESUMEN"
exit $FAILED
