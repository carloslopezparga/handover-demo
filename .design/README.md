# .design

Documentación del sistema visual de este repositorio.

- [`DESIGN.md`](./DESIGN.md): tokens, contrastes y reglas de uso.
- Código: `app/globals.css` (tokens en `@theme` y ámbito `.sobre-oscuro`) y `app/layout.tsx` (fuentes Syne e Instrument Sans).
- Hero del README: [`docs/hero.svg`](../docs/hero.svg), SVG de texto de 1200 × 400 con los mismos colores.

## Cambiar un color

1. Edita el valor del token en `app/globals.css`; no escribas colores a mano en los componentes.
2. Si el color va sobre un panel oscuro, revisa también su valor en `.sobre-oscuro`.
3. Comprueba el contraste (AA: 4,5:1 para texto, 3:1 para iconos) y actualiza la tabla de `DESIGN.md`.
4. Ejecuta `npm run lint` y `npm run build`.
