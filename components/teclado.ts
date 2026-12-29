import type { KeyboardEvent } from "react";

const PASO: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

/**
 * Flechas, Inicio y Fin dentro de un grupo de opciones o de pestañas, como en los controles del
 * navegador: se entra con el tabulador una sola vez y dentro se elige con las flechas.
 */
export function elegirConFlechas(e: KeyboardEvent<HTMLElement>) {
  const opciones = [...e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"], [role="tab"]')];
  const desde = opciones.indexOf(document.activeElement as HTMLElement);
  if (desde < 0) return;
  let hasta: number;
  if (e.key === "Home") hasta = 0;
  else if (e.key === "End") hasta = opciones.length - 1;
  else if (PASO[e.key]) hasta = (desde + PASO[e.key] + opciones.length) % opciones.length;
  else return;
  e.preventDefault();
  opciones[hasta].focus();
  opciones[hasta].click();
}
