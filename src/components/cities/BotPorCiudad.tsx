import { FormEvent, useEffect, useState } from "react";
import { Loader2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { citiesService, BotCiudad, BotConfig } from "@/services/citiesService";
import { canEdit } from "@/utils/permissions";

const numeroValido = (numero: string) => {
  const digitos = numero.replace(/\D/g, "").length;
  return numero.length <= 20 && /^\+?[0-9\s\-()]+$/.test(numero) && digitos >= 10 && digitos <= 15;
};

const errorNumero = (ciudad: BotCiudad) => {
  const numero = (ciudad.bot_numero_contacto || "").trim();
  if (!numero) return ciudad.bot_activo ? null : "Escribe un número para apagar el bot.";
  return numeroValido(numero) ? null : "Escribe un número de 10 a 15 dígitos.";
};

const conNumeroSugerido = (config: BotConfig): BotConfig => ({
  ...config,
  ciudades: config.ciudades.map((ciudad) => {
    const soporte = (ciudad.numero_soporte_cliente || "").trim();
    return {
      ...ciudad,
      bot_activo: Boolean(ciudad.bot_activo),
      bot_numero_contacto: ciudad.bot_numero_contacto || (numeroValido(soporte) ? soporte : ""),
    };
  }),
});

const BotPorCiudad = () => {
  const { toast } = useToast();
  const editable = canEdit("cities");
  const [config, setConfig] = useState<BotConfig | null>(null);
  const [errorCarga, setErrorCarga] = useState(false);
  const [validar, setValidar] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const cargar = async () => {
    setErrorCarga(false);
    try {
      setConfig(conNumeroSugerido((await citiesService.getBotConfig()).data));
    } catch {
      setErrorCarga(true);
    }
  };

  useEffect(() => {
    void cargar();
  }, []);

  if (!config) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-10 text-sm text-muted-foreground">
          {errorCarga ? (
            <>
              <p role="alert">No se pudo cargar la configuración del bot.</p>
              <Button variant="outline" className="h-11" onClick={cargar}>Reintentar</Button>
            </>
          ) : (
            <p className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Cargando configuración del bot...</p>
          )}
        </CardContent>
      </Card>
    );
  }

  const cambiar = (id: number, cambios: Partial<BotCiudad>) =>
    setConfig({ ...config, ciudades: config.ciudades.map((c) => (c.id === id ? { ...c, ...cambios } : c)) });

  const mensaje = config.mensaje.trim();
  const errorMensaje = validar && !mensaje ? "Escribe el mensaje que recibirán los clientes." : null;
  const apagadas = config.ciudades.filter((c) => !c.bot_activo);
  const ejemplo = apagadas[0] || config.ciudades[0];

  const guardar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const invalida = config.ciudades.find(errorNumero);
    if (!mensaje || invalida) {
      setValidar(true);
      document.getElementById(mensaje ? `bot-numero-${invalida!.id}` : "bot-mensaje")?.focus();
      return;
    }
    setGuardando(true);
    try {
      setConfig(conNumeroSugerido((await citiesService.saveBotConfig(config)).data));
      setValidar(false);
      toast({ title: "Cambios guardados", description: "La configuración del bot se actualizó." });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "No se pudieron guardar los cambios",
        variant: "destructive",
      });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Bot de WhatsApp por ciudad</CardTitle>
        <CardDescription>
          Cuando apagas el bot de una ciudad, sus clientes reciben este mensaje con el número de contacto al final.
          {config.ciudades.length > 0 && ` ${apagadas.length} de ${config.ciudades.length} ciudades con el bot apagado.`}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={guardar} noValidate className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="bot-mensaje">Mensaje cuando el bot está apagado</Label>
              <Textarea
                id="bot-mensaje"
                rows={4}
                maxLength={1000}
                value={config.mensaje}
                disabled={!editable}
                aria-invalid={Boolean(errorMensaje)}
                aria-describedby={errorMensaje ? "bot-mensaje-error" : undefined}
                onChange={(e) => setConfig({ ...config, mensaje: e.target.value })}
              />
              {errorMensaje && <p id="bot-mensaje-error" className="text-sm text-destructive">{errorMensaje}</p>}
            </div>
            {ejemplo && (
              <div className="space-y-2">
                <p className="text-sm font-medium leading-none">Así lo verá un cliente de {ejemplo.nombre}</p>
                <p className="whitespace-pre-wrap break-words rounded-md bg-muted p-3 text-sm text-foreground">
                  {`${mensaje} ${(ejemplo.bot_numero_contacto || "").trim()}`.trim()}
                </p>
              </div>
            )}
          </div>

          {config.ciudades.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Todavía no hay ciudades registradas.</p>
          ) : (
            <ul className="divide-y border-y">
              {config.ciudades.map((ciudad) => {
                const error = validar ? errorNumero(ciudad) : null;
                return (
                  <li key={ciudad.id} className="grid gap-3 py-4 md:grid-cols-[1fr_10rem_18rem] md:items-start md:gap-6">
                    <div className="md:pt-6">
                      <p className="font-medium text-foreground">{ciudad.nombre}</p>
                      <p className="text-sm text-muted-foreground">
                        {ciudad.departamento}
                        {ciudad.estado_inicial !== "activa" && ` · Ciudad ${ciudad.estado_inicial.replace("en_construccion", "en construcción")}`}
                      </p>
                    </div>
                    <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-sm md:mt-6">
                      <Switch
                        checked={ciudad.bot_activo}
                        disabled={!editable}
                        aria-label={`Bot de ${ciudad.nombre}`}
                        aria-describedby={ciudad.bot_activo ? undefined : `bot-aviso-${ciudad.id}`}
                        onCheckedChange={(bot_activo) => cambiar(ciudad.id, { bot_activo })}
                      />
                      <span className={ciudad.bot_activo ? "text-foreground" : "font-medium text-destructive"}>
                        {ciudad.bot_activo ? "Encendido" : "Apagado"}
                      </span>
                    </label>
                    <div className="space-y-2">
                      <Label htmlFor={`bot-numero-${ciudad.id}`} className="block leading-4">
                        WhatsApp de contacto<span className="sr-only"> de {ciudad.nombre}</span>
                      </Label>
                      <Input
                        id={`bot-numero-${ciudad.id}`}
                        type="tel"
                        maxLength={20}
                        className="h-11"
                        value={ciudad.bot_numero_contacto || ""}
                        disabled={!editable}
                        aria-invalid={Boolean(error)}
                        aria-describedby={error ? `bot-numero-error-${ciudad.id}` : undefined}
                        onChange={(e) => cambiar(ciudad.id, { bot_numero_contacto: e.target.value })}
                      />
                      {error && <p id={`bot-numero-error-${ciudad.id}`} className="text-sm text-destructive">{error}</p>}
                    </div>
                    {!ciudad.bot_activo && (
                      <p id={`bot-aviso-${ciudad.id}`} className="flex items-start gap-2 text-sm text-foreground md:col-span-3">
                        <Truck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        Los clientes con entrega en la ruta del día seguirán recibiendo los avisos y el código de su pedido.
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {editable ? (
            <div className="flex justify-end">
              <Button type="submit" className="h-11 w-full gap-2 sm:w-auto" disabled={guardando}>
                {guardando && <Loader2 className="h-4 w-4 animate-spin" />}
                Guardar cambios
              </Button>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Necesitas permiso para editar ciudades y cambiar esta configuración.</p>
          )}
        </form>
      </CardContent>
    </Card>
  );
};

export default BotPorCiudad;
