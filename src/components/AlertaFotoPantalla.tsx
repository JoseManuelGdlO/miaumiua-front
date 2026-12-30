import { Smartphone } from "lucide-react";
import { config } from "@/config/environment";
import type { Solicitud } from "@/services/callCenterService";

const TITULOS = { odometro: "Odómetro de inicio", combustible: "Ticket de combustible" } as const;

export function AlertaFotoPantalla({ evidencias }: { evidencias?: Solicitud["evidencias"] }) {
  return (
    <>
      {(["odometro", "combustible"] as const).map((tipo) => {
        const foto = evidencias?.[tipo];
        const alerta = foto?.alertas?.find((item) => item.codigo === "SCREEN_CAPTURE");
        if (!foto || !alerta) return null;
        const src = foto.url ? `${config.imageBaseUrl}${foto.url}` : null;
        return (
          <div key={tipo} role="alert" className="flex items-center gap-3 rounded-xl bg-red-100 px-4 py-3 text-sm text-red-950">
            {src ? (
              <a href={src} target="_blank" rel="noreferrer" aria-label={`Ver foto: ${TITULOS[tipo]}`} className="shrink-0">
                <img src={src} alt="" className="h-16 w-16 rounded-md object-cover" />
              </a>
            ) : <Smartphone className="h-5 w-5 shrink-0" aria-hidden />}
            <div className="min-w-0">
              <p className="font-semibold">{TITULOS[tipo]}: posible foto de una pantalla</p>
              <p className="mt-1">{alerta.mensaje}</p>
            </div>
          </div>
        );
      })}
    </>
  );
}
