---
name: landing-sin-js-y-css-compartido
description: metrik-landing, portada y /clarity comparten assets/empresa.css; contenido visible sin JS via clase .js; /clarity sale de clarity.html por cleanUrls
metadata:
  type: project
---

En metrik-landing la portada (index.html) y clarity.html comparten `assets/empresa.css` (las demas paginas siguen con CSS inline). El contenido se ve sin JavaScript: un script en el head pone la clase `js` en `<html>` y solo entonces `.fade-up` y `.hero-ch` parten ocultos; las FAQ son `<details open>` que el JS pliega.

**Why:** regla `contenido-publico-legible-por-ia`: la IA lee el HTML sin ejecutar JS.
**How to apply:** pagina publica nueva = `nombre.html` en la raiz (cleanUrls la sirve en `/nombre`), cargar `/assets/consentimiento.js` y revisar el numeral 5.4 de `privacidad.html`. Para probar en local con rutas limpias, un servidor python que mapee `/x` a `x.html`; para capturas con el chromium de `~/.cache/ms-playwright` poner `min-height:0` al hero si la ventana es alta.
