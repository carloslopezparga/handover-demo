<picture>
  <source media="(prefers-color-scheme: dark) and (prefers-reduced-motion: reduce)" srcset="docs/readme/banner-dark.webp">
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/banner-light.webp">
  <source type="image/avif" media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.avif">
  <source type="image/avif" srcset="docs/readme/banner-light.avif">
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/banner-dark.webp">
  <img src="docs/readme/banner-light.webp" width="100%" alt="A house, a board where five fields fill in one by one, and a barrier that only opens for the folder when all five are there.">
</picture>

# Handover demo

**A property record that will not let you sign until every required field is in, and then writes the handover by itself.**

[Live demo](https://handover-demo.vercel.app) (in Spanish) &nbsp;·&nbsp; [Versión en español](README.es.md)

> [!NOTE]
> **Prototype.** It has no backend and no users, and every person, address, contact and figure in it is made up.

## The problem it solves

In a property team, the people who buy a home and the people who renovate it are not the same. When the record that passes between them has gaps, renovations stop to ask. This demo moves the check to the moment before signing:

- **Required fields at every stage.** Lead, qualification, visit, offer, signing. While one is missing, the record does not move on, and it says exactly which.
- **Signing creates the handover.** Renovations get a full, read-only copy of the record.
- **Renovations can send it back,** naming the field and the reason. The record returns to signing with the note on it.

<picture>
  <source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="docs/readme/flow-tall-dark.svg">
  <source media="(max-width: 600px)" srcset="docs/readme/flow-tall-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="docs/readme/flow-wide-dark.svg">
  <img src="docs/readme/flow-wide-light.svg" width="100%" alt="Flow: four stages, from lead to offer, lead to signing. If something is missing, the record shows what, field by field, and goes back to signing. If everything is in, renovations review the record: they accept it and it is done, or return it to signing with a reason.">
</picture>

A **pilot mode** switch turns the block into a warning and logs every time someone moves on with gaps.

## Screens

<img src="docs/readme/funnel.webp" alt="Supply funnel of the demo with made-up homes: one column per stage, and on each card how many required fields are in and which ones are missing" width="100%">

- **Supply funnel**, `/`. One column per stage, progress of each record and a warning when fields are missing.
- **Property record**, `/vivienda/[id]`. Stages with live validation and a panel with the next step.
- **Renovations inbox**, `/reformas`. Handovers: to review, accepted or returned.
- **Handover detail**, `/reformas/[id]`. The full record, read-only, with *accept* and *return*.
- **Metrics**, `/metricas`. Handovers complete at the first try, returns, homes per stage, time from signing to handover.

## Run it

[Node.js](https://nodejs.org) 20.9 or later.

```bash
npm install
npm run dev
```

It opens at `http://localhost:3000`. `npm run build` compiles it and checks the types; `npm run lint` runs ESLint. `npm test` checks the rules of the file, and `npm run test:navegador`, once built, walks through the demo in a real Chrome following its script. The sample data lives in your browser's `localStorage`, so each browser has its own copy; *Reiniciar demo* puts it back.

## More

[How it works inside](COMO-FUNCIONA.md) and [a script for the demo in six steps](DEMO.md), both in Spanish.

Built with Next.js (App Router), TypeScript and Tailwind CSS.

## License

[MIT](LICENSE) © 2026 Carlos López Parga.

---

<sub>By <a href="https://github.com/carloslopezparga">Carlos López Parga</a> · <a href="https://www.linkedin.com/in/carloslopezparga">LinkedIn</a> · the picture is a <a href="https://github.com/carloslopezparga/carloslopezparga/tree/main/scripts/blender">Blender scene written in Python</a></sub>
