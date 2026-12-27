<picture>
  <source media="(prefers-color-scheme: dark) and (prefers-reduced-motion: reduce)" srcset="docs/readme/banner-dark.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/banner-light.webp">
  <source type="image/avif" media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.avif">
  <source type="image/avif" srcset="docs/readme/banner-light.avif">
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.webp">
  <img src="docs/readme/banner-light.webp" width="100%" alt="Una casa, un tablero en el que se completan cinco campos y una barrera que solo se abre para la carpeta cuando están los cinco.">
</picture>

# Handover demo

**Una ficha de vivienda que no deja firmar hasta que están todos los datos, y que luego genera sola el traspaso.**

[Demo](https://handover-demo.vercel.app) &nbsp;·&nbsp; [English version](README.md)

> **Prototipo / demo.** No es un producto en producción: no tiene backend ni usuarios, y todos los datos (personas, direcciones, contactos) son ficticios.

## Qué es

Una ficha única de vivienda para el equipo de Supply con campos obligatorios en cada etapa (Lead → Cualificación → Visita → Oferta → Firma).
Mientras falte un dato obligatorio, la ficha no deja avanzar de etapa ni firmar, y enseña la lista exacta de lo que falta.
Al firmar, genera sola el traspaso (handover) a Reformas con una copia completa de la ficha, que Reformas acepta o devuelve con un motivo.

## Cómo se ejecuta

Requisitos: [Node.js](https://nodejs.org) 20 o superior.

```bash
npm install
```

```bash
npm run dev
```

Abre <http://localhost:3000>. Otros scripts de `package.json`:

| Comando | Qué hace |
| --- | --- |
| `npm run build` | Compila la versión de producción (comprueba tipos). |
| `npm run start` | Sirve la versión compilada. |
| `npm run lint` | Revisa el código con ESLint. |

## Flujo

| Paso | Quién | Qué pasa |
| --- | --- | --- |
| 1. Lead → Oferta | Supply | Cada etapa pide sus campos obligatorios; «Avanzar» se bloquea mientras falte alguno. |
| 2. Firma | Supply | Con la ficha completa, «Firmar y enviar a reformas» crea el traspaso automáticamente. |
| 3. Revisión | Reformas | Acepta el traspaso o lo devuelve a Supply indicando el campo y el motivo. |
| 4. Devolución | Supply | La vivienda vuelve a Firma con el aviso; se corrige y se vuelve a firmar (nuevo traspaso). |

**Modo piloto** (interruptor de la demo): en lugar de bloquear, avisa y registra en el historial cada avance con campos pendientes. **Reiniciar demo** restaura los datos de ejemplo.

## Pantallas

<img src="docs/readme/funnel.webp" alt="Embudo de la demo con viviendas inventadas: una columna por etapa y, en cada tarjeta, cuántos campos obligatorios hay y cuáles faltan" width="100%">

| Pantalla | Ruta | Para qué sirve |
| --- | --- | --- |
| Embudo de Supply | `/` | Kanban con una columna por etapa (más «Traspasadas»), progreso de cada ficha y aviso si faltan campos. |
| Ficha de vivienda | `/vivienda/[id]` | Etapas con sus campos validados en tiempo real y el panel «Siguiente paso» con lo que falta. |
| Bandeja de Reformas | `/reformas` | Traspasos con su estado: pendiente de revisión, aceptado o devuelto a Supply. |
| Detalle del traspaso | `/reformas/[id]` | Ficha completa en solo lectura y acciones «Aceptar» y «Devolver a Supply». |
| Panel de métricas | `/metricas` | Traspasos completos a la primera, devoluciones, viviendas por etapa y tiempo firma → traspaso. |

## Cómo guarda los datos

No hay backend ni base de datos: los datos de ejemplo viven en memoria y se guardan en el `localStorage` del navegador, así que la demo sobrevive a una recarga. Cada navegador tiene su propia copia.

## Desplegarlo en Vercel

No necesita configuración ni variables de entorno: importa el repositorio en [vercel.com/new](https://vercel.com/new) y deja los valores por defecto, o desde la terminal:

```bash
npx vercel
```

## Más documentación

- [`COMO-FUNCIONA.md`](./COMO-FUNCIONA.md): cada carpeta, cómo fluyen los datos, dónde se configuran los campos obligatorios y cómo se conectaría con Supabase y con Reformas.
- [`DEMO.md`](./DEMO.md): guion de la demo en 6 pasos.
- [`.design/DESIGN.md`](./.design/DESIGN.md): sistema visual (colores, tipografía, radios, trazos) y cómo se aplica.

## Tecnología

Next.js (App Router) · TypeScript · Tailwind CSS · iconos de Lucide · Syne e Instrument Sans. La paleta y las animaciones son tokens en `app/globals.css` (las animaciones respetan «reducir movimiento» del sistema).
