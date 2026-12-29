"use client";

// Ventana modal sobre el <dialog> del navegador: mientras está abierta no se llega a nada de lo que
// hay detrás (tampoco con el tabulador), se cierra con Escape o pulsando fuera y, al cerrarse, el
// foco vuelve a donde estaba.

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";

interface Props {
  abierto: boolean;
  titulo: string;
  descripcion?: string;
  onCerrar: () => void;
  children: ReactNode;
  pie?: ReactNode;
}

export function Dialogo({ abierto, ...ventana }: Props) {
  return abierto ? <Ventana {...ventana} /> : null;
}

function Ventana({ titulo, descripcion, onCerrar, children, pie }: Omit<Props, "abierto">) {
  const idTitulo = useId();
  const ventana = useRef<HTMLDialogElement>(null);

  // Solo al abrirse y al cerrarse. Si dependiera de `onCerrar`, que es otra función cada vez que se
  // escribe algo en el formulario, el foco volvería al primer campo con cada letra.
  useEffect(() => {
    const dialogo = ventana.current;
    const anterior = document.activeElement as HTMLElement | null;
    dialogo?.showModal();
    dialogo?.querySelector<HTMLElement>("input, select, textarea, button:not([data-cerrar])")?.focus();
    return () => {
      dialogo?.close();
      anterior?.focus();
    };
  }, []);

  return (
    <dialog
      ref={ventana}
      aria-labelledby={idTitulo}
      onCancel={(e) => {
        e.preventDefault();
        onCerrar();
      }}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCerrar();
      }}
      className="animar-velo m-0 h-dvh max-h-none w-screen max-w-none items-end justify-center p-0 backdrop-blur-[2px] backdrop:bg-transparent open:flex sm:items-center sm:p-4"
    >
      <div className="animar-dialogo max-h-[92dvh] w-full overflow-y-auto rounded-t-xl border border-borde bg-superficie text-tinta shadow-flotante sm:max-w-lg sm:rounded-xl">
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div>
            <h2 id={idTitulo} className="font-display text-2xl leading-8 font-semibold tracking-[-0.01em] text-tinta">
              {titulo}
            </h2>
            {descripcion && <p className="mt-1 text-[15px] text-secundario">{descripcion}</p>}
          </div>
          <button
            type="button"
            data-cerrar
            onClick={onCerrar}
            className="-mt-1 -mr-2 rounded-lg p-2 text-secundario transition-colors hover:bg-fondo-2 hover:text-tinta"
            aria-label="Cerrar"
          >
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <div className="px-6 py-6">{children}</div>
        {pie && <div className="flex flex-col-reverse gap-2 border-t border-borde px-6 py-4 sm:flex-row sm:justify-end">{pie}</div>}
      </div>
    </dialog>
  );
}
