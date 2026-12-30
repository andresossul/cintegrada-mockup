/* ── Envío ──────────────────────────────────────────────── */
const ENDPOINT = '';   // URL que recibirá el lead. Vacío = no se envía nada.
async function enviarLead(payload) {
  if (!ENDPOINT) return { ok: true, simulado: true };
  const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  return { ok: r.ok };
}

(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const diag = $('#diag'), pasos = $('#pasos'), cv = $('#linea'), pagina = $('#pagina'), C = DIAG.consultor;
  const vacio = () => ({ area: '', freno: '', personas: '', rol: '', plazo: '', nombre: '', empresa: '', email: '', region: '', otraRegion: '', canal: '', telefono: '', acepta: false, marketing: false });
  let R = vacio(), i = 0, abierto = false, ocupado = false, origen = null, enviado = false;

  const de = (lista, id) => lista.find(o => o.id === id);
  const area = () => DIAG.areas[R.area], freno = () => de(area().frenos, R.freno);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ── Puntaje y nivel ── */
  const puntaje = () => de(DIAG.personas, R.personas).pts + de(DIAG.roles, R.rol).pts + de(DIAG.plazos, R.plazo).pts + (area().nucleo ? 2 : 0);
  const nivel = () => DIAG.niveles[lim(freno().m + de(DIAG.plazos, R.plazo).margen, 1, 4) - 1];

  const utm = (() => {
    const q = new URLSearchParams(location.search), o = {};
    ['source', 'medium', 'campaign', 'content', 'term'].forEach(k => o[k] = q.get('utm_' + k) || '');
    return o;
  })();

  /* ── Pasos. El avance sube rápido al principio. ── */
  const opciones = (clave, lista) => `<div class="ops" role="group" aria-labelledby="preg">${lista.map((o, k) =>
    `<button class="op${R[clave] === o.id ? ' elegida' : ''}" data-clave="${clave}" data-id="${o.id}" aria-pressed="${R[clave] === o.id}"><i aria-hidden="true">${k + 1}</i><span>${o.txt}</span></button>`).join('')}</div>`;
  const charla = (preg, quien = '') => `<div class="charla">${quien && `<div class="quien"><img src="${C.foto}" alt="${C.nombre}" width="520" height="520"><p>${quien}</p></div>`}<h2 id="preg" tabindex="-1">${preg}</h2></div>`;
  const pregunta = (quien, preg, clave, lista) => `<div class="dos">${charla(preg, quien)}${opciones(clave, lista)}</div>`;
  const campo = (id, rot, tipo, auto, modo = '') => `<div class="campo"><label for="${id}">${rot}</label><input id="${id}" name="${id}" type="${tipo}" autocomplete="${auto}" ${modo} value="${esc(R[id])}" aria-describedby="e-${id}"><p class="error" id="e-${id}" aria-live="polite"></p></div>`;

  const fijo = (txt, atr = '') => `<div class="fijo"><button class="btn" ${atr}><span>${txt}</span></button></div>`;   // siempre a la vista

  const FIN = 9, PASOS = [
    { base: 'claro', av: .2, html: () => pregunta(`Hola, soy ${C.corto}. Son cinco preguntas.`, DIAG.primera, 'area', Object.entries(DIAG.areas).map(([id, a]) => ({ id, txt: a.txt }))) },
    { base: 'papel', av: .45, html: () => pregunta('Pregunta 2 de 5', area().pregunta, 'freno', area().frenos) },
    { base: 'claro', av: .62, html: () => pregunta('Pregunta 3 de 5', '¿Cuántas personas trabajan en la empresa?', 'personas', DIAG.personas) },
    { base: 'papel', av: .75, html: () => pregunta('Pregunta 4 de 5', '¿Cuál es tu rol?', 'rol', DIAG.roles) },
    { base: 'claro', av: .86, html: () => pregunta('Pregunta 5 de 5', '¿Para cuándo necesitas resolverlo?', 'plazo', DIAG.plazos) },
    { base: 'papel', av: .92, clase: 'resultado', html: () => {
      const n = nivel(), f = freno();
      return `<div class="res">
        <div class="perfil"><canvas id="perfil" role="img" aria-label="Nivel de madurez ${n.n} de 4: ${n.nombre}"></canvas><div class="p-txt"><span>Nivel <b>${n.n}</b> de 4</span><strong>${n.nombre}</strong></div></div>
        <div class="lectura">
          <h2 id="preg" tabindex="-1">${n.frase}</h2>
          <div class="accion"><span class="cinta">Tus próximos 30 días</span><p>${f.accion} <b>${de(DIAG.roles, R.rol).como}</b></p></div>
          <div class="pliegue"><button class="porque" data-pliegue aria-expanded="false" aria-controls="causas">¿Qué lo está causando?<i aria-hidden="true"></i></button>
            <div class="panel" id="causas"><div><ul class="causas">${[...f.causas, de(DIAG.personas, R.personas).causa].map(c => `<li>${c}</li>`).join('')}</ul><p class="nota">Causas probables, según tus 5 respuestas.</p></div></div></div>
          ${fijo('Quiero el informe completo', 'data-sigue')}
        </div></div>`;
    } },
    { base: 'claro', av: .94, html: () => `<div class="dos">${charla('¿Dónde está tu empresa?')}
      <form class="datos region" novalidate>${opciones('region', DIAG.regiones)}
        <div class="extra"${R.region === 'otra' ? '' : ' hidden'}><div class="campo"><label for="otraRegion">¿Cuál región?</label><select id="otraRegion" name="otraRegion" aria-describedby="e-otraRegion"><option value="">Elige una región</option>${DIAG.otras.map(r => `<option${R.otraRegion === r ? ' selected' : ''}>${r}</option>`).join('')}</select><p class="error" id="e-otraRegion" aria-live="polite"></p></div>${fijo('Continuar')}</div></form></div>` },
    { base: 'papel', av: .96, html: () => `<div class="dos">${charla('¿A dónde te enviamos el informe completo?')}
      <form class="datos" novalidate>${campo('nombre', 'Tu nombre', 'text', 'name')}${campo('empresa', 'Empresa', 'text', 'organization')}${campo('email', 'Correo', 'email', 'email', 'inputmode="email" spellcheck="false"')}${fijo('Continuar')}</form></div>` },
    { base: 'claro', av: .98, html: () => `<div class="dos">${charla('¿Cómo prefieres que te contactemos?')}
      <form class="datos canal" novalidate>${opciones('canal', DIAG.canales)}
        <div class="tel"${['whatsapp', 'llamada'].includes(R.canal) ? '' : ' hidden'}>${campo('telefono', 'Tu teléfono, por ejemplo 9 1234 5678', 'tel', 'tel', 'inputmode="tel"')}</div>
        <p class="error" id="e-canal" aria-live="polite"></p>
        <div><label class="check"><input type="checkbox" id="acepta" aria-required="true" aria-describedby="e-acepta"${R.acepta ? ' checked' : ''}><span>Acepto que Cintegrada use mis datos para responderme, según su <a href="#privacidad" data-privacidad>política de privacidad</a>.</span></label>
        <p class="error" id="e-acepta" aria-live="polite"></p>
        <label class="check"><input type="checkbox" id="marketing"${R.marketing ? ' checked' : ''}><span>Quiero recibir novedades de Cintegrada (opcional).</span></label></div>
        ${fijo('Enviar y recibir mi informe')}</form></div>` },
    { base: 'claro', av: 1, clase: 'fin', html: () => {
      const c = de(DIAG.canales, R.canal), donde = R.canal === 'correo' ? R.email : R.telefono;
      return `<div class="marco"><svg class="arco-noche" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="78" pathLength="360" stroke-dasharray="250 110"/></svg><img class="retrato" src="${C.foto}" alt="${C.nombre}" width="520" height="520"></div>
        <div class="final"><h2 id="preg" tabindex="-1">Listo, ${esc(R.nombre.trim().split(/\s+/)[0])}. Recibimos tus respuestas.</h2>
        <p><b>${C.nombre}</b> ${c.verbo} <b>${esc(donde)}</b>. ${R.canal === 'correo' ? 'Ahí mismo va tu informe.' : `Tu informe va a <b>${esc(R.email)}</b>.`}</p>
        <button class="btn" data-cerrar><span>Volver al sitio</span></button></div>`;
    } }
  ];

  /* ── Línea de avance: el Horizonte se llena y el punto rueda hasta la respuesta ── */
  const L = { p: 0, onda: 0 };
  function pintarLinea() {
    if (!abierto || i === FIN) { Curva.lienzo(cv); return; }
    const { ctx, w, h } = Curva.lienzo(cv), movil = w < 900, g = movil ? 3 : 4, r = movil ? 6 : 8;
    const x = Math.max(r, L.p * (w - r));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, x, h); ctx.clip();
    Curva.horizonte(ctx, w, h, g); ctx.restore();
    Curva.bola(ctx, x, h - g - r - Math.abs(Math.sin(L.onda * Math.PI)) * 6, r, x / r);
  }
  function avanzar(p) {
    $('#progreso').setAttribute('aria-valuenow', Math.round(p * 100));
    if (RM) { L.p = p; pintarLinea(); return; }
    gsap.to(L, { p, duration: 1, ease: 'power3.out', overwrite: true, onUpdate: pintarLinea });
    gsap.fromTo(L, { onda: 0 }, { onda: 1, duration: .55, ease: 'none', overwrite: false });
  }

  /* ── Perfil: el Horizonte se levanta. Mientras más nivel, más se cierra la «C» ── */
  const GIRO = [1.15, 2.1, 3.1, 4.15];
  function perfil(paso) {
    const c = $('#perfil', paso), n = nivel().n, o = { u: RM ? 1 : 0 };
    const pinta = () => {
      if (!c.isConnected) return;
      const { ctx, w, h } = Curva.lienzo(c), movil = innerWidth < 900;
      const ext = Math.min(h * .46, w * .4), g = ext * .13, R0 = ext - g / 2, cx = movil ? w * .5 : w * .5, base = h - (movil ? 1 : 0);
      const ang = GIRO[n - 1] * o.u, viaje = R0 * GIRO[n - 1] * (1 - o.u);
      const com = { base, R: R0, g, fin: w + 4 };
      Curva.cinta(ctx, { ...com, cx, ang: GIRO[3], plano: '#ECE9F0' });
      Curva.cinta(ctx, { ...com, cx: cx - viaje, ang });
      const [px, py] = Curva.punto({ ...com, cx: cx - viaje }, -ang * R0);
      Curva.bola(ctx, px, py, g * .85, -ang);
      ctx.lineWidth = 3; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(px, py, g * .85, 0, 7); ctx.stroke();
      const t = $('.p-txt', paso); $('b', t).textContent = Math.max(1, Math.round(o.u * n)); t.style.left = cx + 'px'; t.style.top = base - g / 2 - R0 + 'px'; t.style.width = (R0 - g / 2) * 1.75 + 'px';
    };
    pinta(); addEventListener('resize', pinta);
    if (!RM) gsap.to(o, { u: 1, duration: 1.7, delay: .35, ease: 'power3.inOut', onUpdate: pinta });
    /* El nombre del nivel aparece cuando la «C» termina de cerrarse */
    if (!RM) gsap.from($('.p-txt strong', paso), { scale: .6, opacity: 0, duration: .6, delay: 1.65, ease: 'back.out(1.8)', clearProps: 'transform,opacity' });
  }

  /* ── Cambio de paso: la base nueva se abre como el punto de la «i» desde donde se hizo clic ── */
  function ir(n, desde) {
    const viejo = pasos.lastElementChild, P = PASOS[n], dir = viejo && n < i ? -1 : 1;
    i = n; ocupado = true;
    const el = document.createElement('section');
    el.className = `paso ${P.base} ${P.clase || ''}`; el.setAttribute('aria-labelledby', 'preg');
    el.innerHTML = `<div class="barra">${n > 0 && n < FIN ? '<button class="enlace" data-atras>Atrás</button>' : '<span></span>'}${n === FIN ? '<img class="logo-fin" src="assets/logo-color.png" alt="Cintegrada" width="900" height="367">' : '<button class="enlace" data-cerrar>Cerrar</button>'}</div><div class="cuerpo">${P.html()}</div>`;
    if (viejo) { viejo.inert = true; $$('[id]', viejo).forEach(x => x.removeAttribute('id')); }
    pasos.append(el);
    avanzar(P.av);
    const cu = $('.cuerpo', el), mide = () => el.classList.toggle('hay-mas', cu.scrollHeight - cu.scrollTop - cu.clientHeight > 40);
    cu.addEventListener('scroll', mide, { passive: true });
    const ro = new ResizeObserver(mide); ro.observe(cu); [...cu.children].forEach(x => ro.observe(x));
    if (P.clase === 'resultado') perfil(el);
    const listo = () => { viejo && viejo.remove(); el.style.clipPath = ''; ocupado = false; };
    $('#preg', el).focus({ preventScroll: true });
    if (RM || !viejo) { listo(); }
    else {
      const x = desde ? desde[0] : innerWidth / 2, y = desde ? desde[1] : innerHeight;
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 20, o = { r: 0 };
      el.style.clipPath = `circle(0px at ${x}px ${y}px)`;
      gsap.to(o, { r, duration: .7, ease: 'power3.inOut', onUpdate: () => el.style.clipPath = `circle(${o.r}px at ${x}px ${y}px)`, onComplete: listo });
    }
    if (!RM) {
      /* Al avanzar todo entra desde la derecha; al volver, desde la izquierda */
      const t0 = viejo ? .24 : .35, sale = { opacity: 0, ease: 'power3.out', clearProps: 'transform,opacity' };
      if (viejo) gsap.to($$('.charla, .ops, .datos, .res', viejo), { x: -50 * dir, duration: .6, ease: 'power2.in' });
      gsap.from($$('.quien, .charla h2', el), { ...sale, x: 60 * dir, duration: .65, stagger: .07, delay: t0 });
      gsap.from($$('.op', el), { ...sale, x: 60 * dir, duration: .7, stagger: .075, delay: t0 + .08 });
      gsap.from($$('.campo, .datos .fijo, .check, .lectura > *, .final > *', el), { ...sale, y: 28, duration: .6, stagger: .06, delay: t0 + .1 });
      const arco = $('.arco-noche', el), cara = $('.retrato', el);
      if (arco) { gsap.from(arco, { rotation: -140, duration: 1.8, delay: .2, ease: 'power3.out' }); gsap.from($('circle', arco), { attr: { 'stroke-dasharray': '0 360' }, duration: 1.6, delay: .2, ease: 'power3.inOut' }); }
      if (cara) gsap.from(cara, { scale: .7, opacity: 0, duration: 1.1, delay: .7, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  }
  const centro = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  function elegir(b, ev) {
    if (ocupado) return;
    const { clave, id } = b.dataset;
    if (clave === 'area' && R.area !== id) R.freno = '';
    R[clave] = id;
    $$('.op', b.parentNode).forEach(o => { const s = o === b; o.classList.toggle('elegida', s); o.setAttribute('aria-pressed', s); });
    if (clave === 'canal') {
      const t = $('.tel', diag); t.hidden = id === 'correo'; $('#e-canal').textContent = '';
      if (!t.hidden) $('#telefono').focus();
      return;
    }
    if (clave === 'region') {
      const x = $('.extra', diag); x.hidden = id !== 'otra';
      if (id === 'otra') { $('#otraRegion').focus(); return; }
      R.otraRegion = '';
    }
    ocupado = true;
    const pt = ev && ev.clientX ? [ev.clientX, ev.clientY] : centro(b);
    setTimeout(() => abierto ? ir(i + 1, pt) : ocupado = false, RM ? 120 : 380);
  }
  const atras = () => { if (!ocupado && i > 0 && i < FIN) ir(i - 1, [40, 40]); };

  /* ── Validación amable ── */
  const REGLAS = {
    nombre: v => v.trim().length > 1 ? '' : 'Escribe tu nombre para saber a quién responderle.',
    empresa: v => v.trim().length > 1 ? '' : 'Escribe el nombre de tu empresa.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : !v.trim() ? 'Escribe el correo donde quieres recibir el informe.' : !v.includes('@') ? 'Falta la @ en el correo.' : 'Revisa el final del correo, por ejemplo empresa.cl.',
    telefono: v => { const d = v.replace(/\D/g, ''); return d.length >= 9 && d.length <= 15 ? '' : 'Escribe los 9 dígitos, por ejemplo 9 1234 5678.'; },
    otraRegion: v => v ? '' : 'Elige tu región para continuar.'
  };
  function validar(inp) {
    const e = REGLAS[inp.name](inp.value);
    inp.setAttribute('aria-invalid', !!e); $('#e-' + inp.id).textContent = e;
    return !e;
  }
  const aceptado = c => { $('#e-acepta').textContent = c.checked ? '' : 'Marca esta casilla para enviar.'; c.setAttribute('aria-invalid', !c.checked); return c.checked; };
  diag.addEventListener('focusout', e => { if (e.target.matches('.campo input[id]') && e.target.value) validar(e.target); });
  diag.addEventListener('input', e => {
    const t = e.target;
    if (t.type === 'checkbox') { R[t.id] = t.checked; if (t.id === 'acepta' && t.checked) aceptado(t); return; }
    if (!t.matches('.campo input, .campo select')) return;
    R[t.name] = t.value;
    if (t.getAttribute('aria-invalid') === 'true') validar(t);
  });

  diag.addEventListener('submit', async e => {
    e.preventDefault(); if (ocupado) return;
    const btn = $('.fijo .btn', e.target), esCanal = e.target.classList.contains('canal');
    if (esCanal && !R.canal) { $('#e-canal').textContent = 'Elige una de las tres opciones.'; $('.op', e.target).focus(); return; }
    const malos = $$('.campo input, .campo select', e.target).filter(x => !x.closest('[hidden]')).filter(x => !validar(x));
    if (malos.length) { malos[0].focus(); return; }
    if (!esCanal) return ir(i + 1, centro(btn));
    if (!aceptado($('#acepta'))) { $('#acepta').focus(); return; }

    ocupado = true;
    const tel = d => d.length === 9 ? '+56' + d : '+' + d;
    const f = freno();
    const payload = {
      nombre: R.nombre.trim(), empresa: R.empresa.trim(), email: R.email.trim(),
      telefono: R.canal === 'correo' ? '' : tel(R.telefono.replace(/\D/g, '')), canal: R.canal,
      region: R.region === 'otra' ? R.otraRegion : de(DIAG.regiones, R.region).txt,
      respuestas: {
        mejorar: area().txt, servicio: area().servicio, freno: f.txt,
        personas: R.personas, rol: de(DIAG.roles, R.rol).txt, plazo: de(DIAG.plazos, R.plazo).txt,
        consentimientoMarketing: R.marketing
      },
      consentimiento: { datos: true, marketing: R.marketing, fecha: new Date().toISOString() },
      puntaje: puntaje(), nivel: nivel().nombre, utm,
      referrer: document.referrer, pagina: location.href.split('#')[0], enviadoEn: new Date().toISOString()
    };
    console.log('Lead', payload); window.__ultimoLead = payload;
    let ok = false;
    try { ok = (await enviarLead(payload)).ok; } catch { /* se informa abajo */ }
    ocupado = false;
    if (!ok) { $('#e-canal').textContent = 'No pudimos enviar tus datos. Intenta de nuevo o llámanos al (+56 2) 2334 58 89.'; return; }
    enviado = true; ir(FIN, centro(btn));
  });

  /* ── Abrir y cerrar ── */
  /* Las opciones del cierre son la pregunta 1: muestran siempre la respuesta vigente */
  const marcarInicio = id => $$('#elige button').forEach(b => { const s = b.dataset.area === id; b.classList.toggle('elegida', s); b.setAttribute('aria-pressed', s); });
  function abrir(desde, areaId) {
    if (abierto) return;
    if (enviado) { R = vacio(); enviado = false; i = 0; }
    abierto = true; origen = document.activeElement;
    let n = i;
    if (areaId) { if (R.area !== areaId) R.freno = ''; R.area = areaId; n = 1; }
    diag.hidden = false; pagina.inert = true; document.documentElement.classList.add('en-diag');
    window.lenis && lenis.stop();
    pasos.innerHTML = ''; L.p = 0;
    if (location.hash !== '#diagnostico') history.pushState({ diag: 1 }, '', '#diagnostico');
    ir(n);
    if (!RM) {
      const [x, y] = desde || [innerWidth / 2, innerHeight / 2], o = { r: 0 }, r = Math.hypot(innerWidth, innerHeight);
      gsap.to(o, { r, duration: .8, ease: 'power3.inOut', onUpdate: () => diag.style.clipPath = `circle(${o.r}px at ${x}px ${y}px)`, onComplete: () => diag.style.clipPath = '' });
      diag.style.clipPath = `circle(0px at ${x}px ${y}px)`;
    }
  }
  function cerrar() {
    if (!abierto) return;
    abierto = false; ocupado = false;
    marcarInicio(enviado ? '' : R.area);
    pagina.inert = false; document.documentElement.classList.remove('en-diag'); window.lenis && lenis.start();
    const fin = () => { if (!abierto) { diag.hidden = true; diag.style.opacity = ''; pasos.innerHTML = ''; } };
    RM ? fin() : gsap.to(diag, { opacity: 0, duration: .3, onComplete: fin });
    origen && origen.focus && origen.focus({ preventScroll: true });
  }
  const pedirCierre = () => { if (history.state && history.state.diag) history.back(); else { history.replaceState(null, '', location.pathname + location.search); cerrar(); } };
  addEventListener('popstate', () => { if (location.hash !== '#diagnostico') cerrar(); });

  document.addEventListener('click', e => {
    const t = e.target.closest('button, a'); if (!t) return;
    const pt = e.clientX ? [e.clientX, e.clientY] : centro(t);
    if (t.matches('[data-diagnostico]')) abrir(pt);
    else if (t.matches('[data-pliegue]')) {
      const p = t.closest('.pliegue'), grupo = t.closest('[data-grupo]');
      if (grupo) $$('.pliegue.abierto', grupo).forEach(o => { if (o !== p) { o.classList.remove('abierto'); $('[data-pliegue]', o).setAttribute('aria-expanded', false); } });   // uno a la vez
      t.setAttribute('aria-expanded', p.classList.toggle('abierto'));
    }
    else if (t.matches('[data-pendiente]')) { e.preventDefault(); e.stopPropagation(); }   // página del servicio por conectar
    else if (t.closest('#elige')) { marcarInicio(t.dataset.area); setTimeout(() => abrir(pt, t.dataset.area), RM ? 0 : 380); }   // se alcanza a ver la marca
    else if (t.dataset.area) abrir(pt, t.dataset.area);
    else if (t.matches('.op')) { e.preventDefault(); elegir(t, e); }
    else if (t.matches('[data-sigue]')) { if (!ocupado) ir(i + 1, pt); }
    else if (t.matches('[data-atras]')) atras();
    else if (t.matches('[data-cerrar]')) pedirCierre();
    else if (t.matches('[data-privacidad]')) { e.preventDefault(); e.stopPropagation(); }   // enlace por conectar
  });

  addEventListener('keydown', e => {
    if (!abierto || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Escape') return pedirCierre();
    if (e.target.matches('input, select')) return;
    const paso = pasos.lastElementChild, ops = $$('.op', paso);
    if (/^[1-4]$/.test(e.key) && ops[e.key - 1]) { e.preventDefault(); elegir(ops[e.key - 1]); }
    else if (e.key === 'Backspace' || e.key === 'ArrowLeft') { e.preventDefault(); atras(); }
    else if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && ops.length) {
      e.preventDefault(); const k = ops.indexOf(document.activeElement), d = e.key === 'ArrowDown' ? 1 : -1;
      ops[k < 0 ? (d > 0 ? 0 : ops.length - 1) : (k + d + ops.length) % ops.length].focus();
    }
    else if (e.key === 'Enter' && !e.target.closest('button, a') && !ocupado) {
      const el = $('.op.elegida', paso), sig = $('[data-sigue]', paso);
      if (sig) ir(i + 1, centro(sig)); else if (el && i < 5) elegir(el);
    }
  });
  addEventListener('resize', pintarLinea);

  if (location.hash === '#diagnostico') abrir();
})();
