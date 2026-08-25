/* =========================================================================
   VERA · Madrid — comportamiento
   Sin dependencias. Todo lo que se anima aquí lo hace con transform,
   opacity o clip-path; nada toca el layout salvo el acordeón de la carta,
   que es la única excepción sancionada.
   ========================================================================= */
(function () {
  'use strict';

  var raiz = document.documentElement;
  raiz.classList.add('js');

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ===================================================================
     1. HORARIO VIVO
     Una sola fuente de verdad. Debe coincidir con la tabla de horarios
     de index.html y con openingHoursSpecification del JSON-LD.
     Minutos desde medianoche; 1440 = medianoche del día siguiente.
     =================================================================== */

  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var DIAS_CORTO = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

  var HORARIO = {
    0: [[810, 990]],                 // domingo   13:30–16:30
    1: [],                           // lunes     cerrado
    2: [[810, 960], [1200, 1410]],   // martes    13:30–16:00 · 20:00–23:30
    3: [[810, 960], [1200, 1410]],   // miércoles
    4: [[810, 960], [1200, 1410]],   // jueves
    5: [[810, 990], [1200, 1440]],   // viernes   13:30–16:30 · 20:00–00:00
    6: [[810, 990], [1200, 1440]]    // sábado
  };

  function reloj() {
    // La hora de Madrid, sea cual sea la zona del visitante.
    var partes = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Europe/Madrid',
      weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }).formatToParts(new Date());

    var mapa = {};
    partes.forEach(function (p) { mapa[p.type] = p.value; });

    var indice = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(mapa.weekday);
    return {
      dia: indice < 0 ? new Date().getDay() : indice,
      minutos: parseInt(mapa.hour, 10) * 60 + parseInt(mapa.minute, 10)
    };
  }

  function hhmm(min) {
    var m = min % 1440;
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  }

  function estadoAhora() {
    var t = reloj();
    var tramos = HORARIO[t.dia] || [];

    for (var i = 0; i < tramos.length; i++) {
      if (t.minutos >= tramos[i][0] && t.minutos < tramos[i][1]) {
        return { abierto: true, corto: 'Abierto', texto: 'Abierto · cierra ' + hhmm(tramos[i][1]) };
      }
    }
    // El siguiente tramo de hoy
    for (var j = 0; j < tramos.length; j++) {
      if (t.minutos < tramos[j][0]) {
        return { abierto: false, corto: 'Cerrado', texto: 'Cerrado · abre hoy ' + hhmm(tramos[j][0]) };
      }
    }
    // El siguiente día con servicio
    for (var d = 1; d <= 7; d++) {
      var sig = (t.dia + d) % 7;
      if ((HORARIO[sig] || []).length) {
        var etiqueta = d === 1 ? 'mañana' : DIAS_CORTO[sig];
        return { abierto: false, corto: 'Cerrado', texto: 'Cerrado · abre ' + etiqueta + ' ' + hhmm(HORARIO[sig][0][0]) };
      }
    }
    return { abierto: false, corto: 'Horario', texto: 'Consulta el horario' };
  }

  function pintarEstado() {
    var e = estadoAhora();
    $$('[data-estado-vera]').forEach(function (nodo) {
      nodo.setAttribute('data-abierto', e.abierto ? 'si' : 'no');
      var texto = $('[data-estado-texto]', nodo);
      if (texto) { texto.textContent = e.texto; }
      var corto = $('[data-estado-corto]', nodo);
      if (corto) { corto.textContent = e.corto; }
    });
    var hoy = reloj().dia;
    $$('[data-dia]').forEach(function (fila) {
      fila.setAttribute('data-hoy', Number(fila.getAttribute('data-dia')) === hoy ? 'si' : 'no');
    });
  }

  pintarEstado();
  setInterval(pintarEstado, 60000);

  /* ===================================================================
     2. CABECERA: sombra de borde, relevo del logotipo y sección activa
     =================================================================== */

  var cabecera = $('.cabecera');
  var logotipoPortada = $('[data-logotipo-portada]');
  var flotante = $('.reserva-flotante');

  if (cabecera) {
    var marcarDesplazada = function () {
      cabecera.setAttribute('data-desplazada', window.scrollY > 12 ? 'si' : 'no');
    };
    marcarDesplazada();
    window.addEventListener('scroll', marcarDesplazada, { passive: true });
  }

  // El relevo: cuando el logotipo grande sale de plano, aparece el pequeño.
  if (logotipoPortada && cabecera && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entradas) {
      var visible = entradas[0].isIntersecting;
      cabecera.setAttribute('data-marca', visible ? 'no' : 'si');
      if (flotante) { flotante.setAttribute('data-visible', visible ? 'no' : 'si'); }
    }, { rootMargin: '-' + (cabecera.offsetHeight + 8) + 'px 0px 0px 0px' }).observe(logotipoPortada);
  }

  // Sección activa en el índice
  var enlacesIndice = $$('[data-direccion]');
  var secciones = $$('section[id], .portada[id]');
  if (secciones.length && 'IntersectionObserver' in window) {
    var activa = null;
    var marcarActiva = function (id) {
      if (id === activa) { return; }
      activa = id;
      enlacesIndice.forEach(function (a) {
        var suyo = a.getAttribute('href') === '#' + id;
        if (suyo) { a.setAttribute('aria-current', 'true'); }
        else { a.removeAttribute('aria-current'); }
      });
    };
    var observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { marcarActiva(e.target.id); }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    secciones.forEach(function (s) { observador.observe(s); });
  }

  /* ===================================================================
     3. ÍNDICE EN MÓVIL + NAVEGACIÓN POR DIRECCIÓN (se teclea el número)
     =================================================================== */

  var conmutador = $('.cabecera__conmutador');
  var panel = $('.panel-indice');

  function cerrarPanel(devolverFoco) {
    if (!panel) { return; }
    panel.setAttribute('data-abierto', 'no');
    if (conmutador) {
      conmutador.setAttribute('aria-expanded', 'false');
      if (devolverFoco) { conmutador.focus(); }
    }
  }

  if (conmutador && panel) {
    conmutador.addEventListener('click', function () {
      var abierto = panel.getAttribute('data-abierto') === 'si';
      panel.setAttribute('data-abierto', abierto ? 'no' : 'si');
      conmutador.setAttribute('aria-expanded', abierto ? 'false' : 'true');
      if (!abierto) {
        var primero = $('a, button', panel);
        if (primero) { primero.focus(); }
      }
    });
    $$('a', panel).forEach(function (a) {
      a.addEventListener('click', function () { cerrarPanel(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && panel.getAttribute('data-abierto') === 'si') { cerrarPanel(true); }
    });
    document.addEventListener('click', function (e) {
      if (panel.getAttribute('data-abierto') !== 'si') { return; }
      if (!panel.contains(e.target) && !conmutador.contains(e.target)) { cerrarPanel(false); }
    });
  }

  // Cada sección tiene una dirección de dos cifras: se teclea y se salta.
  document.addEventListener('keydown', function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) { return; }
    var a = document.activeElement;
    if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) { return; }
    if (a && a.isContentEditable) { return; }
    if (!/^[0-9]$/.test(e.key)) { return; }

    var destino = $('[data-numero="0' + e.key + '"]');
    if (!destino) { return; }
    e.preventDefault();
    cerrarPanel(false);
    destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // Que el teclado también mueva el foco, no sólo la vista.
    destino.setAttribute('tabindex', '-1');
    destino.focus({ preventScroll: true });
  });

  /* ===================================================================
     4. LA CARTA: un plato de cara, el resto en lomo
     =================================================================== */

  $$('[data-carta]').forEach(function (grupo) {
    var platos = $$('.plato', grupo);

    function poner(plato, abrir) {
      var boton = $('.plato__lomo', plato);
      var caja  = $('.plato__panel', plato);
      plato.setAttribute('data-cara', abrir ? 'si' : 'no');
      if (boton) { boton.setAttribute('aria-expanded', abrir ? 'true' : 'false'); }
      if (caja) {
        if (abrir) { caja.removeAttribute('inert'); }
        else { caja.setAttribute('inert', ''); }
      }
    }

    platos.forEach(function (plato, i) {
      poner(plato, i === 0);
      var boton = $('.plato__lomo', plato);
      if (!boton) { return; }
      boton.addEventListener('click', function () {
        var yaEstaba = plato.getAttribute('data-cara') === 'si';
        platos.forEach(function (p) { poner(p, false); });
        poner(plato, !yaEstaba);
      });
    });

    // Flechas para recorrer los lomos sin salir del teclado
    grupo.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') { return; }
      var botones = $$('.plato__lomo', grupo);
      var i = botones.indexOf(document.activeElement);
      if (i < 0) { return; }
      e.preventDefault();
      var siguiente = e.key === 'ArrowDown' ? (i + 1) % botones.length : (i - 1 + botones.length) % botones.length;
      botones[siguiente].focus();
    });
  });

  /* ===================================================================
     5. LA BODEGA: arrastre con proyección de inercia
     El táctil ya trae su propia inercia; esto es para el ratón.
     =================================================================== */

  var rail = $('[data-rail]');
  if (rail) {
    var arrastrando = false, inicioX = 0, inicioScroll = 0, ultimoX = 0, ultimoT = 0, velocidad = 0;

    var proyectar = function (v, deceleracion) {
      deceleracion = deceleracion || 0.996;
      return (v / 1000) * deceleracion / (1 - deceleracion);
    };

    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'touch') { return; }   // el navegador lo hace mejor
      arrastrando = true;
      inicioX = ultimoX = e.clientX;
      inicioScroll = rail.scrollLeft;
      ultimoT = performance.now();
      velocidad = 0;
      rail.setPointerCapture(e.pointerId);
    });

    rail.addEventListener('pointermove', function (e) {
      if (!arrastrando) { return; }
      var dx = e.clientX - inicioX;
      if (Math.abs(dx) > 6) { rail.setAttribute('data-arrastrando', 'si'); }
      var ahora = performance.now();
      var dt = ahora - ultimoT;
      if (dt > 0) { velocidad = (e.clientX - ultimoX) / dt * 1000; }
      ultimoX = e.clientX;
      ultimoT = ahora;
      rail.scrollLeft = inicioScroll - dx;
    });

    var soltar = function (e) {
      if (!arrastrando) { return; }
      arrastrando = false;
      rail.removeAttribute('data-arrastrando');
      try { rail.releasePointerCapture(e.pointerId); } catch (err) { /* el puntero ya se fue */ }
      if (Math.abs(velocidad) < 60) { return; }
      // Se aterriza donde va el gesto, no donde se soltó.
      rail.scrollTo({ left: rail.scrollLeft - proyectar(velocidad), behavior: 'smooth' });
    };
    rail.addEventListener('pointerup', soltar);
    rail.addEventListener('pointercancel', soltar);
    rail.addEventListener('dragstart', function (e) { e.preventDefault(); });

    // Insinuar el gesto: al entrar la sección, el raíl asoma la etiqueta
    // siguiente y vuelve. Sin esto nadie descubre que hay seis vinos.
    var quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!quieto && 'IntersectionObserver' in window) {
      var pista = new IntersectionObserver(function (entradas) {
        if (!entradas[0].isIntersecting) { return; }
        pista.disconnect();
        setTimeout(function () {
          if (rail.scrollLeft > 4) { return; }   // ya lo movió la persona
          rail.scrollTo({ left: 46, behavior: 'smooth' });
          setTimeout(function () { rail.scrollTo({ left: 0, behavior: 'smooth' }); }, 620);
        }, 420);
      }, { threshold: 0.5 });
      pista.observe(rail);
    }
  }

  /* ===================================================================
     6. CONSENTIMIENTO — Google Consent Mode v2
     El estado por defecto (denied) se fija en el <head>, antes que nada.
     Aquí sólo se gestiona la decisión de la persona.
     =================================================================== */

  var CLAVE_CONSENT = 'vera_consentimiento_v2';
  var MESES_VALIDEZ = 12;
  var banner = $('.cookies');

  function gtag() { window.dataLayer.push(arguments); }

  function leerConsentimiento() {
    try {
      var crudo = window.localStorage.getItem(CLAVE_CONSENT);
      if (!crudo) { return null; }
      var v = JSON.parse(crudo);
      var caducidad = MESES_VALIDEZ * 30 * 24 * 60 * 60 * 1000;
      if (!v.fecha || Date.now() - v.fecha > caducidad) { return null; }
      return v;
    } catch (err) { return null; }
  }

  function aplicar(v) {
    window.dataLayer = window.dataLayer || [];
    gtag('consent', 'update', {
      ad_storage:          v.marketing ? 'granted' : 'denied',
      ad_user_data:        v.marketing ? 'granted' : 'denied',
      ad_personalization:  v.marketing ? 'granted' : 'denied',
      analytics_storage:   v.analitica ? 'granted' : 'denied',
      personalization_storage: v.analitica ? 'granted' : 'denied'
    });
    document.dispatchEvent(new CustomEvent('vera:consentimiento', { detail: v }));
  }

  function guardar(v) {
    v.fecha = Date.now();
    try { window.localStorage.setItem(CLAVE_CONSENT, JSON.stringify(v)); } catch (err) { /* modo privado */ }
    aplicar(v);
  }

  function ocultarBanner() {
    if (!banner) { return; }
    banner.setAttribute('data-visible', 'no');
    banner.setAttribute('aria-hidden', 'true');
  }

  function mostrarBanner() {
    if (!banner) { return; }
    banner.removeAttribute('aria-hidden');
    banner.setAttribute('data-visible', 'si');
  }

  var guardado = leerConsentimiento();
  if (guardado) { aplicar(guardado); }
  else if (banner) {
    // Se espera al primer frame para que el panel entre desde abajo y se vea.
    requestAnimationFrame(function () { requestAnimationFrame(mostrarBanner); });
  }

  if (banner) {
    var interruptorAnalitica = $('#consent-analitica');
    var interruptorMarketing = $('#consent-marketing');

    $('[data-consent="todo"]').addEventListener('click', function () {
      guardar({ analitica: true, marketing: true, modo: 'todo' });
      ocultarBanner();
    });

    $('[data-consent="nada"]').addEventListener('click', function () {
      guardar({ analitica: false, marketing: false, modo: 'nada' });
      ocultarBanner();
    });

    var botonDetalle = $('[data-consent="detalle"]');
    botonDetalle.addEventListener('click', function () {
      var abierto = banner.getAttribute('data-detalle') === 'si';
      banner.setAttribute('data-detalle', abierto ? 'no' : 'si');
      botonDetalle.setAttribute('aria-expanded', abierto ? 'false' : 'true');
      botonDetalle.textContent = abierto ? 'Personalizar' : 'Ocultar opciones';
    });

    $('[data-consent="guardar"]').addEventListener('click', function () {
      guardar({
        analitica: !!(interruptorAnalitica && interruptorAnalitica.checked),
        marketing: !!(interruptorMarketing && interruptorMarketing.checked),
        modo: 'personalizado'
      });
      ocultarBanner();
    });

    // Reabrir desde el pie: la decisión siempre es revocable.
    $$('[data-abrir-cookies]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        banner.setAttribute('data-detalle', 'si');
        botonDetalle.setAttribute('aria-expanded', 'true');
        botonDetalle.textContent = 'Ocultar opciones';
        var previo = leerConsentimiento();
        if (interruptorAnalitica) { interruptorAnalitica.checked = !!(previo && previo.analitica); }
        if (interruptorMarketing) { interruptorMarketing.checked = !!(previo && previo.marketing); }
        mostrarBanner();
        $('[data-consent="todo"]').focus();
      });
    });
  }

  /* ===================================================================
     7. LA HOJA DE RESERVA
     Validación en línea, trampa antispam y consentimiento explícito
     para los datos de salud (alergias e intolerancias).
     =================================================================== */

  var formulario = $('[data-formulario-reserva]');
  if (formulario) {
    var nacido = Date.now();
    var aviso = $('[data-aviso]', formulario);
    var boton = $('[data-enviar]', formulario);
    var campoAlergias = $('#reserva-alergias', formulario);
    var bloqueSalud = $('[data-consent-salud]', formulario);
    var checkSalud = $('#reserva-salud', formulario);
    var campoComensales = $('#reserva-comensales', formulario);
    var avisoGrupo = $('[data-aviso-grupo]', formulario);

    var MENSAJES = {
      nombre:     'Falta tu nombre. Escríbelo para que sepamos a quién esperamos.',
      telefono:   'Necesitamos un teléfono válido (9 dígitos) por si tenemos que avisarte de algo el mismo día.',
      email:      'Ese correo no parece completo. Revisa que tenga arroba y dominio, por ejemplo nombre@correo.es',
      fecha:      'Elige una fecha. No aceptamos reservas para días ya pasados.',
      turno:      'Elige un turno para saber si tenemos mesa.',
      comensales: 'Dinos cuántos venís.',
      privacidad: 'Necesitamos tu confirmación para poder tratar la reserva.',
      salud:      'Nos has indicado alergias o intolerancias. Necesitamos tu permiso expreso para pasárselas a cocina.'
    };

    function marcar(nodo, hay, mensaje) {
      var envoltorio = nodo.closest('.campo') || nodo.closest('.consentimiento');
      if (!envoltorio) { return; }
      envoltorio.setAttribute('data-error', hay ? 'si' : 'no');
      nodo.setAttribute('aria-invalid', hay ? 'true' : 'false');
      var caja = $('.campo__error', envoltorio);
      if (caja && mensaje) { caja.textContent = mensaje; }
    }

    function validarCampo(nodo) {
      var v = (nodo.value || '').trim();
      var id = nodo.id.replace('reserva-', '');
      var hay = false;

      if (nodo.required && !v && nodo.type !== 'checkbox') { hay = true; }
      if (nodo.type === 'checkbox' && nodo.required && !nodo.checked) { hay = true; }
      if (!hay && id === 'telefono' && v) { hay = !/^[+()\d\s.-]{9,20}$/.test(v) || v.replace(/\D/g, '').length < 9; }
      if (!hay && id === 'email' && v) { hay = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
      if (!hay && id === 'fecha' && v) { hay = v < new Date().toISOString().slice(0, 10); }

      marcar(nodo, hay, MENSAJES[id]);
      return !hay;
    }

    $$('input, select, textarea', formulario).forEach(function (nodo) {
      if (nodo.classList.contains('trampa-campo')) { return; }
      nodo.addEventListener('blur', function () { validarCampo(nodo); });
      nodo.addEventListener('input', function () {
        var env = nodo.closest('.campo') || nodo.closest('.consentimiento');
        if (env && env.getAttribute('data-error') === 'si') { validarCampo(nodo); }
      });
    });

    // El consentimiento sanitario sólo se pide cuando de verdad hay dato de salud.
    function revisarSalud() {
      var hayDato = campoAlergias && campoAlergias.value.trim().length > 0;
      if (!bloqueSalud || !checkSalud) { return; }
      bloqueSalud.hidden = !hayDato;
      checkSalud.required = !!hayDato;
      if (!hayDato) { marcar(checkSalud, false); }
    }
    if (campoAlergias) { campoAlergias.addEventListener('input', revisarSalud); revisarSalud(); }

    // Los grupos grandes se cierran por teléfono: mejor decirlo antes.
    if (campoComensales && avisoGrupo) {
      var revisarGrupo = function () {
        avisoGrupo.hidden = Number(campoComensales.value) < 9;
      };
      campoComensales.addEventListener('change', revisarGrupo);
      revisarGrupo();
    }

    function mostrarAviso(tono, titulo, texto) {
      if (!aviso) { return; }
      aviso.setAttribute('data-tono', tono);
      aviso.setAttribute('data-visible', 'si');
      $('h3', aviso).textContent = titulo;
      $('p', aviso).textContent = texto;
    }

    function correoDeRespaldo(datos) {
      var cuerpo = [
        'Nombre: ' + datos.nombre,
        'Teléfono: ' + datos.telefono,
        'Email: ' + datos.email,
        'Fecha: ' + datos.fecha,
        'Turno: ' + datos.turno,
        'Comensales: ' + datos.comensales,
        'Ocasión: ' + (datos.ocasion || '—'),
        'Alergias e intolerancias: ' + (datos.alergias || '—'),
        'Comentarios: ' + (datos.comentarios || '—')
      ].join('\n');
      return 'mailto:' + formulario.dataset.correo +
        '?subject=' + encodeURIComponent('Reserva · ' + datos.nombre + ' · ' + datos.fecha) +
        '&body=' + encodeURIComponent(cuerpo);
    }

    formulario.addEventListener('submit', function (e) {
      e.preventDefault();

      // Trampa 1: campo señuelo. Ninguna persona lo ve, ningún robot lo deja vacío.
      var senuelo = $('.trampa-campo', formulario);
      if (senuelo && senuelo.value) { return; }

      // Trampa 2: un formulario relleno en menos de tres segundos no lo rellenó nadie.
      if (Date.now() - nacido < 3000) { return; }

      var validos = true;
      $$('input, select, textarea', formulario).forEach(function (nodo) {
        if (nodo.classList.contains('trampa-campo')) { return; }
        if (!nodo.required && !nodo.value) { return; }
        if (nodo.offsetParent === null && nodo.type !== 'checkbox') { return; }
        if (nodo.type === 'checkbox' && !nodo.required) { return; }
        if (!validarCampo(nodo)) { validos = false; }
      });

      if (!validos) {
        var primero = $('[data-error="si"] input, [data-error="si"] select, [data-error="si"] textarea', formulario);
        mostrarAviso('mal', 'Revisa los campos marcados',
          'Hay ' + $$('[data-error="si"]', formulario).length + ' campo(s) por corregir. Están señalados justo debajo de su etiqueta.');
        if (primero) { primero.focus(); }
        return;
      }

      var datos = {};
      new FormData(formulario).forEach(function (valor, clave) { datos[clave] = valor; });

      boton.setAttribute('data-cargando', 'si');
      boton.setAttribute('aria-busy', 'true');

      var destino = formulario.dataset.endpoint;

      var terminarBien = function (titulo, texto) {
        boton.removeAttribute('data-cargando');
        boton.removeAttribute('aria-busy');
        mostrarAviso('bien', titulo, texto);
      };

      if (destino) {
        fetch(destino, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(datos)
        }).then(function (r) {
          if (!r.ok) { throw new Error('respuesta ' + r.status); }
          formulario.reset();
          revisarSalud();
          terminarBien('Solicitud enviada',
            'Te confirmamos la mesa por teléfono o correo en menos de dos horas dentro del horario de sala. Si es para hoy, llámanos y lo cerramos al momento.');
        }).catch(function () {
          boton.removeAttribute('data-cargando');
          boton.removeAttribute('aria-busy');
          mostrarAviso('mal', 'No hemos podido enviarlo',
            'Algo ha fallado por nuestro lado. Llámanos al ' + (formulario.dataset.telefono || '') + ' y te damos mesa en el momento.');
        });
      } else {
        // Sin backend configurado: se abre el correo con la reserva ya escrita.
        window.location.href = correoDeRespaldo(datos);
        terminarBien('Ya casi está',
          'Se ha abierto tu programa de correo con la reserva escrita. Dale a enviar y te respondemos en menos de dos horas. Si prefieres, llámanos.');
      }
    });
  }
})();
