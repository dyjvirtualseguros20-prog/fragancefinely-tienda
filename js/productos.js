/* =========================================================
   productos.js
   Lee el archivo productos.json (la ÚNICA fuente de productos)
   y ofrece funciones de ayuda: formato de precios, búsqueda, etc.
   Para cambiar precios o agregar perfumes NO toques este archivo:
   edita productos.json.
   ========================================================= */
(function () {
  'use strict';

  var ARCHIVO = 'productos.json';

  var datos = { tienda: {}, productos: [] };

  /** Descarga productos.json. "no-cache" hace que los cambios de precio se vean pronto. */
  function cargar() {
    return fetch(ARCHIVO, { cache: 'no-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('No se pudo leer ' + ARCHIVO);
        return r.json();
      })
      .then(function (json) {
        datos.tienda = json.tienda || {};
        datos.productos = (json.productos || []).map(normalizar);
        return datos;
      });
  }

  /** Completa valores que puedan faltar para que la página nunca se rompa. */
  function normalizar(p) {
    var copia = Object.assign({}, p);
    copia.id = String(p.id);
    copia.categoria = p.categoria || 'Perfume';
    copia.genero = p.genero || 'Unisex';
    copia.precio = typeof p.precio === 'number' ? p.precio : null;
    copia.stock = typeof p.stock === 'number' ? p.stock : null;
    copia.foto = p.foto || ('img/productos/' + copia.id.toLowerCase() + '.jpg');
    return copia;
  }

  /** ¿Se puede comprar directamente? (está "En casa", tiene precio y hay stock) */
  function esComprable(p) {
    return p.disponibilidad === 'En casa' && p.precio !== null && (p.stock === null || p.stock > 0);
  }

  function esPorPedido(p) {
    return p.disponibilidad !== 'En casa';
  }

  function estaAgotado(p) {
    return p.disponibilidad === 'En casa' && p.stock !== null && p.stock <= 0;
  }

  /** 120000 -> "$120.000" (pesos colombianos, sin decimales) */
  function formatoPrecio(valor) {
    if (valor === null || valor === undefined || isNaN(valor)) return '';
    var entero = Math.round(Number(valor));
    return '$' + String(entero).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function buscarPorId(id) {
    for (var i = 0; i < datos.productos.length; i++) {
      if (datos.productos[i].id === id) return datos.productos[i];
    }
    return null;
  }

  /** Quita tildes y pasa a minúsculas, para que buscar "lancome" encuentre "Lancôme". */
  function simplificar(texto) {
    return String(texto || '')
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase();
  }

  window.Catalogo = {
    cargar: cargar,
    datos: datos,
    buscarPorId: buscarPorId,
    esComprable: esComprable,
    esPorPedido: esPorPedido,
    estaAgotado: estaAgotado,
    formatoPrecio: formatoPrecio,
    simplificar: simplificar
  };
})();
