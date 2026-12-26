# Chapuzón (sitio de demostración)

Marca ficticia. Vite + GSAP + Lenis + PixiJS + Matter.js.

```
npm install
npm run dev      # desarrollo
npm run build    # sale en dist/
```

- Precios y textos del catálogo: `src/data.js`.
- Arte: `src/art/art.js` se genera desde el PDF, sin redibujar:
  `python tools/extraer_arte.py "ruta/Catalogo Chapuzon.pdf"`
- Gestos, duraciones y curvas del libro de marca: `src/core/motion.js`.

## Ilustraciones

- Moño, tapón y pata: dibujados para el sitio en `src/art/accesorios.js`; sustituir si hay oficiales.
- Niloca trepando: se usa la pose sentada, saltando de letra en letra.

La cita y el pedido son simulaciones: no envían ni guardan datos.
