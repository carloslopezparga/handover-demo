// Las reglas de la ficha: qué cuenta como completo, qué bloquea el avance y cómo salen las métricas.

import assert from "node:assert/strict";
import { test } from "node:test";
import { formatDuracion, formatEuros, formatFecha, parseNumero, plural } from "../lib/format";
import { calcularMetricas } from "../lib/metrics";
import { crearDatosEjemplo } from "../lib/seed";
import { buscarCampo, ETAPAS, siguienteEstado, TODOS_LOS_CAMPOS } from "../lib/stages";
import type { Ficha, ValorCampo, Vivienda } from "../lib/types";
import { camposPendientes, devolucionPendiente, fichaCompletaEnSuEtapa, progresoEtapa, serializarValor, textoValor, validarCampo } from "../lib/validation";

const validar = (clave: string, valor: ValorCampo, ficha: Ficha = {}) => validarCampo(buscarCampo(clave)!.campo, valor, ficha);
const ejemplo = (id: string): Vivienda => crearDatosEjemplo().viviendas.find((v) => v.id === id)!;
const claves = (v: Vivienda) => camposPendientes(v).map((p) => p.clave);

test("los números se leen como se escriben en España", () => {
  const casos: [string, number | null][] = [
    ["185.000", 185000],
    ["185000", 185000],
    ["1.234.567", 1234567],
    ["6,2", 6.2],
    ["6.2", 6.2],
    ["1.234,5", 1234.5],
    [" 28 000 € ", 28000],
    ["6,4 %", 6.4],
    ["72,5", 72.5],
    ["-3", -3],
    ["", null],
    ["abc", null],
    ["1,2,3", null],
    ["12.", null],
    ["85 m2", null],
  ];
  for (const [texto, esperado] of casos) assert.equal(parseNumero(texto), esperado, `«${texto}»`);
});

test("los formatos son los de aquí", () => {
  assert.equal(formatEuros("185.000").replace(/\s/g, " "), "185.000 €");
  assert.equal(formatEuros("nada"), "—");
  assert.equal(formatFecha("2026-10-19"), "19 oct 2026");
  assert.equal(formatDuracion(0), "Inmediato");
  assert.equal(formatDuracion(3 * 24 * 3_600_000), "3 días");
  assert.equal(plural(1, "campo pendiente", "campos pendientes"), "1 campo pendiente");
  assert.equal(plural(2, "campo pendiente", "campos pendientes"), "2 campos pendientes");
});

test("cada tipo de campo distingue vacío, a medias y completo", () => {
  const casos: [string, ValorCampo, "vacío" | "completo" | RegExp][] = [
    ["direccion", "", "vacío"],
    ["direccion", "Ca", /corto/],
    ["direccion", "Calle Mayor 1", "completo"],
    ["contactoPropietario", "Carmen", /teléfono \(9 cifras\) o un email/],
    ["contactoPropietario", "Carmen · 600 000 000", "completo"],
    ["contactoPropietario", "carmen@example.com", "completo"],
    ["precioPedido", "9.000", /Mínimo 10\.000/],
    ["precioPedido", "185.000", "completo"],
    ["habitaciones", "2,5", /entero/],
    ["habitaciones", "0", "completo"],
    ["encajeInversor", { respuesta: "si", comentario: "" }, /comentario/],
    ["encajeInversor", { respuesta: "", comentario: "Encaja" }, /sí o no/],
    ["encajeInversor", { respuesta: "no", comentario: "Zona cara" }, "completo"],
    ["estadoVivienda", 3, "completo"],
    ["estadoVivienda", 6, /entre 1 y 5/],
    ["fechaFirma", "2026-12-29", "completo"],
    ["alcanceReforma", [], "vacío"],
    ["alcanceReforma", ["cocina"], "completo"],
    ["documentacion", ["notaSimple"], /Falta: Contrato de compraventa/],
    ["documentacion", ["notaSimple", "contrato"], "completo"],
    ["fotos", ["/a.svg"], /1 de 3: faltan 2 fotos/],
    ["fotos", ["/a.svg", "/b.svg"], /2 de 3: falta 1 foto$/],
    ["fotos", ["/a.svg", "no", "tampoco"], /^2 URL no válidas$/],
    ["fotos", ["/a.svg", "/b.svg", "https://example.com/c.jpg"], "completo"],
  ];
  for (const [clave, valor, esperado] of casos) {
    const r = validar(clave, valor);
    const caso = `${clave}: ${JSON.stringify(valor)}`;
    assert.equal(r.vacio, esperado === "vacío", caso);
    assert.equal(r.completo, esperado === "completo", caso);
    if (esperado instanceof RegExp) assert.match(r.error ?? "", esperado, caso);
    else assert.equal(r.error, undefined, caso);
  }
});

test("los m² útiles no pueden superar los construidos", () => {
  assert.match(validar("m2Utiles", "90", { m2Construidos: "88" }).error ?? "", /No puede superar los m² construidos \(88\)/);
  assert.ok(validar("m2Utiles", "88", { m2Construidos: "88" }).completo);
  assert.ok(validar("m2Utiles", "90", {}).completo, "sin los construidos todavía no se puede comparar");
});

test("para salir de una etapa hacen falta sus datos y los de las anteriores, no los de después", () => {
  assert.deepEqual(claves(ejemplo("VIV-1017")), ["alcanceReforma", "costeReforma"]);
  assert.deepEqual(claves(ejemplo("VIV-1012")), [], "lista para pasar a Firma aunque Firma esté vacía");
  const v = ejemplo("VIV-1012");
  v.ficha.contactoPropietario = "";
  const [falta] = camposPendientes(v);
  assert.equal(falta.etapaNombre, "Lead");
  assert.equal(falta.motivo, "Sin rellenar");
  assert.ok(fichaCompletaEnSuEtapa(v), "a su etapa no le falta nada, pero a la ficha sí");
  assert.deepEqual(claves({ ...v, etapa: "traspasada" }), []);
});

test("lo que devuelve Reformas bloquea hasta que se corrige o se marca como revisado", () => {
  const v = ejemplo("VIV-1008");
  assert.ok(devolucionPendiente(v));
  assert.deepEqual(claves(v), ["m2Utiles"]);
  assert.ok(camposPendientes(v)[0].devuelto);
  assert.ok(!devolucionPendiente({ ...v, ficha: { ...v.ficha, m2Utiles: "72,5" } }));

  // Un dato que ya era válido también espera: Reformas ha dicho que está mal.
  const otro = ejemplo("VIV-1008");
  otro.ficha.m2Utiles = "72";
  otro.devolucion = { ...otro.devolucion!, campo: "costeReforma", campoEtiqueta: "Coste estimado de la reforma", valorAlDevolver: serializarValor(otro.ficha.costeReforma) };
  assert.deepEqual(claves(otro), ["costeReforma"]);
  assert.deepEqual(claves({ ...otro, devolucion: { ...otro.devolucion, revisada: true } }), []);

  // Y un motivo que no es ningún campo de la ficha.
  otro.devolucion = { ...otro.devolucion, campo: "otro", campoEtiqueta: "Otro", valorAlDevolver: serializarValor(undefined) };
  assert.deepEqual(claves(otro), ["otro"]);
});

test("el progreso cuenta solo los obligatorios de la etapa", () => {
  assert.deepEqual(progresoEtapa(ejemplo("VIV-1017"), "oferta"), { completos: 2, total: 4 });
  assert.deepEqual(progresoEtapa(ejemplo("VIV-1019"), "visita"), { completos: 8, total: 9 });
});

test("la configuración de las etapas es coherente", () => {
  const todas = TODOS_LOS_CAMPOS.map((c) => c.campo.clave);
  assert.equal(new Set(todas).size, todas.length, "ninguna clave repetida");
  for (const { campo } of TODOS_LOS_CAMPOS) {
    if (campo.noMayorQue) assert.ok(buscarCampo(campo.noMayorQue), campo.clave);
    if (["seleccion", "multiSeleccion", "casillas"].includes(campo.tipo)) assert.ok(campo.opciones?.length, campo.clave);
  }
  assert.deepEqual(ETAPAS.map((e) => siguienteEstado(e.id)), ["cualificacion", "visita", "oferta", "firma", "traspasada"]);
});

test("los valores se leen bien en la ficha de solo lectura", () => {
  const v = ejemplo("VIV-1012");
  const texto = (clave: string) => textoValor(buscarCampo(clave)!.campo, v.ficha[clave]).replace(/\s/g, " ");
  assert.equal(texto("precioAcordado"), "168.000 €");
  assert.equal(texto("m2Utiles"), "71 m²");
  assert.equal(texto("rentabilidadBruta"), "6,6 %");
  assert.equal(texto("planta"), "4ª");
  assert.equal(texto("ascensor"), "Sí");
  assert.equal(texto("estadoVivienda"), "3 de 5");
  assert.equal(texto("alcanceReforma"), "Cocina, Suelos, Pintura, Carpintería");
  assert.equal(texto("fotos"), "5 fotos");
  assert.equal(textoValor(buscarCampo("fotos")!.campo, ["/a.svg"]), "1 foto");
  assert.equal(texto("fechaFirma"), "—");
});

test("las métricas miran el primer traspaso de cada vivienda", () => {
  const { viviendas, traspasos } = crearDatosEjemplo();
  const antes = calcularMetricas(viviendas, traspasos);
  assert.equal(antes.pctALaPrimera, 0.5);
  assert.deepEqual(antes.conFichaCompleta, { aceptados: 1, revisados: 1 });
  assert.deepEqual(antes.conPendientes, { aceptados: 0, revisados: 1 });
  assert.deepEqual(antes.motivos, [{ campo: "m² útiles", veces: 1 }]);
  assert.equal(antes.porEtapa.reduce((n, e) => n + e.viviendas, 0), viviendas.length);

  // La devuelta se corrige y se acepta: la primera vez ya no cambia.
  const segundo = { ...traspasos[0], id: "TR-0142", creadoEn: new Date().toISOString(), estado: "Aceptado" as const, motivoDevolucion: undefined, camposPendientes: undefined };
  const despues = calcularMetricas(viviendas, [segundo, ...traspasos]);
  assert.equal(despues.pctALaPrimera, 0.5);
  assert.equal(despues.totalTraspasos, 3);
  assert.equal(calcularMetricas([], []).pctALaPrimera, null);
});
