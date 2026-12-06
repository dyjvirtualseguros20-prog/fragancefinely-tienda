/* =========================================================
   carrito.js
   SOLO la lógica del carrito. No dibuja nada en pantalla.
   - Se guarda en el navegador del cliente (localStorage).
   - No deja agregar más unidades que el stock.
   - Calcula subtotal, envío y total.
   Así, el día que cambiemos WhatsApp por Wompi o Mercado Pago,
   este archivo sigue sirviendo igual.
   ========================================================= */
(function () {
  'use strict';

  var CLAVE = 'fragancefinely_carrito_v1';
  var oyentes = [];

  // Cada línea del carrito: { id: 'P002', cantidad: 1 }
  var lineas = leer();

  function leer() {
    try {
      var guardado = JSON.parse(localStorage.getItem(CLAVE));
      return Array.isArray(guardado) ? guardado.filter(function (l) { return l && l.id && l.cantidad > 0; }) : [];
    } catch (e) {
      return [];
    }
  }

  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(lineas)); } catch (e) { /* navegador sin espacio o en modo privado */ }
    oyentes.forEach(function (fn) { fn(); });
  }

  function buscarLinea(id) {
    for (var i = 0; i < lineas.length; i++) if (lineas[i].id === id) return lineas[i];
    return null;
  }

  /** Máximo de unidades que se pueden pedir de un producto (su stock). */
  function maximo(producto) {
    if (!producto) return 0;
    if (producto.stock === null) return 99;
    return Math.max(0, producto.stock);
  }

  /**
   * Agrega unidades. Devuelve { ok: true } o { ok: false, motivo: '...' }.
   */
  function agregar(id, cantidad) {
    cantidad = cantidad || 1;
    var p = Catalogo.buscarPorId(id);
    if (!p || !Catalogo.esComprable(p)) return { ok: false, motivo: 'Este producto no está disponible para compra directa.' };
    var linea = buscarLinea(id);
    var actual = linea ? linea.cantidad : 0;
    var tope = maximo(p);
    if (actual >= tope) {
      return { ok: false, motivo: 'Solo hay ' + tope + (tope === 1 ? ' unidad' : ' unidades') + ' disponible' + (tope === 1 ? '' : 's') + ' y ya está en tu carrito.' };
    }
    var nueva = Math.min(tope, actual + cantidad);
    if (linea) linea.cantidad = nueva; else lineas.push({ id: id, cantidad: nueva });
    guardar();
    return { ok: true, limitado: nueva < actual + cantidad };
  }

  /** Cambia la cantidad (respetando el stock). Si es 0 o menos, se quita. */
  function cambiarCantidad(id, cantidad) {
    var linea = buscarLinea(id);
    if (!linea) return;
    var tope = maximo(Catalogo.buscarPorId(id));
    cantidad = Math.floor(Number(cantidad) || 0);
    if (cantidad <= 0) return quitar(id);
    linea.cantidad = Math.min(cantidad, tope);
    guardar();
  }

  function quitar(id) {
    lineas = lineas.filter(function (l) { return l.id !== id; });
    guardar();
  }

  function vaciar() {
    lineas = [];
    guardar();
  }

  /**
   * Revisa el carrito contra productos.json (por si cambiaste un precio,
   * bajó el stock o quitaste un perfume). Se llama al cargar la página.
   */
  function sincronizar() {
    var cambio = false;
    lineas = lineas.filter(function (l) {
      var p = Catalogo.buscarPorId(l.id);
      if (!p || !Catalogo.esComprable(p)) { cambio = true; return false; }
      var tope = maximo(p);
      if (l.cantidad > tope) { l.cantidad = tope; cambio = true; }
      return l.cantidad > 0;
    });
    if (cambio) guardar();
  }

  /** Lista detallada: producto, cantidad, precio unitario y subtotal de la línea. */
  function detalle() {
    return lineas.map(function (l) {
      var p = Catalogo.buscarPorId(l.id);
      return p ? { producto: p, cantidad: l.cantidad, precio: p.precio, subtotal: p.precio * l.cantidad, maximo: maximo(p) } : null;
    }).filter(Boolean);
  }

  function cantidadTotal() {
    return lineas.reduce(function (s, l) { return s + l.cantidad; }, 0);
  }

  function subtotal() {
    return detalle().reduce(function (s, d) { return s + d.subtotal; }, 0);
  }

  /**
   * ENVÍO: por ahora $0 (se acuerda por WhatsApp).
   * En el futuro aquí se puede calcular según barrio o zona de Bogotá,
   * y el total, el mensaje y la pasarela lo tomarán automáticamente.
   */
  function costoEnvio(/* datosCliente */) {
    return 0;
  }

  function total(datosCliente) {
    return subtotal() + costoEnvio(datosCliente);
  }

  /** Permite que la pantalla se actualice sola cuando el carrito cambia. */
  function alCambiar(fn) { oyentes.push(fn); }

  // Si el cliente tiene la tienda abierta en dos pestañas, mantenerlas iguales.
  window.addEventListener('storage', function (e) {
    if (e.key === CLAVE) { lineas = leer(); oyentes.forEach(function (fn) { fn(); }); }
  });

  window.Carrito = {
    agregar: agregar,
    cambiarCantidad: cambiarCantidad,
    quitar: quitar,
    vaciar: vaciar,
    sincronizar: sincronizar,
    detalle: detalle,
    cantidadTotal: cantidadTotal,
    cantidadDe: function (id) { var l = buscarLinea(id); return l ? l.cantidad : 0; },
    maximo: maximo,
    subtotal: subtotal,
    costoEnvio: costoEnvio,
    total: total,
    alCambiar: alCambiar
  };
})();
