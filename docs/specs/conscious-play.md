# Spec · Juego consciente
Tareas: T-022 (API) y T-026 (pantallas). Decidida por el agente el 2026-12-25; Matias puede cambiarla.

## Por qué
La portada de 2024 promete avisos de tiempo de juego, probabilidades reales, límites y una comparación del impacto económico. Nada de eso existe en la app. Cumplir esa promesa es lo que distingue al proyecto de una ruleta más, y es el hilo del recorrido de la demo.

## Reglas
1. **Créditos virtuales.** 1000 al registrarse y 100 por día. No se compran, no se retiran y ningún usuario puede sumárselos por API.
2. **Límites propios**, uno por usuario:

| Límite | Por defecto | Rango |
|---|---|---|
| Pérdida neta por día | 200 créditos | 10 a 1000 |
| Apuesta máxima | 50 créditos | 1 a 100 |
| Minutos seguidos de juego | 30 | 5 a 120 |

   Bajar un límite rige en el momento. Subirlo queda pendiente 24 horas, para que nadie lo suba en caliente. Un pedido nuevo reemplaza al pendiente.
3. **Pausa** de 1, 7 o 30 días. Mientras dura no se puede jugar; sí usar el foro, el soporte y las estadísticas. No se puede acortar ni cancelar.
4. **Sesión de juego:** jugadas separadas por menos de 15 minutos. Al llegar al máximo de minutos hay que descansar 15 minutos.
5. **Día** según la hora de Buenos Aires. La pérdida neta es lo apostado menos lo cobrado. Una apuesta que podría superar el límite se rechaza antes de jugar.
6. **Probabilidades:** antes de apostar se ven la probabilidad de ganar, el pago y la pérdida esperada cada 100 créditos.
7. **Estadísticas** de los últimos 7 o 30 días: minutos, jugadas, apostado, cobrado y resultado, por día y por juego, junto al resultado que predice la matemática. Una calculadora traduce ese ritmo a dinero por mes con un valor por crédito que elige la persona; ese valor no se guarda.

## Juegos
El pago incluye la apuesta.

| Juego | Apuestas | Retorno teórico |
|---|---|---|
| Spin Wise (ruleta europea, 0 a 36) | las 13 actuales: ×2, ×3 o ×36 | 97,3 % |
| Dice Aware (dos dados) | total exacto de 2 a 12 (×35, ×17, ×11, ×8, ×7 y ×5 cuanto más probable), o par ordenado exacto (×35) | de 83,3 % (el 7) a 97,2 % |
| Slot Care (tres rodillos) | una línea; tres iguales pagan ×150 (W), ×30 (ficha), ×10 (estrella) o ×4 (corazón) | 91,6 % |

Slot Care no tiene premios menores a la apuesta: en las máquinas reales disfrazan de triunfo una pérdida.

En los dados, cada total paga según su probabilidad. Hasta T-022 todos pagaban 36 veces, y apostar al 7 ganaba siempre a la larga.

## Rechazos
409 con `code`: `INSUFFICIENT_CREDITS`, `BET_ABOVE_LIMIT`, `DAILY_LOSS_LIMIT`, `SESSION_LIMIT`, `ON_BREAK`. Los que terminan solos incluyen `availableAt`.

## Fuera de alcance
Dinero real, chat privado, «café virtual» por video y premios en créditos por comentar: premiar con créditos empuja a jugar, lo contrario de la idea.
