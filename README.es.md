<picture>
  <source media="(prefers-color-scheme: dark) and (prefers-reduced-motion: reduce)" srcset="docs/readme/banner-dark.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/banner-light.webp">
  <source type="image/avif" media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.avif">
  <source type="image/avif" srcset="docs/readme/banner-light.avif">
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.webp">
  <img src="docs/readme/banner-light.webp" width="100%" alt="Una casa, un tablero en el que se completan cinco campos y una barrera que solo se abre para la carpeta cuando están los cinco.">
</picture>

# Handover demo

**Una ficha de vivienda que no deja firmar hasta que están todos los datos, y que luego escribe el traspaso ella sola.**

[Probar la demo](https://handover-demo.vercel.app) &nbsp;·&nbsp; [In English](README.md)

> [!NOTE]
> **Prototipo.** No tiene servidor ni usuarios, y todas las personas, direcciones, contactos y cifras que salen son inventados.

## El problema que resuelve

En un equipo de vivienda, quien compra una casa y quien la reforma no son las mismas personas. Cuando la ficha que pasa de unas a otras tiene huecos, la reforma se para a preguntar. Esta demo adelanta esa comprobación al momento de antes de firmar:

- **Datos obligatorios en cada etapa.** Lead, cualificación, visita, oferta y firma. Mientras falte uno, la ficha no avanza, y dice exactamente cuál.
- **Firmar crea el traspaso.** Reformas recibe una copia completa de la ficha, en solo lectura.
- **Reformas puede devolverla,** diciendo qué campo y por qué. La ficha vuelve a la firma con el aviso puesto.

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/readme/flow-tall-es-dark.svg">
  <source media="(max-width: 600px)" srcset="docs/readme/flow-tall-es-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/flow-wide-es-dark.svg">
  <img src="docs/readme/flow-wide-es-light.svg" width="100%" alt="Flujo: cuatro etapas, de lead a oferta, llevan a la firma. Si falta algo, la ficha enseña qué, campo a campo, y vuelve a la firma. Si está todo, Reformas la revisa: la acepta y queda hecho, o la devuelve a la firma con el motivo.">
</picture>

El interruptor **Modo piloto** cambia el bloqueo por un aviso y apunta cada vez que alguien avanza con huecos.

## Pantallas

<img src="docs/readme/funnel.webp" alt="Embudo de la demo con viviendas inventadas: una columna por etapa y, en cada tarjeta, cuántos campos obligatorios hay y cuáles faltan" width="100%">

- **Embudo de Supply**, `/`. Una columna por etapa, el avance de cada ficha y un aviso si faltan campos.
- **Ficha de vivienda**, `/vivienda/[id]`. Las etapas, validadas mientras se escribe, y un panel con el siguiente paso.
- **Bandeja de Reformas**, `/reformas`. Los traspasos: por revisar, aceptados o devueltos.
- **Detalle del traspaso**, `/reformas/[id]`. La ficha completa, en solo lectura, con *Aceptar* y *Devolver a Supply*.
- **Métricas**, `/metricas`. Traspasos completos a la primera, devoluciones, viviendas por etapa y tiempo de la firma al traspaso.

## Ponerla en marcha

[Node.js](https://nodejs.org) 20.9 o posterior.

```bash
npm install
npm run dev
```

Se abre en `http://localhost:3000`. `npm run build` la compila y comprueba los tipos; `npm run lint` pasa ESLint. `npm test` prueba las reglas de la ficha, y `npm run test:navegador`, después de compilar, recorre la demo en un Chrome de verdad siguiendo su guion. Los datos de ejemplo viven en el `localStorage` del navegador, así que cada navegador tiene su copia; *Reiniciar demo* los deja como al principio.

## Más

[Cómo funciona por dentro](COMO-FUNCIONA.md) y [un guion de la demo en seis pasos](DEMO.md).

Hecha con Next.js (App Router), TypeScript y Tailwind CSS.

## Licencia

[MIT](LICENSE) © 2026 Carlos López Parga.

---

<sub>Por <a href="https://github.com/carloslopezparga">Carlos López Parga</a> · <a href="https://www.linkedin.com/in/carloslopezparga">LinkedIn</a> · la imagen es una <a href="https://github.com/carloslopezparga/carloslopezparga/tree/main/scripts/blender">escena de Blender escrita en Python</a></sub>
