import assert from "node:assert/strict";
import test from "node:test";
import { destinoMenu, conversationDetailBackPath } from "./sidebar-destino.mjs";

const avisos = [
  { id: "1", ruta: "/dashboard/conversations/42" },
  { id: "2", ruta: "/dashboard/call-center?tab=checkin&solicitud=9" },
];

test("Conversaciones abre el listado aunque haya un aviso de chat", () => {
  assert.equal(destinoMenu("/dashboard/conversations", avisos), "/dashboard/conversations");
});

test("Call Center sí puede abrir el aviso pendiente de la misma pantalla", () => {
  assert.equal(
    destinoMenu("/dashboard/call-center", avisos),
    "/dashboard/call-center?tab=checkin&solicitud=9",
  );
});

test("Dashboard no se desvía por avisos de otras secciones", () => {
  assert.equal(destinoMenu("/dashboard", avisos), "/dashboard");
});

test("Volver del detalle de conversación regresa al listado", () => {
  assert.equal(conversationDetailBackPath(), "/dashboard/conversations");
});
