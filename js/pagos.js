/* =========================================================
   pagos.js
   Aquí se decide CÓMO se finaliza una compra.
   Hoy: se abre WhatsApp con el pedido ya escrito.
   Mañana: se puede agregar Wompi o Mercado Pago como otro
   "método" en la lista METODOS, sin tocar el resto de la página.
   ========================================================= */
(function () {
  'use strict';

  var CONFIG = {
    whatsapp: '573102892285', // número con indicativo 57, sin + ni espacios
    instagram: 'fragancefinely',
    ciudad: 'Bogotá',
    // Opciones que ve el cliente en "Forma de pago"
    formasDePago: [
      'Efectivo contra entrega',
      'Nequi',
      'Daviplata',
      'Transferencia bancaria'
    ],
    // Cuál método usa el botón "Finalizar compra"
    metodoActivo: 'whatsapp'
  };

  function enlaceWhatsApp(texto) {
    return 'https://wa.me/' + CONFIG.whatsapp + (texto ? '?text=' + encodeURIComponent(texto) : '');
  }

  /** Arma el mensaje del pedido. */
  function mensajePedido(cliente) {
    var f = Catalogo.formatoPrecio;
    var lineas = Carrito.detalle();
    var envio = Carrito.costoEnvio(cliente);
    var t = [];
    t.push('Hola fragancefinely, quiero hacer este pedido:');
    t.push('');
    lineas.forEach(function (d) {
      var p = d.producto;
      t.push('• ' + d.cantidad + ' x ' + p.nombre + ' – ' + p.marca + (p.ml ? ' (' + p.ml + ' ml)' : '') +
        ' = ' + f(d.subtotal));
    });
    t.push('');
    if (envio > 0) {
      t.push('Subtotal: ' + f(Carrito.subtotal()));
      t.push('Envío: ' + f(envio));
    }
    t.push('*TOTAL: ' + f(Carrito.total(cliente)) + '*');
    t.push('');
    t.push('Nombre: ' + cliente.nombre);
    t.push('Barrio / dirección (' + CONFIG.ciudad + '): ' + cliente.direccion);
    t.push('Forma de pago: ' + cliente.formaPago);
    if (cliente.nota) t.push('Nota: ' + cliente.nota);
    return t.join('\n');
  }

  /* ---------------------------------------------------------
     MÉTODOS DE PAGO
     Cada método tiene una función "finalizar(cliente)".
     Para agregar Wompi o Mercado Pago en el futuro:
       1. Agregar aquí un método nuevo (por ejemplo "wompi").
       2. Cambiar CONFIG.metodoActivo a "wompi".
     --------------------------------------------------------- */
  var METODOS = {
    whatsapp: {
      nombre: 'Finalizar por WhatsApp',
      finalizar: function (cliente) {
        window.open(enlaceWhatsApp(mensajePedido(cliente)), '_blank');
        return Promise.resolve({ ok: true });
      }
    }
    /*
    wompi: {
      nombre: 'Pagar con Wompi',
      finalizar: function (cliente) {
        // Aquí irá el "Web Checkout" de Wompi usando Carrito.total(cliente)
      }
    },
    mercadopago: {
      nombre: 'Pagar con Mercado Pago',
      finalizar: function (cliente) { ... }
    }
    */
  };

  function metodoActivo() {
    return METODOS[CONFIG.metodoActivo] || METODOS.whatsapp;
  }

  window.Pagos = {
    config: CONFIG,
    enlaceWhatsApp: enlaceWhatsApp,
    mensajePedido: mensajePedido,
    metodoActivo: metodoActivo,
    finalizar: function (cliente) { return metodoActivo().finalizar(cliente); }
  };
})();
