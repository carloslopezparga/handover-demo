"use client";

// "Devolver a Supply": Reformas elige el campo que falta o está mal y deja un comentario.

import { useRef, useState } from "react";
import { ETAPAS } from "@/lib/stages";
import type { Traspaso } from "@/lib/types";
import { validarCampo } from "@/lib/validation";
import { Dialogo } from "../Dialogo";
import { Boton, CLASE_ETIQUETA, CLASE_INPUT, MarcaObligatorio } from "../ui";

/** Primer campo obligatorio incompleto de la copia, para proponerlo por defecto. */
function campoSugerido(t: Traspaso): string {
  for (const etapa of ETAPAS) {
    for (const c of etapa.campos) {
      if (c.obligatorio && !validarCampo(c, t.ficha[c.clave] ?? null, t.ficha).completo) return c.clave;
    }
  }
  return "";
}

interface Props {
  traspaso: Traspaso;
  abierto: boolean;
  onCerrar: () => void;
  onDevolver: (campo: string, comentario: string) => void;
}

export function DialogoDevolver({ traspaso, abierto, onCerrar, onDevolver }: Props) {
  const [campo, setCampo] = useState(() => campoSugerido(traspaso));
  const [comentario, setComentario] = useState("");
  const [intentado, setIntentado] = useState(false);
  const selector = useRef<HTMLSelectElement>(null);
  const texto = useRef<HTMLTextAreaElement>(null);

  const campoValido = campo !== "";
  const comentarioValido = comentario.trim().length >= 5;

  function confirmar() {
    setIntentado(true);
    if (!campoValido || !comentarioValido) {
      (campoValido ? texto : selector).current?.focus();
      return;
    }
    onDevolver(campo, comentario);
  }

  return (
    <Dialogo
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="Devolver a Supply"
      descripcion="La vivienda vuelve a la etapa Firma con una alerta visible para el captador."
      pie={
        <>
          <Boton variante="secundario" onClick={onCerrar}>
            Cancelar
          </Boton>
          <Boton onClick={confirmar}>Devolver a Supply</Boton>
        </>
      }
    >
      <div className="space-y-6">
        <div>
          <label htmlFor="dev-campo" className={CLASE_ETIQUETA}>
            ¿Qué campo falta o está mal?
            <MarcaObligatorio pendiente={!campoValido} />
          </label>
          <select
            ref={selector}
            id="dev-campo"
            value={campo}
            onChange={(e) => setCampo(e.target.value)}
            className={CLASE_INPUT}
            aria-invalid={intentado && !campoValido}
            aria-describedby={intentado && !campoValido ? "dev-campo-error" : undefined}
          >
            <option value="">Selecciona un campo…</option>
            {ETAPAS.map((etapa) => (
              <optgroup key={etapa.id} label={etapa.nombre}>
                {etapa.campos.map((c) => (
                  <option key={c.clave} value={c.clave}>
                    {c.etiqueta}
                  </option>
                ))}
              </optgroup>
            ))}
            <optgroup label="Otros">
              <option value="otro">Otro motivo</option>
            </optgroup>
          </select>
          {intentado && !campoValido && (
            <p id="dev-campo-error" className="mt-2 text-[13px] font-medium text-error">
              Elige el campo afectado.
            </p>
          )}
        </div>
        <div>
          <label htmlFor="dev-comentario" className={CLASE_ETIQUETA}>
            Comentario para Supply
            <MarcaObligatorio pendiente={!comentarioValido} />
          </label>
          <textarea
            ref={texto}
            id="dev-comentario"
            rows={3}
            value={comentario}
            onChange={(e) => setComentario(e.target.value)}
            placeholder="Ej.: Faltan los m² útiles; sin ellos no podemos presupuestar suelos."
            className={CLASE_INPUT}
            aria-invalid={intentado && !comentarioValido}
            aria-describedby={intentado && !comentarioValido ? "dev-comentario-error" : undefined}
          />
          {intentado && !comentarioValido && (
            <p id="dev-comentario-error" className="mt-2 text-[13px] font-medium text-error">
              Explica brevemente el motivo (mínimo 5 caracteres).
            </p>
          )}
        </div>
      </div>
    </Dialogo>
  );
}
