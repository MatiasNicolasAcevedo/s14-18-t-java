# Estado del proyecto
_Actualizado: 2026-12-28 · T-031_

## En una línea
Auditado y con plan hasta v1.0.0. El back es seguro y está probado, y la app cumple lo que promete: tres juegos con sus probabilidades, límites, pausas, estadísticas propias, foro y soporte. La demo online está lista para publicar. El README, las capturas y las notas de la v1.0.0 están al día. El tráiler y el recorrido están grabados; falta la voz.

## Salud
| Control | Estado | Nota |
|---|---|---|
| `verify.sh` | ✅ | back 166 tests, cobertura 96 % · front 109 tests, cobertura 98 % |
| Seguridad | 🔴 | código resuelto (T-020, T-007) · contraseña de mail filtrada → T-010 (👤) |
| Pruebas de punta a punta | ✅ | `e2e.sh`: 36 pruebas, en 1280 y 375 px, contra las imágenes de producción · 44 con `--demo`, contra la demo online |
| CI en GitHub | apagada a propósito | sin minutos: vale `verify.sh` en local, con el resultado en el PR |
| Última auditoría | 2026-10-10 | [inicial](audits/2026-10-10-initial.md); lo importante se resolvió en las etapas 1 a 3; quedan T-010, T-015 y T-017 (👤) y las ideas del [BACKLOG](BACKLOG.md) |

## Próximo paso
La cola está vacía. Quedan los pasos de Matias en [BACKLOG](BACKLOG.md).

## Decisiones
- 2026-12-25 · Matias: avanzar de forma autónoma, consultar al final y mergear con pruebas locales.
- 2026-12-25 · Agente: la app cumple lo que la portada ya prometía (límites, avisos, probabilidades e impacto) → [spec](specs/conscious-play.md).
- 2026-12-25 · Agente: se conserva la identidad visual del equipo de 2024 y las imágenes pasan al repo.
- 2026-12-25 · Agente: la demo online usa una API simulada y un repositorio aparte, como Clonair.

## Pendiente de Matias
- Rotar la contraseña de mail (T-010).
- Proteger `main` (T-015) y decidir qué pasa con el sitio viejo (T-017). No frenan.
- Licencia: se propone MIT, si el equipo de 2024 está de acuerdo.
