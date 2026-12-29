#!/usr/bin/env node
// La demo en un navegador de verdad: `npm run build && npm run test:navegador`.
//
// Sigue el guion de DEMO.md paso a paso, para que lo que promete sea lo que sale, y después repite
// lo que alguna vez falló: escribir en la ventana de alta, un decimal en el campo devuelto, el modo
// piloto con un solo hueco, una devolución sin campo, una dirección que no existe, los grupos de
// opciones con el teclado, la página ampliada, lo elegido con el contraste alto de Windows y en papel.
// Y todo otra vez con la página traducida por el navegador, que es como la abre quien no lee español:
// el traductor cambia cada texto por otro elemento, y a React se le escapaban (tests/traductor.js).
// Usa el Chrome instalado (o el de CHROME_PATH). Con NAVEGADOR=firefox, el Firefox de Playwright:
// `npx playwright-core install firefox`.

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { chromium, firefox } from "playwright-core";

const PUERTO = 3998;
const SITIO = `http://localhost:${PUERTO}`;
const MEMORIA = "traspaso-viviendas-supply-demo";

if (!existsSync(".next/BUILD_ID")) throw new Error("No hay nada compilado: npm run build");
const servidor = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PUERTO)], { stdio: "ignore" });
const navegador =
  process.env.NAVEGADOR === "firefox"
    ? await firefox.launch()
    : await chromium.launch({
        executablePath: process.env.CHROME_PATH,
        channel: process.env.CHROME_PATH ? undefined : "chrome",
      });

async function esperarSitio() {
  for (let i = 0; i < 60; i++) {
    if (await fetch(SITIO).then((r) => r.ok, () => false)) return;
    await new Promise((listo) => setTimeout(listo, 500));
  }
  throw new Error("La web no arranca");
}

/** Texto de la página en una línea, sin los espacios duros de los importes. */
const plano = (texto) => texto.replace(/\s+/g, " ");

const pruebas = {
  async "el guion de la demo, de la oferta a las métricas"(p) {
    await p.goto(SITIO);
    const tarjeta = p.locator('[data-columna="oferta"] [data-vivienda]').first();
    assert.match(plano(await tarjeta.innerText()), /Bravo Murillo 241, 5º D.*2\/4.*Faltan 2 campos/);
    await tarjeta.getByRole("link").click();

    const avanzar = p.locator("#panel-avance").getByRole("button", { name: "Avanzar a Firma" });
    await avanzar.waitFor();
    assert.ok(await avanzar.isDisabled(), "bloqueado mientras falten datos");
    const faltan = p.locator("#lista-pendientes button");
    assert.deepEqual((await faltan.allInnerTexts()).map((t) => t.split("\n")[0]), ["Alcance estimado de la reforma", "Coste estimado de la reforma"]);

    await faltan.filter({ hasText: "Coste" }).click();
    await p.locator("#input-costeReforma:focus").waitFor();
    for (const partida of ["Cocina", "Baños", "Electricidad", "Pintura"]) await p.getByRole("button", { name: partida, exact: true }).click();
    await p.locator("#input-costeReforma").fill("abc");
    await p.locator("#campo-costeReforma").getByText("Escribe un número válido").waitFor();
    await p.locator("#input-costeReforma").fill("28.000");
    await p.getByText("Todo listo").waitFor();
    await avanzar.click();

    await p.locator("#campo-fechaFirma").getByRole("button", { name: "Hoy" }).click();
    await p.locator("#input-accesoLlaves").fill("Llaves en la oficina de Supply");
    await p.getByRole("group", { name: "Documentación" }).getByLabel("Nota simple").check();
    await p.getByLabel("Contrato de compraventa").check();
    await p.locator("#input-contactoObra").fill("Carmen Ruiz · 600 000 182");
    await p.locator("#panel-avance").getByRole("button", { name: "Firmar y enviar a reformas" }).click();
    await p.getByRole("heading", { name: "Traspaso enviado a reformas" }).waitFor();

    await p.getByRole("link", { name: "Ver en la bandeja de Reformas" }).click();
    await p.getByRole("button", { name: "Aceptar" }).click();
    await p.getByText("La ficha llegó completa.").waitFor();

    await p.getByRole("link", { name: "Métricas" }).first().click();
    await p.getByText("2 de 2 aceptados").waitFor();
    assert.match(plano(await p.locator("main").innerText()), /2 de 3 revisados/);
    await p.locator("main .sr-only", { hasText: /^67$/ }).waitFor({ state: "attached" });
  },

  async "en la ventana de alta se escribe en cada campo y no se sale de ella"(p) {
    await p.goto(SITIO);
    await p.getByRole("button", { name: "Nueva vivienda" }).click();
    await p.keyboard.type("Calle Falsa 123");
    await p.keyboard.press("Tab");
    await p.keyboard.type("Tetuán");
    await p.keyboard.press("Tab");
    await p.keyboard.press("ControlOrMeta+a");
    await p.keyboard.type("Getafe");
    const campos = ["#nv-direccion", "#nv-barrio", "#nv-ciudad"];
    assert.deepEqual(await Promise.all(campos.map((c) => p.inputValue(c))), ["Calle Falsa 123", "Tetuán", "Getafe"]);
    for (let i = 0; i < 12; i++) {
      await p.keyboard.press("Tab");
      const donde = await p.evaluate(() => (document.activeElement === document.body || document.activeElement?.closest("dialog") ? "" : document.activeElement?.textContent));
      assert.equal(donde, "", "el tabulador no llega a lo de detrás");
    }
    await p.keyboard.press("Escape");
    await p.locator("dialog").waitFor({ state: "detached" });
    assert.equal(await p.evaluate(() => document.activeElement?.textContent), "Nueva vivienda", "el foco vuelve al botón");

    await p.getByRole("button", { name: "Nueva vivienda" }).click();
    await p.getByRole("button", { name: "Crear y abrir ficha" }).click();
    await p.locator("#nv-direccion:focus[aria-invalid=true]").waitFor();
    await p.keyboard.type("Calle Falsa 123");
    await p.keyboard.press("Enter");
    await p.waitForURL("**/vivienda/VIV-1032");
  },

  async "un decimal en el campo devuelto no cierra su etapa"(p) {
    await p.goto(`${SITIO}/vivienda/VIV-1008`);
    await p.locator("#input-m2Utiles").click();
    await p.keyboard.type("72,5");
    assert.equal(await p.inputValue("#input-m2Utiles"), "72,5");
    await p.getByText("Corrección hecha:").waitFor();
  },

  async "en modo piloto se avanza con un hueco, y queda dicho"(p) {
    await p.goto(`${SITIO}/vivienda/VIV-1008`);
    await p.getByRole("switch", { name: "Modo piloto" }).first().click();
    await p.locator("#panel-avance").getByRole("button", { name: "Firmar y enviar a reformas" }).click();
    await p.getByRole("link", { name: "Ver en Reformas", exact: true }).click();
    await p.getByRole("button", { name: "Aceptar" }).click();
    await p.getByText("Firmado en modo piloto con campos pendientes:").waitFor();
    assert.equal(await p.getByText("La ficha llegó completa").count(), 0);

    await p.goto(`${SITIO}/vivienda/VIV-1024`);
    await p.locator("#panel-avance").getByRole("button", { name: "Avanzar a Visita" }).click();
    await p.getByText("Modo piloto: se registra 1 campo pendiente.").waitFor();
  },

  async "una devolución por otro motivo lleva a su aviso"(p) {
    await p.goto(SITIO);
    await p.evaluate((memoria) => {
      const datos = JSON.parse(localStorage.getItem(memoria) ?? "null");
      if (datos) throw new Error("se esperaba el navegador vacío");
    }, MEMORIA);
    await p.goto(`${SITIO}/vivienda/VIV-1012`);
    await p.getByRole("switch", { name: "Modo piloto" }).first().click();
    await p.locator("#panel-avance").getByRole("button", { name: "Avanzar a Firma" }).click();
    await p.locator("#panel-avance").getByRole("button", { name: "Firmar y enviar a reformas" }).click();
    await p.getByRole("link", { name: "Ver en Reformas", exact: true }).click();
    await p.getByRole("button", { name: "Devolver a Supply" }).click();
    await p.locator("#dev-campo").selectOption("otro");
    await p.locator("dialog").getByRole("button", { name: "Devolver a Supply" }).click();
    await p.locator("#dev-comentario:focus[aria-invalid=true]").waitFor();
    await p.keyboard.type("El portal está en obras");
    await p.locator("dialog").getByRole("button", { name: "Devolver a Supply" }).click();
    await p.getByRole("link", { name: "Ver ficha de la vivienda" }).click();
    await p.locator("#lista-pendientes button", { hasText: "Otro" }).click();
    await p.locator("#campo-otro.destello").waitFor();
  },

  async "una dirección que no existe también tiene título"(p) {
    for (const [ruta, titulo] of [["/vivienda/VIV-9999", "No encontramos esta vivienda"], ["/reformas/TR-9999", "No encontramos este traspaso"]]) {
      await p.goto(SITIO + ruta);
      await p.getByRole("heading", { level: 1, name: titulo }).waitFor();
    }
  },

  async "una palabra larguísima se parte y no se sale de la página"(p) {
    await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(SITIO);
    await p.getByRole("button", { name: "Nueva vivienda" }).click();
    await p.locator("#nv-direccion").fill("Calle".padEnd(80, "larga"));
    await p.getByRole("button", { name: "Crear y abrir ficha" }).click();
    await p.waitForURL("**/vivienda/VIV-1032");
    await p.getByRole("heading", { level: 1 }).waitFor();
    const sobra = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.equal(await sobra(), 0, "la ficha");
    await p.goto(SITIO);
    await p.getByText("Callelarga").waitFor();
    assert.equal(await sobra(), 0, "el embudo");
  },

  async "las opciones y las pestañas se eligen con las flechas"(p) {
    const foco = () => p.evaluate(() => plano(document.activeElement));
    await p.addInitScript(() => {
      window.plano = (e) => `${e.textContent.trim()} ${e.getAttribute("aria-checked") ?? e.getAttribute("aria-selected")}`;
    });
    await p.goto(`${SITIO}/vivienda/VIV-1019`);
    await p.locator("#input-planta").focus();
    await p.keyboard.press("Tab");
    assert.equal(await foco(), "No true", "se entra por la opción elegida");
    await p.keyboard.press("ArrowRight");
    assert.equal(await foco(), "Sí true");
    await p.keyboard.press("Tab");
    assert.equal(await foco(), "2 true");
    await p.keyboard.press("End");
    assert.equal(await foco(), "5 true");

    await p.goto(`${SITIO}/reformas`);
    await p.getByRole("tab", { name: "Todos" }).focus();
    await p.keyboard.press("ArrowLeft");
    assert.equal(await foco(), "Devueltos1 true");
    assert.equal(await p.getByRole("tabpanel", { name: /Devueltos/ }).getByRole("listitem").count(), 1);
  },

  async "ampliada en el móvil, nada se sale de lado"(p) {
    await p.setViewportSize({ width: 280, height: 800 });
    for (const ruta of ["/", "/vivienda/VIV-1017", "/reformas", "/metricas"]) {
      await p.goto(SITIO + ruta);
      await p.getByRole("heading", { level: 1 }).waitFor();
      assert.equal(await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, ruta);
    }
  },

  async "con el contraste alto de Windows se ve lo elegido"(p) {
    await p.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await p.goto(`${SITIO}/vivienda/VIV-1017`);
    const partida = (nombre) => p.getByRole("button", { name: nombre, exact: true });
    await partida("Cocina").click();
    const fondo = (e) => e.evaluate((x) => getComputedStyle(x).backgroundColor);
    assert.notEqual(await fondo(partida("Cocina")), await fondo(partida("Baños")), "la partida elegida");
    const menu = p.getByRole("navigation").getByRole("link");
    assert.notEqual(await fondo(menu.filter({ hasText: "Embudo" }).first()), await fondo(menu.filter({ hasText: "Métricas" }).first()), "el apartado abierto");
  },

  async "en papel, tinta oscura, el embudo entero y nada fijo encima"(p) {
    await p.setViewportSize({ width: 704, height: 1000 });
    await p.goto(SITIO);
    await p.locator("[data-vivienda]").first().waitFor();
    await p.emulateMedia({ media: "print", reducedMotion: "reduce" });
    await p.waitForFunction(() => getComputedStyle(document.querySelector("h1")).color.match(/\d+/g).slice(0, 3).every((v) => v < 60));
    const visto = await p.evaluate(() => ({
      ancho: Math.max(...[...document.querySelectorAll("[data-columna]")].map((c) => c.getBoundingClientRect().right)) <= innerWidth,
      cabecera: document.querySelector("header.sobre-oscuro").getClientRects().length,
    }));
    assert.ok(visto.ancho, "las seis columnas dentro de la hoja");
    assert.equal(visto.cabecera, 0, "la cabecera fija no se imprime");
  },
};

let fallos = 0;
try {
  await esperarSitio();
  for (const traducida of [false, true]) for (const [titulo, prueba] of Object.entries(pruebas)) {
    const nombre = traducida ? `traducida: ${titulo}` : titulo;
    const contexto = await navegador.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: "reduce" });
    if (traducida) await contexto.addInitScript({ path: "tests/traductor.js" });
    const pagina = await contexto.newPage();
    pagina.setDefaultTimeout(10_000);
    const errores = [];
    pagina.on("pageerror", (e) => errores.push(e.message));
    pagina.on("console", (m) => m.type() === "error" && errores.push(m.text()));
    try {
      await prueba(pagina);
      assert.deepEqual(errores, [], "sin errores en la consola");
      console.log(`✔ ${nombre}`);
    } catch (e) {
      fallos++;
      console.error(`✘ ${nombre}\n  ${e.message.replaceAll("\n", "\n  ")}`);
    }
    await contexto.close();
  }
} finally {
  await navegador.close();
  servidor.kill();
}
process.exit(fallos ? 1 : 0);
