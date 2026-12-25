# Estado del proyecto
_Actualizado: 2026-12-25 · T-020_

## En una línea
Auditado y con plan hasta v1.0.0. El login de la interfaz está roto y hay fallas de seguridad graves: son las primeras tareas.

## Salud
| Control | Estado | Nota |
|---|---|---|
| `verify.sh` | ✅ | back 74 tests, cobertura 87 % · front lint y build, sin tests → T-019 |
| Seguridad | 🔴 | permisos, validación y errores resueltos (T-020) · secreto JWT → T-007 · contraseña de mail filtrada → T-010 (👤) |
| Pruebas de punta a punta | no hay | T-013 |
| CI en GitHub | apagada a propósito | sin minutos: vale `verify.sh` en local, con el resultado en el PR |
| Última auditoría | 2026-10-10 | [inicial](audits/2026-10-10-initial.md); el código no cambió desde entonces |

## Próximo paso
T-007 y después la cola de [BACKLOG](BACKLOG.md), en orden.

## Decisiones
- 2026-12-25 · Matias: avanzar de forma autónoma, consultar al final y mergear con pruebas locales.
- 2026-12-25 · Agente: la app cumple lo que la portada ya prometía (límites, avisos, probabilidades e impacto) → [spec](specs/conscious-play.md).
- 2026-12-25 · Agente: se conserva la identidad visual del equipo de 2024 y las imágenes pasan al repo.
- 2026-12-25 · Agente: la demo online usa una API simulada y un repositorio aparte, como Clonair.

## Pendiente de Matias
- Rotar la contraseña de mail (T-010).
- Proteger `main` (T-015) y decidir qué pasa con el sitio viejo (T-017). No frenan.
- Licencia: se propone MIT, si el equipo de 2024 está de acuerdo.
