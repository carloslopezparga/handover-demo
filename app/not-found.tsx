import { BotonEnlace, EstadoVacio } from "@/components/ui";

export default function NoEncontrado() {
  return (
    <EstadoVacio
      nivel="h1"
      ilustracion="busqueda"
      titulo="Esta página no existe"
      descripcion="Revisa el enlace o vuelve al embudo de Supply."
      accion={<BotonEnlace href="/">Ir al embudo</BotonEnlace>}
    />
  );
}
