export const CONVERSATIONS_LIST_PATH = "/dashboard/conversations";

const pathOf = (ruta) => String(ruta || "").split("?")[0];

export function destinoMenu(url, avisos = []) {
  if (!url || url === "/dashboard") return "/dashboard";
  const aviso = avisos.find((item) => pathOf(item.ruta) === url);
  return aviso?.ruta || url;
}

export function conversationDetailBackPath() {
  return CONVERSATIONS_LIST_PATH;
}
