# fragancefinely · Tienda en línea

Tienda de perfumes de **fragancefinely** (Bogotá, Colombia), hecha con HTML, CSS y JavaScript sencillos y publicada gratis con GitHub Pages.

## ¿Qué hay en cada archivo?

| Archivo | Para qué sirve |
|---|---|
| `productos.json` | **La lista de productos.** Es lo único que necesitas editar para cambiar precios, stock o agregar perfumes. |
| `index.html` | El esqueleto de la página (encabezado, pie, botón de WhatsApp). |
| `css/estilos.css` | Colores, letras y diseño. |
| `js/productos.js` | Lee `productos.json` y da formato a los precios ($120.000). |
| `js/carrito.js` | Solo la lógica del carrito (guardar, cantidades, stock, total). |
| `js/pagos.js` | Cómo se finaliza la compra. Hoy: WhatsApp. Mañana: Wompi o Mercado Pago. |
| `js/app.js` | Dibuja las pantallas: inicio, catálogo, ficha, carrito y finalizar. |
| `img/logo.png` | El logo. |
| `img/productos/` | Fotos de los perfumes (`p001.jpg`, `p002.jpg`, ...). |

## Cómo cambiar un precio

1. En GitHub, abre `productos.json` y toca el lápiz ✏️ (Edit).
2. Busca el perfume (Ctrl+F con su nombre).
3. Cambia el número de `"precio"`, por ejemplo `120000` → `135000`. Sin puntos, sin `$`.
4. Abajo toca **Commit changes**. En 1–2 minutos la página se actualiza.

## Cómo agregar un perfume

1. Abre `productos.json` y toca el lápiz ✏️.
2. Copia un bloque completo `{ ... }` de otro perfume y pégalo después del último, separado por una **coma**.
3. Cambia los datos. El `"id"` debe ser nuevo (ej. `"P044"`) y la `"foto"` `"img/productos/p044.jpg"`.
4. Si lo tienes en casa: `"disponibilidad": "En casa"`, con `"precio"` y `"stock"`.
   Si es por pedido: `"disponibilidad": "Por pedido al proveedor"` y `"precio": null`, `"stock": null`.
5. **Commit changes**.

> Cuidado con las comas y las comillas: si falta una, la página muestra "No pudimos cargar el catálogo". Puedes revisar el archivo en https://jsonlint.com

### Otros campos útiles
- `"categoria"`: `"Perfume"`, `"Crema"`, `"Splash"` o `"Kit/Regalo"`. El filtro aparece solo cuando hay productos de esa categoría.
- `"genero"`: `"Mujer"`, `"Hombre"` o `"Unisex"`.
- `"destacado": true` (opcional): el perfume aparece en "Destacados" del inicio. Si ninguno lo tiene, se muestran los primeros disponibles.
- `"stock": 0` muestra "Agotado".

## Cómo subir fotos
Sube la foto a `img/productos/` con el nombre del id en minúsculas: `P002` → `p002.jpg` (en GitHub: carpeta → **Add file → Upload files**).

## Futuro: pasarela de pago y envíos
- **Pago (Wompi / Mercado Pago):** se agrega un método nuevo en `js/pagos.js` (lista `METODOS`) y se cambia `metodoActivo`. El carrito no cambia.
- **Envíos:** se calcula en `costoEnvio()` dentro de `js/carrito.js`; el total y el mensaje lo usan automáticamente.
