const AVISO = /no puede cargar google maps|no pudo cargar google maps|can't load google maps|could not load google maps|no fue posible ubicar|no se pudo ubicar la ubicaci[oó]n|ubicar la ubicaci[oó]n/i;

function tieneCierre(nodo) {
  return Boolean(
    nodo.querySelector('button, [role="button"]')
    || nodo.querySelector('.dismissButton'),
  );
}

export function esAvisoMaps(nodo) {
  if (!nodo || typeof nodo.querySelector !== 'function') return false;
  const texto = String(nodo.textContent || '');
  if (!AVISO.test(texto)) return false;
  return tieneCierre(nodo);
}

export function quitarAvisoMaps(root) {
  if (!root || typeof root.querySelectorAll !== 'function') return 0;
  let n = 0;
  for (const el of [...root.querySelectorAll('div, section, aside')]) {
    if (!esAvisoMaps(el)) continue;
    el.remove();
    n += 1;
  }
  return n;
}

export function vigilarAvisoMaps(root) {
  if (!root || typeof MutationObserver === 'undefined') return () => {};
  quitarAvisoMaps(root);
  const obs = new MutationObserver(() => quitarAvisoMaps(root));
  obs.observe(root, { childList: true, subtree: true });
  return () => obs.disconnect();
}
