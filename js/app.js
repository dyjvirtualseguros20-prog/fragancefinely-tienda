/* =========================================================
   app.js
   Dibuja las pantallas de la tienda y conecta todo:
     #/                -> Inicio
     #/catalogo        -> Catálogo con filtros y buscador
     #/producto/P002   -> Ficha de un producto
     #/carrito         -> Carrito
     #/finalizar       -> Datos del cliente y envío del pedido
   ========================================================= */
(function () {
  'use strict';

  var app = document.getElementById('app');
  var f = Catalogo.formatoPrecio;

  // Orden en que se muestran las categorías (las que no estén aquí salen al final).
  var ORDEN_CATEGORIAS = ['Perfume', 'Crema', 'Splash', 'Kit/Regalo'];
  var GENEROS = ['Mujer', 'Hombre', 'Unisex'];

  // Filtros del catálogo (se recuerdan mientras el cliente navega).
  var filtros = { categoria: 'Todas', genero: 'Todos', texto: '' };

  /* ---------- utilidades ---------- */

  function esc(texto) {
    return String(texto === null || texto === undefined ? '' : texto)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function avisar(texto) {
    var el = document.getElementById('aviso');
    el.textContent = texto;
    el.classList.add('visible');
    clearTimeout(avisar._t);
    avisar._t = setTimeout(function () { el.classList.remove('visible'); }, 2600);
  }

  function actualizarContador() {
    var n = Carrito.cantidadTotal();
    var el = document.getElementById('contador-carrito');
    el.textContent = n;
    el.hidden = n === 0;
  }

  function abrirEnlace(url) {
    // En celular abrimos en la misma pestaña (así WhatsApp se abre directo, también desde Instagram).
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
      window.location.href = url;
    } else {
      window.open(url, '_blank', 'noopener');
    }
  }

  function mensajeConsulta(p) {
    return 'Hola fragancefinely, quisiera consultar por el perfume *' + p.nombre + '* de ' + p.marca +
      ' (por pedido). ¿Me cuentas el precio y el tiempo de entrega? Gracias.';
  }

  /**
   * Foto del producto. Si existe img/productos/p001.jpg se muestra;
   * si no, queda la tarjeta negra provisional con el nombre en dorado.
   */
  function foto(p, extra) {
    return '' +
      '<div class="foto ' + (extra || '') + '">' +
        '<div class="foto-provisional" aria-hidden="true">' +
          '<span class="prov-marca">' + esc(p.marca) + '</span>' +
          '<span class="prov-linea"></span>' +
          '<span class="prov-nombre">' + esc(p.nombre) + '</span>' +
          '<span class="prov-linea"></span>' +
          '<span class="prov-firma">fragancefinely</span>' +
        '</div>' +
        '<img src="' + esc(p.foto) + '" alt="' + esc(p.nombre + ' – ' + p.marca) + '" loading="lazy" ' +
          'onload="this.classList.add(\'lista\')" onerror="this.remove()">' +
      '</div>';
  }

  function etiquetaEstado(p) {
    if (Catalogo.esPorPedido(p)) return '<span class="estado estado-pedido">Por pedido</span>';
    if (Catalogo.estaAgotado(p)) return '<span class="estado estado-agotado">Agotado</span>';
    return '<span class="estado estado-casa">Disponible</span>';
  }

  function detallesCortos(p) {
    var partes = [];
    if (p.concentracion) partes.push(p.concentracion);
    if (p.ml) partes.push(p.ml + ' ml');
    partes.push(p.genero);
    return partes.map(esc).join(' · ');
  }

  function botonProducto(p) {
    if (Catalogo.esPorPedido(p)) {
      return '<button class="boton boton-contorno" data-consultar="' + esc(p.id) + '">Consultar por WhatsApp</button>';
    }
    if (!Catalogo.esComprable(p)) {
      return '<button class="boton" disabled>Agotado</button>';
    }
    var lleno = Carrito.cantidadDe(p.id) >= Carrito.maximo(p);
    return '<button class="boton" data-agregar="' + esc(p.id) + '"' + (lleno ? ' disabled' : '') + '>' +
      (lleno ? 'En tu carrito' : 'Agregar al carrito') + '</button>';
  }

  function tarjeta(p) {
    return '' +
      '<article class="tarjeta">' +
        '<a href="#/producto/' + encodeURIComponent(p.id) + '" class="tarjeta-enlace">' +
          foto(p) +
          etiquetaEstado(p) +
          '<div class="tarjeta-info">' +
            '<p class="tarjeta-marca">' + esc(p.marca) + '</p>' +
            '<h3 class="tarjeta-nombre">' + esc(p.nombre) + '</h3>' +
            '<p class="tarjeta-detalle">' + detallesCortos(p) + '</p>' +
            '<p class="tarjeta-precio">' + (p.precio !== null && !Catalogo.esPorPedido(p) ? f(p.precio) : '<span class="por-pedido">Por pedido</span>') + '</p>' +
          '</div>' +
        '</a>' +
        '<div class="tarjeta-accion">' + botonProducto(p) + '</div>' +
      '</article>';
  }

  /* ---------- PANTALLA: INICIO ---------- */

  function destacados() {
    var todos = Catalogo.datos.productos;
    // Si en productos.json algún perfume tiene "destacado": true, se usan esos.
    var marcados = todos.filter(function (p) { return p.destacado === true; });
    if (marcados.length) return marcados.slice(0, 8);
    // Si no, se muestran los primeros disponibles en casa.
    return todos.filter(Catalogo.esComprable).slice(0, 8);
  }

  function pantallaInicio() {
    document.title = 'fragancefinely · Perfumes originales en Bogotá';
    app.innerHTML = '' +
      '<section class="portada">' +
        '<img src="img/logo.png" alt="fragancefinely" class="portada-logo" width="900" height="555">' +
        '<h1 class="portada-titulo">fragancefinely</h1>' +
        '<p class="portada-frase">Descubre el arte de perfumar.<br>Fragancias de lujo, elegidas para ti, con entrega en Bogotá.</p>' +
        '<a href="#/catalogo" class="boton boton-grande">Ver catálogo</a>' +
      '</section>' +
      '<section class="seccion">' +
        '<div class="seccion-titulo"><span class="adorno"></span><h2>Destacados</h2><span class="adorno"></span></div>' +
        '<div class="rejilla">' + destacados().map(tarjeta).join('') + '</div>' +
        '<div class="centrado"><a href="#/catalogo" class="boton boton-contorno">Ver todo el catálogo</a></div>' +
      '</section>' +
      '<section class="seccion beneficios">' +
        '<div><strong>Entrega en Bogotá</strong><span>Coordinamos tu entrega por WhatsApp.</span></div>' +
        '<div><strong>Pago fácil</strong><span>Efectivo, Nequi, Daviplata o transferencia.</span></div>' +
        '<div><strong>Asesoría personal</strong><span>Te ayudamos a encontrar tu fragancia.</span></div>' +
      '</section>';
  }

  /* ---------- PANTALLA: CATÁLOGO ---------- */

  function categoriasDisponibles() {
    var set = {};
    Catalogo.datos.productos.forEach(function (p) { set[p.categoria] = true; });
    var lista = Object.keys(set);
    lista.sort(function (a, b) {
      var ia = ORDEN_CATEGORIAS.indexOf(a), ib = ORDEN_CATEGORIAS.indexOf(b);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b);
    });
    return lista;
  }

  function chips(nombre, opciones, actual) {
    return opciones.map(function (o) {
      return '<button class="chip' + (o === actual ? ' activo' : '') + '" data-filtro="' + nombre + '" data-valor="' + esc(o) + '" aria-pressed="' + (o === actual) + '">' + esc(o) + '</button>';
    }).join('');
  }

  function productosFiltrados() {
    var texto = Catalogo.simplificar(filtros.texto.trim());
    var lista = Catalogo.datos.productos.filter(function (p) {
      if (filtros.categoria !== 'Todas' && p.categoria !== filtros.categoria) return false;
      if (filtros.genero !== 'Todos' && p.genero !== filtros.genero) return false;
      if (texto && Catalogo.simplificar(p.nombre + ' ' + p.marca).indexOf(texto) === -1) return false;
      return true;
    });
    // Primero los que están en casa, luego los de por pedido.
    return lista.map(function (p, i) { return { p: p, i: i }; })
      .sort(function (a, b) {
        var oa = Catalogo.esComprable(a.p) ? 0 : (Catalogo.esPorPedido(a.p) ? 1 : 2);
        var ob = Catalogo.esComprable(b.p) ? 0 : (Catalogo.esPorPedido(b.p) ? 1 : 2);
        return oa - ob || a.i - b.i;
      })
      .map(function (x) { return x.p; });
  }

  function pintarRejillaCatalogo() {
    var lista = productosFiltrados();
    var rejilla = document.getElementById('rejilla-catalogo');
    var conteo = document.getElementById('conteo');
    if (!rejilla) return;
    conteo.textContent = lista.length + (lista.length === 1 ? ' fragancia' : ' fragancias');
    rejilla.innerHTML = lista.length
      ? lista.map(tarjeta).join('')
      : '<p class="vacio">No encontramos fragancias con esos filtros. <button class="enlace" data-limpiar>Ver todas</button></p>';
  }

  function pantallaCatalogo() {
    document.title = 'Catálogo · fragancefinely';
    var categorias = categoriasDisponibles();
    if (filtros.categoria !== 'Todas' && categorias.indexOf(filtros.categoria) === -1) filtros.categoria = 'Todas';
    app.innerHTML = '' +
      '<section class="seccion">' +
        '<div class="seccion-titulo"><span class="adorno"></span><h1>Catálogo</h1><span class="adorno"></span></div>' +
        '<div class="filtros">' +
          '<label class="buscador">' +
            '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M10 2a8 8 0 0 1 6.3 12.9l5.4 5.4-1.4 1.4-5.4-5.4A8 8 0 1 1 10 2zm0 2a6 6 0 1 0 0 12 6 6 0 0 0 0-12z"/></svg>' +
            '<input type="search" id="buscar" placeholder="Buscar por nombre o marca" value="' + esc(filtros.texto) + '" autocomplete="off" aria-label="Buscar perfume">' +
          '</label>' +
          '<div class="grupo-chips" role="group" aria-label="Categoría">' + chips('categoria', ['Todas'].concat(categorias), filtros.categoria) + '</div>' +
          '<div class="grupo-chips" role="group" aria-label="Género">' + chips('genero', ['Todos'].concat(GENEROS), filtros.genero) + '</div>' +
          '<p class="conteo" id="conteo"></p>' +
        '</div>' +
        '<div class="rejilla" id="rejilla-catalogo"></div>' +
      '</section>';
    pintarRejillaCatalogo();
    document.getElementById('buscar').addEventListener('input', function (e) {
      filtros.texto = e.target.value;
      pintarRejillaCatalogo();
    });
  }

  /* ---------- PANTALLA: FICHA DE PRODUCTO ---------- */

  function filaFicha(titulo, valor) {
    if (!valor) return '';
    return '<div class="ficha-fila"><dt>' + esc(titulo) + '</dt><dd>' + esc(valor) + '</dd></div>';
  }

  function pantallaProducto(id) {
    var p = Catalogo.buscarPorId(id);
    if (!p) {
      app.innerHTML = '<section class="seccion centrado"><h1>No encontramos este producto</h1><p><a href="#/catalogo" class="boton">Volver al catálogo</a></p></section>';
      return;
    }
    document.title = p.nombre + ' – ' + p.marca + ' · fragancefinely';

    var precio;
    if (Catalogo.esPorPedido(p)) {
      precio = '<p class="ficha-precio por-pedido">Por pedido</p><p class="ficha-nota">Lo traemos de nuestro proveedor. Escríbenos y te contamos precio y tiempo de entrega.</p>';
    } else {
      precio = '<p class="ficha-precio">' + f(p.precio) + '</p>' +
        (Catalogo.estaAgotado(p) ? '<p class="ficha-nota">Agotado por ahora.</p>'
          : (p.stock !== null ? '<p class="ficha-nota">' + (p.stock === 1 ? 'Queda 1 unidad disponible.' : 'Quedan ' + p.stock + ' unidades disponibles.') + '</p>' : ''));
    }

    var parecidos = Catalogo.datos.productos.filter(function (o) {
      return o.id !== p.id && o.genero === p.genero && Catalogo.esComprable(o);
    }).slice(0, 4);

    app.innerHTML = '' +
      '<section class="seccion">' +
        '<a href="#/catalogo" class="volver">‹ Volver al catálogo</a>' +
        '<div class="ficha">' +
          foto(p, 'foto-grande') +
          '<div class="ficha-info">' +
            '<p class="tarjeta-marca">' + esc(p.marca) + '</p>' +
            '<h1 class="ficha-nombre">' + esc(p.nombre) + '</h1>' +
            '<p class="tarjeta-detalle">' + esc(p.categoria) + ' · ' + detallesCortos(p) + '</p>' +
            precio +
            '<div class="ficha-accion">' + botonProducto(p) + '</div>' +
            '<dl class="ficha-datos">' +
              filaFicha('Notas', p.notas) +
              filaFicha('Familia olfativa', p.familia) +
              filaFicha('Edad orientativa', p.edad) +
              filaFicha('Momento de uso', p.uso) +
              filaFicha('Concentración', p.concentracion) +
              filaFicha('Contenido', p.ml ? p.ml + ' ml' : '') +
              filaFicha('Género', p.genero) +
            '</dl>' +
          '</div>' +
        '</div>' +
      '</section>' +
      (parecidos.length ? '<section class="seccion">' +
        '<div class="seccion-titulo"><span class="adorno"></span><h2>También te puede gustar</h2><span class="adorno"></span></div>' +
        '<div class="rejilla">' + parecidos.map(tarjeta).join('') + '</div></section>' : '');
  }

  /* ---------- PANTALLA: CARRITO ---------- */

  function pantallaCarrito() {
    document.title = 'Carrito · fragancefinely';
    var items = Carrito.detalle();
    if (!items.length) {
      app.innerHTML = '' +
        '<section class="seccion centrado">' +
          '<div class="seccion-titulo"><span class="adorno"></span><h1>Tu carrito</h1><span class="adorno"></span></div>' +
          '<p class="vacio">Tu carrito está vacío.</p>' +
          '<a href="#/catalogo" class="boton">Ver catálogo</a>' +
        '</section>';
      return;
    }
    app.innerHTML = '' +
      '<section class="seccion estrecha">' +
        '<div class="seccion-titulo"><span class="adorno"></span><h1>Tu carrito</h1><span class="adorno"></span></div>' +
        '<ul class="carrito-lista">' + items.map(function (d) {
          var p = d.producto;
          return '' +
            '<li class="carrito-item">' +
              '<a href="#/producto/' + encodeURIComponent(p.id) + '">' + foto(p, 'foto-mini') + '</a>' +
              '<div class="carrito-info">' +
                '<p class="tarjeta-marca">' + esc(p.marca) + '</p>' +
                '<p class="carrito-nombre">' + esc(p.nombre) + '</p>' +
                '<p class="tarjeta-detalle">' + f(p.precio) + ' c/u' + (p.ml ? ' · ' + p.ml + ' ml' : '') + '</p>' +
                '<div class="cantidad">' +
                  '<button class="cantidad-boton" data-menos="' + esc(p.id) + '" aria-label="Quitar una unidad">−</button>' +
                  '<span class="cantidad-numero" aria-live="polite">' + d.cantidad + '</span>' +
                  '<button class="cantidad-boton" data-mas="' + esc(p.id) + '" aria-label="Agregar una unidad"' + (d.cantidad >= d.maximo ? ' disabled' : '') + '>+</button>' +
                  '<button class="enlace quitar" data-quitar="' + esc(p.id) + '">Quitar</button>' +
                '</div>' +
                (d.cantidad >= d.maximo ? '<p class="ficha-nota">Máximo disponible: ' + d.maximo + '</p>' : '') +
              '</div>' +
              '<p class="carrito-subtotal">' + f(d.subtotal) + '</p>' +
            '</li>';
        }).join('') + '</ul>' +
        '<div class="resumen">' +
          '<div class="resumen-fila"><span>Subtotal</span><span>' + f(Carrito.subtotal()) + '</span></div>' +
          '<div class="resumen-fila"><span>Envío</span><span>Se acuerda por WhatsApp</span></div>' +
          '<div class="resumen-fila resumen-total"><span>Total</span><span>' + f(Carrito.total()) + '</span></div>' +
          '<a href="#/finalizar" class="boton boton-grande boton-ancho">Finalizar compra</a>' +
          '<a href="#/catalogo" class="enlace centrado-bloque">Seguir comprando</a>' +
        '</div>' +
      '</section>';
  }

  /* ---------- PANTALLA: FINALIZAR COMPRA ---------- */

  var CLAVE_CLIENTE = 'fragancefinely_cliente_v1';

  function clienteGuardado() {
    try { return JSON.parse(localStorage.getItem(CLAVE_CLIENTE)) || {}; } catch (e) { return {}; }
  }

  function pantallaFinalizar() {
    document.title = 'Finalizar compra · fragancefinely';
    var items = Carrito.detalle();
    if (!items.length) { location.hash = '#/carrito'; return; }
    var c = clienteGuardado();
    var formas = Pagos.config.formasDePago;

    app.innerHTML = '' +
      '<section class="seccion estrecha">' +
        '<div class="seccion-titulo"><span class="adorno"></span><h1>Finalizar compra</h1><span class="adorno"></span></div>' +
        '<div class="resumen resumen-pedido">' +
          '<p class="resumen-titulo">Tu pedido</p>' +
          items.map(function (d) {
            return '<div class="resumen-fila"><span>' + d.cantidad + ' × ' + esc(d.producto.nombre) + '</span><span>' + f(d.subtotal) + '</span></div>';
          }).join('') +
          '<div class="resumen-fila resumen-total"><span>Total</span><span>' + f(Carrito.total()) + '</span></div>' +
        '</div>' +
        '<form id="form-pedido" class="formulario" novalidate>' +
          '<label>Nombre completo' +
            '<input name="nombre" required autocomplete="name" value="' + esc(c.nombre) + '" placeholder="Ej: María Pérez"></label>' +
          '<label>Barrio y dirección en Bogotá' +
            '<input name="direccion" required autocomplete="street-address" value="' + esc(c.direccion) + '" placeholder="Ej: Cedritos, Calle 140 # 12-34, apto 501"></label>' +
          '<label>Forma de pago' +
            '<select name="formaPago" required>' +
              '<option value="">Elige una opción</option>' +
              formas.map(function (fp) { return '<option' + (c.formaPago === fp ? ' selected' : '') + '>' + esc(fp) + '</option>'; }).join('') +
            '</select></label>' +
          '<label>Nota (opcional)' +
            '<textarea name="nota" rows="2" placeholder="Ej: entregar después de las 5 pm">' + '</textarea></label>' +
          '<p class="error" id="error-form" role="alert"></p>' +
          '<button type="submit" class="boton boton-grande boton-ancho boton-whatsapp">' +
            '<svg viewBox="0 0 32 32" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3z"/></svg>' +
            esc(Pagos.metodoActivo().nombre) + '</button>' +
          '<p class="ficha-nota centrado">Se abrirá WhatsApp con tu pedido ya escrito. Solo tienes que presionar <strong>Enviar</strong>.</p>' +
        '</form>' +
      '</section>';

    document.getElementById('form-pedido').addEventListener('submit', function (e) {
      e.preventDefault();
      var form = e.target;
      var cliente = {
        nombre: form.nombre.value.trim(),
        direccion: form.direccion.value.trim(),
        formaPago: form.formaPago.value,
        nota: form.nota.value.trim()
      };
      var error = document.getElementById('error-form');
      if (!cliente.nombre || !cliente.direccion || !cliente.formaPago) {
        error.textContent = 'Por favor completa tu nombre, tu barrio/dirección y la forma de pago.';
        return;
      }
      error.textContent = '';
      try { localStorage.setItem(CLAVE_CLIENTE, JSON.stringify({ nombre: cliente.nombre, direccion: cliente.direccion, formaPago: cliente.formaPago })); } catch (x) { /* nada */ }

      if (Pagos.config.metodoActivo === 'whatsapp') {
        var url = Pagos.enlaceWhatsApp(Pagos.mensajePedido(cliente));
        pantallaEnviado(url);
        abrirEnlace(url);
      } else {
        Pagos.finalizar(cliente);
      }
    });
  }

  function pantallaEnviado(url) {
    app.innerHTML = '' +
      '<section class="seccion estrecha centrado">' +
        '<div class="seccion-titulo"><span class="adorno"></span><h1>¡Gracias!</h1><span class="adorno"></span></div>' +
        '<p>Abrimos WhatsApp con tu pedido. Presiona <strong>Enviar</strong> en WhatsApp y te responderemos pronto para coordinar la entrega.</p>' +
        '<p><a href="' + esc(url) + '" class="boton boton-whatsapp" target="_blank" rel="noopener">Abrir WhatsApp de nuevo</a></p>' +
        '<p><button class="enlace" data-vaciar>Ya envié mi pedido, vaciar carrito</button></p>' +
        '<p><a href="#/catalogo" class="enlace">Volver al catálogo</a></p>' +
      '</section>';
  }

  /* ---------- NAVEGACIÓN ---------- */

  function router() {
    var ruta = (location.hash || '#/').replace(/^#\/?/, '');
    var partes = ruta.split('/');
    var seccion = partes[0] || 'inicio';

    document.querySelectorAll('.menu a').forEach(function (a) {
      a.classList.toggle('activo', a.getAttribute('data-ruta') === seccion || (seccion === 'producto' && a.getAttribute('data-ruta') === 'catalogo'));
    });

    // En carrito y finalizar escondemos el botón flotante para que no tape el total.
    document.body.classList.toggle('sin-flotante', seccion === 'carrito' || seccion === 'finalizar');

    if (seccion === 'catalogo') pantallaCatalogo();
    else if (seccion === 'producto') pantallaProducto(decodeURIComponent(partes[1] || ''));
    else if (seccion === 'carrito') pantallaCarrito();
    else if (seccion === 'finalizar') pantallaFinalizar();
    else pantallaInicio();

    window.scrollTo(0, 0);
  }

  /** Vuelve a dibujar solo lo necesario cuando cambia el carrito. */
  function refrescarTrasCambio() {
    actualizarContador();
    var seccion = (location.hash || '#/').replace(/^#\/?/, '').split('/')[0];
    if (seccion === 'carrito') {
      var y = window.scrollY;
      pantallaCarrito();
      window.scrollTo(0, y);
      return;
    }
    // En las demás pantallas solo actualizamos los botones "Agregar al carrito".
    document.querySelectorAll('[data-agregar]').forEach(function (b) {
      var p = Catalogo.buscarPorId(b.dataset.agregar);
      var lleno = Carrito.cantidadDe(p.id) >= Carrito.maximo(p);
      b.disabled = lleno;
      b.textContent = lleno ? 'En tu carrito' : 'Agregar al carrito';
    });
  }

  /* ---------- CLICS (un solo "escuchador" para toda la página) ---------- */

  document.addEventListener('click', function (e) {
    var el = e.target.closest('button, [data-filtro]');
    if (!el) return;
    var d = el.dataset;

    if (d.agregar) {
      var r = Carrito.agregar(d.agregar, 1);
      avisar(r.ok ? 'Agregado al carrito ✓' : r.motivo);
    } else if (d.consultar) {
      var p = Catalogo.buscarPorId(d.consultar);
      if (p) abrirEnlace(Pagos.enlaceWhatsApp(mensajeConsulta(p)));
    } else if (d.mas) {
      var res = Carrito.agregar(d.mas, 1);
      if (!res.ok) avisar(res.motivo);
    } else if (d.menos) {
      Carrito.cambiarCantidad(d.menos, Carrito.cantidadDe(d.menos) - 1);
    } else if (d.quitar) {
      Carrito.quitar(d.quitar);
      avisar('Producto quitado del carrito');
    } else if (d.filtro) {
      filtros[d.filtro] = d.valor;
      document.querySelectorAll('[data-filtro="' + d.filtro + '"]').forEach(function (b) {
        var activo = b.dataset.valor === d.valor;
        b.classList.toggle('activo', activo);
        b.setAttribute('aria-pressed', activo);
      });
      pintarRejillaCatalogo();
    } else if (el.hasAttribute('data-limpiar')) {
      filtros = { categoria: 'Todas', genero: 'Todos', texto: '' };
      pantallaCatalogo();
    } else if (el.hasAttribute('data-vaciar')) {
      Carrito.vaciar();
      location.hash = '#/catalogo';
    }
  });

  /* ---------- ARRANQUE ---------- */

  document.getElementById('anio').textContent = new Date().getFullYear();

  Catalogo.cargar()
    .then(function (datos) {
      // Los datos de contacto también se pueden cambiar desde productos.json ("tienda").
      var t = datos.tienda || {};
      if (t.whatsapp) Pagos.config.whatsapp = String(t.whatsapp).replace(/\D/g, '');
      if (t.instagram) Pagos.config.instagram = String(t.instagram).replace(/^@/, '');
      if (t.ciudad) Pagos.config.ciudad = t.ciudad;
      document.getElementById('whatsapp-flotante').href = Pagos.enlaceWhatsApp('Hola fragancefinely, quiero información sobre sus perfumes.');
      document.getElementById('pie-whatsapp').href = Pagos.enlaceWhatsApp();
      document.getElementById('pie-instagram').href = 'https://instagram.com/' + Pagos.config.instagram;
      document.getElementById('pie-instagram').textContent = 'Instagram @' + Pagos.config.instagram;

      Carrito.sincronizar();
      Carrito.alCambiar(refrescarTrasCambio);
      actualizarContador();
      window.addEventListener('hashchange', router);
      router();
    })
    .catch(function (err) {
      console.error(err);
      app.innerHTML = '<section class="seccion centrado"><h1>Ups</h1><p>No pudimos cargar el catálogo. Revisa tu conexión y recarga la página.</p>' +
        '<p class="ficha-nota">(Si administras la tienda: revisa que productos.json no tenga errores de comas o comillas.)</p></section>';
    });
})();
