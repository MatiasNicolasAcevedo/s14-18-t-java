# Estrategia de testing

Hoy: back con tests unitarios y de integración, y umbral de cobertura; front con tests de pantallas contra una API simulada, y umbral; recorridos de punta a punta contra las imágenes de producción.

## 1. Pirámide y herramientas

| Capa | Herramientas | Qué cubre |
|---|---|---|
| Back · unitario | JUnit 5 (Jupiter, del parent de Boot), AssertJ, Mockito con mesura | reglas de servicios: pagos de ruleta, edad mínima, dueño de comentarios, créditos |
| Back · integración | `@SpringBootTest` + MockMvc + **Testcontainers PostgreSQL 16**, un solo contexto para todas las clases | contrato de la API, permisos, validación y consultas, con la seguridad real |
| Cobertura back | **JaCoCo** con umbral en `verify` | trinquete (sección 5) |
| Front · componentes | **Vitest** + **React Testing Library** (consultas por rol/label) | estados de UI, formularios, rutas protegidas |
| Front · API | **MSW** (contrato desde el OpenAPI de springdoc) | services y hooks sin back real |
| E2E | **Playwright**, desktop 1280 + mobile 375 | los recorridos principales, la accesibilidad (axe) y el ancho de cada pantalla |

Sin H2: ver [ADR 0001](adr/0001-testcontainers-over-h2.md). Los tests del back necesitan Docker corriendo, pero no la base del compose ni `env.properties`.

## 2. Qué testear y qué no
- **Sí:** reglas de negocio (pagos, créditos, +18), validaciones, permisos (rol y dueño), contratos de API (status y cuerpo), estados de UI (loading/error/empty).
- **No:** getters/setters, código generado por Lombok, el framework (que Spring inyecte un bean), estilos.

## 3. Convenciones
- **Ubicación:** back en `backend/AwareGaming/src/test/java/<mismo paquete>/XxxTest.java` (unitario/slice) y `XxxIntegrationTest.java` (integración). Front junto al archivo: `LoginPage.test.tsx`.
- **Nombres:** `metodo_condicion_resultadoEsperado` (ej.: `register_underage_throwsRegistrationException`). En Vitest: `it('muestra error si …')`.
- **Arrange / Act / Assert** separados por una línea en blanco.
- **Datos:** `newUser()` de `support/IntegrationTest`, nunca los usuarios del seed en tests unitarios.
- **Archivos de referencia** ("copiá el estilo de…"): 
  - Unitario back: `auth/AuthServiceTest.java` · permisos y validación de la API: `service/CommentIntegrationTest.java` · permisos de cada endpoint: `security/AccessMatrixTest.java` · flujo completo con sesión real: `auth/AuthIntegrationTest.java`
  - Pantalla front: `src/pages/LoginPage.test.tsx` · sesión y rutas: `src/routes/session.test.tsx` · E2E: `e2e/tests/limits.spec.ts`
- **Correr un solo test:**
  - Back (desde `backend/AwareGaming`): `./mvnw test -Dtest=AuthServiceTest#register_exactly18_savesAndReturnsToken`
  - Front: (desde `frontend`) `npx vitest run src/pages/LoginPage.test.tsx`

### Punta a punta
- `./scripts/e2e.sh` levanta `docker-compose.prod.yml` en un proyecto aparte, con secretos inventados y la base vacía, y lo borra al terminar.
- Cada prueba crea su propia cuenta con `person` o `register` (`e2e/tests/support.ts`): no dependen del orden ni de los datos de ejemplo.
- Un error en la consola hace fallar la prueba. Si el recorrido provoca un rechazo de la API, `test.use({ rejections: true })`.
- `expectGoodPage` revisa accesibilidad (WCAG 2.1 AA) y que no haya scroll horizontal. Una pantalla nueva se suma a `pages.spec.ts`.
- `api(método, ruta, { token, body })` hace un pedido desde la página. `contract.spec.ts` lo usa para comprobar reglas y respuestas de la API.
- `./scripts/e2e.sh --demo` corre todo contra la demo online, con sus pruebas propias (`e2e/demo-tests/`): así se nota si la API simulada y la real se separan. Las direcciones van sin barra inicial (`page.goto('foro')`), porque la demo vive en una carpeta.
- Sin reintentos: una prueba que pasa a la segunda esconde una falla.
- Para probar lo que jsdom no puede: foco con ventanas abiertas, CSP y animaciones reales.

## 4. Reglas para todas las tareas
- Tests **en el mismo PR** que el cambio.
- **Bugfix = primero un test que falla** y después el fix.
- **Caracterización** antes de refactorizar o migrar versiones.
- Prohibido borrar, deshabilitar (`@Disabled`, `.skip`) o debilitar tests o asserts.
- Tests deterministas: sin depender del orden, de la hora (`Clock`), del azar (`Random` inyectado) ni de red o datos compartidos.

## 5. Cobertura como trinquete
- Se mide la base y el umbral se fija en ese valor **redondeado hacia abajo**; **nunca se baja**. Cada auditoría lo sube.
- Back: JaCoCo `check` en `verify` (T-005). Excluir Lombok con `lombok.config` → `lombok.addLombokGeneratedAnnotation = true`.
- Front: cobertura v8 de Vitest, umbral en `vite.config.ts`.
- Meta orientativa: ≥ 70–80 % en servicios/dominio y lógica de front.

| Parte | Base | Umbral | Fecha |
|---|---|---|---|
| Back (líneas, sin Lombok ni datos de ejemplo) | 96,2 % | 95 % | 2026-12-25 |
| Front (líneas) | 92,4 % | 92 % | 2026-12-25 |

## 6. Opcional
Mutation testing puntual en auditorías: PIT (`pitest-maven`) sobre `games/` y `PlayLimitsService`; Stryker en el front.
