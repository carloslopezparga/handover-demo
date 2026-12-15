# Sistema visual · handover-demo

Sistema común aplicado al prototipo. La fuente de verdad en código es `app/globals.css` (bloque `@theme`); las fuentes se cargan en `app/layout.tsx` con `next/font`.

## Base

| Token de sistema | Valor | Uso |
| --- | --- | --- |
| Fondo | `#0b0b0b` | Fondo de la app y del hero. |
| Tinta | `#f2ede6` | Texto principal y trazos. |
| Acento | `#d9a441` (ámbar) | Lo único que pide acción o atención. |
| Trazo | `1px rgba(242,237,230,.14)` | Bordes, divisores y contornos. |
| Radio | `18px` | Contenedores: tarjetas, paneles, diálogos, avisos. |
| Titulares | Syne | Títulos de página y cifras grandes (`font-display`). |
| Texto | Instrument Sans | Toda la interfaz (`font-sans`). |

## Tokens semánticos

Los nombres heredados se mantienen para no tocar los componentes; cambia su valor. Contrastes WCAG medidos sobre `superficie` (`#141414`) salvo que se indique.

| Token (`--color-*`) | Valor | Significado | Contraste |
| --- | --- | --- | --- |
| `fondo` | `#0b0b0b` | Fondo de la app | — |
| `superficie` | `#141414` | Tarjetas y paneles | — |
| `fondo-2` | `#1d1c1b` | Columnas, pistas, hover, deshabilitados | — |
| `tinta` | `#f2ede6` | Texto principal | 15,8:1 |
| `pizarra` | `#d3ccc2` | Texto de apoyo con peso | 11,6:1 |
| `secundario`, `secundario-fondo` | `#a39d94` | Texto secundario | 6,9:1 (6,3:1 sobre `fondo-2`) |
| `borde` | `rgb(242 237 230 / .14)` | Trazo del sistema | decorativo |
| `borde-fuerte` | `rgb(242 237 230 / .26)` | Campos de formulario | — |
| `azul` | `#d9a441` | **Acento ámbar**: acción, pendientes, «Siguiente paso» | 8,2:1 |
| `azul-hover` | `#e8b95f` | Hover del acento; texto sobre `azul-claro` | 8,4:1 sobre `azul-claro` |
| `azul-claro` | `#2c2416` | Fondo de atención (tinte ámbar) | — |
| `marino` | `#7c9a7e` | Completo / aceptado (salvia), siempre con check | 5,9:1; check blanco 3,1:1 |
| `error` | `#f07067` | Solo mensajes de campo inválido | 6,3:1 |
| `piloto` | `#e8834a` | Solo el modo piloto (naranja, distinto del acento) | 6,8:1 |
| `piloto-claro` | `#2b1b10` | Banda del modo piloto | `piloto` encima 6,1:1 |
| `white` (Tailwind) | `#f2ede6` | Texto claro sobre paneles: sigue la tinta | — |

Texto sobre rellenos claros (botón ámbar, naranja piloto, segmento activo en crema): negro `#0b0b0b` (8,8:1 sobre ámbar).

## Paneles oscuros (`.sobre-oscuro`)

Barra lateral, cabecera móvil y avisos flotantes llevan la clase `.sobre-oscuro`, que redefine en su ámbito:

- `tinta` → `#111110` (el propio panel),
- `pizarra` → `#3a3835` (pista del interruptor apagado),
- `azul-claro` → `#ecc87e` y `piloto-claro` → `#f4c09f` (texto e iconos claros, 11,6:1 o más).

## Reglas

1. Un solo acento. El ámbar marca lo que pide acción; nada decorativo va en ámbar.
2. El color nunca va solo: completo lleva check; pendiente lleva punto; piloto lleva icono de aviso.
3. Trazos de 1 px en tinta al 14 %; sombras solo negras y suaves.
4. Radio de 18 px en contenedores (`rounded-xl`); controles pequeños conservan su radio.
5. Movimiento solo en CSS y apagado con `prefers-reduced-motion`.

## Pendiente conocido

- Las imágenes de ejemplo de `public/fotos/` son ilustraciones claras: forman parte de los datos de la demo y no se han tocado.
- Los nombres de token (`azul`, `marino`) ya no describen su color; renombrarlos exige tocar todas las clases de los componentes y queda fuera de este cambio.
