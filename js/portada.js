(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const suave = t => t * t * (3 - 2 * t), sale = t => 1 - Math.pow(1 - t, 3);
  const fino = matchMedia('(pointer: fine)').matches;

  if (!RM) document.documentElement.classList.add('js');   // sin este archivo, todo el contenido queda visible

  /* Desplazamiento suave */
  if (!RM && window.Lenis) {
    window.lenis = new Lenis({ duration: 1.05, anchors: true });
    const f = t => { lenis.raf(t); requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }

  /* Temas: salen del mismo contenido que la primera pregunta del diagnóstico */
  $('#filas').innerHTML = Object.entries(DIAG.areas).map(([id, a], i) =>
    `<li class="pliegue" style="--i:${i}"><h3><button class="fila" data-pliegue aria-expanded="false" aria-controls="det-${id}"><span>${a.txt}</span><i aria-hidden="true"></i></button></h3>
      <div class="panel" id="det-${id}"><div><div class="det"><p><b>${a.servicio}</b>${a.desc}</p><button class="btn" data-area="${id}">Diagnosticar este tema</button></div></div></div></li>`).join('');

  /* Cierre: la primera pregunta, con las mismas opciones */
  $('#primera').textContent = DIAG.primera;
  $('#elige').innerHTML = Object.entries(DIAG.areas).map(([id, a], i) =>
    `<li data-entra style="--i:${i + 1}"><button data-area="${id}" aria-pressed="false"><span>${a.txt}</span><i aria-hidden="true"></i></button></li>`).join('');

  /* Blog: los tres artículos más recientes, desde la misma fuente que blog.html */
  const notas = [...(window.ARTICULOS || [])].sort((a, b) => b.iso.localeCompare(a.iso)).slice(0, 3);
  const nota = (a, i) => {
    const txt = `<div class="ini-txt"><p class="ini-dato"><b>${a.tema}</b><time datetime="${a.iso}">${a.fecha}</time></p><h3>${a.titulo}</h3><p class="ini-ext">${a.extracto}</p></div>`;
    const img = `<img src="${a.img}" alt="" loading="lazy">`;
    return `<a class="${i ? 'ini-fila' : 'ini-grande'}" href="articulo.html?slug=${a.slug}" data-entra style="--i:${i}">` + (i
      ? `<span class="ini-cara">${img}</span>${txt}</a>`
      : `<div class="ini-tapa">${img}<svg viewBox="0 0 480 270" aria-hidden="true"><path d="M314.2 217.7A111 111 0 1 1 314.2 52.3" pathLength="1"/></svg></div>${txt}</a>`);
  };
  if (notas.length) $('#iniNotas').innerHTML = nota(notas[0], 0) + `<div class="ini-lista">${notas.slice(1).map((a, i) => nota(a, i + 1)).join('')}</div>`;
  else $('#blog').hidden = true;

  /* ── Titulares por palabras, cada una con su máscara ── */
  if (!RM) $$('[data-titular]').forEach(t => {
    let k = 0;
    const textos = [], w = document.createTreeWalker(t, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) if (w.currentNode.data.trim()) textos.push(w.currentNode);
    textos.forEach(n => n.replaceWith(...n.data.split(/(\s+)/).filter(Boolean).map(p => {
      if (!p.trim()) return document.createTextNode(' ');
      const m = document.createElement('span'), s = document.createElement('span');
      m.className = 'pal'; s.textContent = p; s.style.setProperty('--k', k++); m.append(s); return m;
    })));
  });

  /* Lo que entra al llegar a la vista: se dispara una vez y siempre termina */
  const entra = $$('[data-titular], [data-entra], [data-ve]').filter(e => !e.closest('.escena'));
  if (RM) $$('[data-titular], [data-entra], [data-ve]').forEach(e => e.classList.add('dentro'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('dentro'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: .01 });
    entra.forEach(e => io.observe(e));
  }

  /* Testimonio: la foto se revela, la cinta la abraza y la cita entra línea por línea */
  const voz = $('#voz');
  if (!RM && window.gsap) {
    const q = voz.querySelector('blockquote'), texto = q.textContent;
    gsap.set('#voz .voz-img', { clipPath: 'inset(100% 0% 0% 0%)' });
    gsap.set('#voz .voz-arco path', { strokeDashoffset: 1 });
    gsap.set('#voz .voz-txt', { autoAlpha: 0 });
    const ve = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting || e.boundingClientRect.top < 0)) return;
      ve.disconnect();
      q.innerHTML = texto.split(' ').map(p => `<span>${p}</span>`).join(' ');
      const filas = {};
      [...q.children].forEach(s => (filas[s.offsetTop] ||= []).push(s));
      const t = gsap.timeline({ defaults: { ease: 'power3.out' } });
      t.to('#voz .voz-img', { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath' }, 0)
        .from('#voz .voz-img img', { scale: 1.14, duration: 1.7 }, 0)
        .to('#voz .voz-arco path', { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' }, .35)
        .set('#voz .voz-txt', { autoAlpha: 1 }, .5);
      Object.values(filas).forEach((f, i) => t.from(f, { y: 26, opacity: 0, duration: .9 }, .5 + i * .13));
      t.from('#voz figcaption, #voz .ver', { opacity: 0, y: 12, duration: .8, stagger: .12 }, '-=.45')
        .add(() => { q.textContent = texto; });   // al terminar vuelve a ser texto corrido: se reacomoda al cambiar el ancho
    }, { threshold: .2 });
    ve.observe(voz);
  }

  /* Cifras que cuentan al aparecer y marquesina de clientes */
  const contadores = () => $$('[data-cuenta]').forEach(e => {
      const n = +e.textContent, o = { v: 0 };
      e.style.cssText = `display:inline-block;min-width:${e.offsetWidth}px`;
      gsap.to(o, { v: n, duration: 1.8, delay: .9, ease: 'power2.out', onUpdate: () => e.textContent = Math.round(o.v), onComplete: () => e.textContent = n });
    });
  if (!RM) {
    const m = $('#marquesina');
    [...m.children].forEach(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.firstElementChild.alt = ''; m.append(c); });
  }

  /* ── Un solo diagnóstico por pantalla ──
     El de la barra se esconde mientras haya otro llamado visible (o a punto de asomar). */
  const nav = $('#nav'), llamados = $$('[data-diagnostico]:not(.btn-nav), #filas > li, #elige'), aLaVista = new Set();
  const revisar = () => nav.classList.toggle('con-diag', visto && ![...aLaVista].some(e => !e.matches('li') || e.classList.contains('abierto')));
  let visto = false;
  const ioDiag = new IntersectionObserver(es => {
    es.forEach(e => aLaVista[e.isIntersecting ? 'add' : 'delete'](e.target)); visto = true; revisar();
  }, { rootMargin: '140px 0px 140px 0px' });
  llamados.forEach(e => ioDiag.observe(e));
  new MutationObserver(revisar).observe($('#filas'), { subtree: true, attributes: true, attributeFilter: ['class'] });

  /* Menú en pantallas chicas */
  const abre = $('#abreMenu'), menu = v => { nav.classList.toggle('menu', v); abre.setAttribute('aria-expanded', v); };
  abre.addEventListener('click', () => menu(!nav.classList.contains('menu')));
  $('#menu').addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

  /* ── Portada ── */
  const sec = $('#inicio'), escena = $('#escena'), cv = $('#curva'), foto = $('#foto'), copy = $('#copy'), satA = $('#satA'), satB = $('#satB');
  const sat = { a: RM ? 1 : 0, b: RM ? 1 : 0 };
  const ANG = 4.15;                       // la «C» completa, en radianes
  let g = {}, plana = RM ? 0 : 1, estado = 0, mx = 0, my = 0, mxs = 0, mys = 0, bx = -40;

  function medir() {
    const w = escena.clientWidth, h = escena.clientHeight, movil = w < 900, apilado = movil && h > 500;
    const fino = movil ? 3 : 4, base = h, margen = Math.max(parseFloat(getComputedStyle(nav.firstElementChild).paddingLeft), (w - 1120) / 2);
    let ext;
    if (apilado) ext = lim((h - (copy.offsetTop + copy.offsetHeight) - 36) / 2, 56, Math.min(w * .32, 150));
    else ext = Math.min(h * .37, w * .175, 250);
    const cx = w - margen - ext * 1.36, grosor = ext * .1, R = ext - grosor / 2;
    g = { w, h, movil, fino, base, ext, cx, grosor, R };
    copy.style.maxWidth = apilado ? '' : Math.min(580, cx - ext - copy.offsetLeft - 48) + 'px';
    foto.style.width = foto.style.height = 2 * (R - grosor / 2) * .9 + 'px';
    satA.style.width = satA.style.height = Math.round(ext * (movil ? .66 : .74)) + 'px';
    satB.style.width = satB.style.height = Math.round(ext * .56) + 'px';
  }

  /* Dos composiciones terminadas: la «C» o, cuando la portada ya casi salió, el Horizonte
     estirado que da paso al equipo. El scroll solo elige; el cambio corre por tiempo. */
  const cinta = { v: plana };
  function alisar(v, d, delay = 0) {
    gsap.killTweensOf(cinta);
    gsap.to(cinta, { v, duration: d, delay, ease: 'power3.inOut', onUpdate: () => plana = cinta.v });
  }
  function decidir(r) {
    if (RM) return;
    const va = -r.top / g.h > (estado ? .58 : .68) ? 1 : 0;
    if (va === estado) return;
    estado = va; alisar(va, va ? .9 : 1.2);
  }

  let firma = '';
  function cuadro(t) {
    requestAnimationFrame(cuadro);
    const r = sec.getBoundingClientRect();
    decidir(r);
    if (r.bottom < -40 || document.documentElement.classList.contains('en-diag')) return;
    mxs += (mx - mxs) * .06; mys += (my - mys) * .06;
    const vivo = RM ? 0 : Math.sin(t / 1500), lento = RM ? 0 : Math.sin(t / 3400);
    const meta = g.movil ? g.w * .16 + lento * g.w * .1 : mezcla(g.w * .05, g.cx - g.ext * 1.15, mxs * .5 + .5) + lento * 40;
    bx += (meta - bx) * .05;
    const ahora = [plana, g.w, g.h, RM ? Math.round(bx) : t].join();
    if (ahora === firma) return; firma = ahora;

    const cx = g.cx, gr = mezcla(g.grosor, g.fino, sale(plana));
    const { ctx, w } = Curva.lienzo(cv);
    Curva.horizonte(ctx, w, g.base, g.fino);
    Curva.cinta(ctx, { cx, base: g.base, R: g.R, g: gr, ang: Math.max(0, (ANG + mxs * .2 + vivo * .07) * (1 - plana)), fin: w + 4, llano: plana });

    /* El punto de la «i» rueda sobre el Horizonte */
    const br = g.movil ? 6 : 8, x = Math.min(bx, cx - Math.sqrt(4 * (g.R + gr / 2) * br) - 2);
    if (x > -br) Curva.bola(ctx, x, g.base - g.fino - br, br, x / br);

    /* Foto dentro de la «C», con profundidad al mover el mouse */
    const fs = Math.max(0, 1 - plana * 2.2), lado = foto.offsetWidth;
    foto.style.transform = `translate(${cx - lado / 2}px,${g.base - gr / 2 - g.R - lado / 2}px) scale(${fs})`;
    foto.firstElementChild.style.transform = `scale(${1.05 + vivo * .006}) translate(${mxs * -1.6 - lento * .4}%,${mys * -1.4}%)`;

    /* Fotos chicas: cada una flota y se adelanta al scroll a su propio ritmo */
    const sube = RM ? 0 : -r.top, pon = (el, x, y, s) => el.style.transform = `translate(${x - el.offsetWidth / 2}px,${y - el.offsetWidth / 2}px) scale(${s * fs})`;
    pon(satA, cx + g.ext * (g.movil ? 1.14 : 1.2) + mxs * 9, g.base - g.ext * .62 + mys * 6 + vivo * 3 - sube * .1, sat.a);
    pon(satB, cx + g.ext * .98 + mxs * -7, g.base - g.ext * 2.02 + mys * -5 - vivo * 4 - sube * .2, sat.b);
  }

  if (!RM && fino) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  addEventListener('resize', medir);

  Promise.race([document.fonts ? document.fonts.ready : 0, new Promise(s => setTimeout(s, 1500))]).then(() => {
    medir(); requestAnimationFrame(cuadro);
    document.documentElement.classList.add('listo'); $('#copy h1').classList.add('dentro');
    if (RM) return;
    contadores(); if (!estado) alisar(0, 1.9, .15);
    document.fonts && document.fonts.ready.then(medir);
    gsap.to(sat, { a: 1, duration: .9, delay: 1.35, ease: 'back.out(1.5)' }); gsap.to(sat, { b: 1, duration: .9, delay: 1.6, ease: 'back.out(1.5)' });
    gsap.from('#copy p, #copy .acciones', { y: 16, opacity: 0, duration: .8, stagger: .12, delay: .6, ease: 'power3.out', clearProps: 'transform,opacity' });
  });

  /* ── Equipo: avanza solo, lento y en bucle. La barra de abajo acompaña y también lo mueve ── */
  const ruedo = $('#ruedo'), tira = ruedo.firstElementChild, riel = $('#riel'), tramos = [...riel.querySelectorAll('i')];
  const gente = [...tira.children], TRAMO = .2, VEL = innerWidth < 900 ? 20 : 26;   // px por segundo
  let largo = 1, unidad = 1, borde = 0, pos = 0, vel = 0, giro = 0, agarre = null, enBarra = false, encima = false, espera = 0, eqCerca = false, previo = 0, caras = [];
  const vuelta = (v, n) => ((v % n) + n) % n;
  function medirEquipo() {
    const p = largo > 1 ? pos / largo : 0;
    unidad = gente[1].offsetLeft - gente[0].offsetLeft; largo = unidad * gente.length;
    borde = riel.getBoundingClientRect().left;
    /* Copias suficientes para cubrir la pantalla; no se leen ni reciben foco */
    const faltan = gente.length * (1 + Math.ceil(ruedo.clientWidth / largo));
    while (tira.children.length < faltan) { const c = gente[tira.children.length % gente.length].cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.firstElementChild.tabIndex = -1; tira.append(c); }
    caras = [...tira.querySelectorAll('img')];
    pos = p * largo; pintarEquipo();
    if (!ruedo.classList.contains('dentro')) { const x0 = vuelta(-borde, largo); [...tira.children].forEach((li, k) => li.style.setProperty('--i', lim(Math.round((k * unidad - x0) / unidad), 0, 12))); }
  }
  function pintarEquipo() {
    /* pos = 0: la primera persona alineada con el margen */
    tira.style.transform = `translate3d(${-vuelta(pos - borde, largo)}px,0,0)`;
    const p = vuelta(pos, largo) / largo, k = Math.round(p * gente.length) % gente.length;
    tramos[0].style.transform = `translateX(${p / TRAMO * 100}%)`; tramos[1].style.transform = `translateX(${(p - 1) / TRAMO * 100}%)`;
    if (+riel.getAttribute('aria-valuenow') !== k + 1 || !riel.hasAttribute('aria-valuetext')) { riel.setAttribute('aria-valuenow', k + 1); riel.setAttribute('aria-valuetext', gente[k].querySelector('strong').textContent); }
  }
  const quieto = t => RM || encima || agarre || enBarra || t < espera || riel.matches(':focus-visible') || tira.querySelector('a:focus-visible') || !ruedo.classList.contains('dentro') || document.documentElement.classList.contains('en-diag');
  function derivar(t) {
    if (!eqCerca) return;
    requestAnimationFrame(derivar);
    const dt = Math.min(.05, (t - previo) / 1000); previo = t;
    if (!dt) return;
    if (!agarre && !enBarra && !gsap.isTweening(mueve)) {
      vel += ((quieto(t) ? 0 : VEL) - vel) * (1 - Math.exp(-dt * 3));
      if (Math.abs(vel) > .3) { pos += vel * dt; pintarEquipo(); }
    }
    /* Al arrastrar, las fotos ruedan un poco y se enderezan al soltar */
    const g = RM || Math.abs(vel) < VEL * 2 ? 0 : lim(vel * -.02, -16, 16);
    if (Math.abs(g - giro) > .02 || (giro && !g)) { giro = Math.abs(g - giro) < .05 ? g : giro + (g - giro) * .12; caras.forEach(c => c.style.transform = giro ? `rotate(${giro}deg)` : ''); }
  }
  new IntersectionObserver(([e]) => { const antes = eqCerca; eqCerca = e.isIntersecting; if (eqCerca && !antes) { previo = performance.now(); requestAnimationFrame(derivar); } }).observe(ruedo);
  const mueve = { v: 0 };
  function llevar(a, d = .6) {
    gsap.killTweensOf(mueve); vel = 0;
    if (RM) { pos = a; pintarEquipo(); return; }
    mueve.v = pos; gsap.to(mueve, { v: a, duration: d, ease: 'power3.out', onUpdate: () => { pos = mueve.v; pintarEquipo(); } });
  }
  [ruedo, riel].forEach(e => {
    e.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse') encima = true; });
    e.addEventListener('pointerleave', ev => { if (ev.pointerType === 'mouse') encima = false; });
  });
  /* Tocar a una persona abre su ficha; pasados 8 px (o si venía rodando) es un arrastre y no navega */
  let arrastro = false, x0 = 0;
  ruedo.addEventListener('pointerdown', e => {
    if (e.button) return;
    gsap.killTweensOf(mueve); arrastro = Math.abs(vel) > VEL * 3; x0 = e.clientX; vel = 0; agarre = { x: e.clientX, t: e.timeStamp };
  });
  ruedo.addEventListener('pointermove', e => {
    if (!agarre) return;
    if (Math.abs(e.clientX - x0) > 8 && !ruedo.classList.contains('lleva')) { arrastro = true; ruedo.setPointerCapture(e.pointerId); ruedo.classList.add('lleva'); }
    const dx = agarre.x - e.clientX, dt = Math.max(8, e.timeStamp - agarre.t) / 1000;
    pos += dx; vel = lim(vel * .6 + dx / dt * .4, -1400, 1400); agarre = { x: e.clientX, t: e.timeStamp }; pintarEquipo();
  });
  const soltar = e => {
    if (!agarre) return;
    if (RM || e.timeStamp - agarre.t > 90) vel = 0;
    agarre = null; ruedo.classList.remove('lleva'); espera = performance.now() + 2200;
  };
  addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
  ruedo.addEventListener('click', e => { if (arrastro && e.detail) e.preventDefault(); }, true);
  /* Con teclado, la persona enfocada se trae a la vista */
  tira.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible')) return;
    pos = borde + vuelta(pos - borde, largo); llevar(Math.max(borde, gente.indexOf(e.target.parentElement) * unidad));
  });
  ruedo.addEventListener('wheel', e => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    e.preventDefault(); gsap.killTweensOf(mueve); vel = 0; pos += e.deltaX; espera = performance.now() + 2200; pintarEquipo();
  }, { passive: false });
  /* La barra: tomar el tramo lo arrastra; tocar la línea lo lleva hasta ahí */
  let tomado = 0;
  const enRiel = e => { const r = riel.getBoundingClientRect(); return lim((e.clientX - r.left) / r.width); };
  riel.addEventListener('pointerdown', e => {
    if (e.button) return;
    enBarra = true; vel = 0; gsap.killTweensOf(mueve); riel.setPointerCapture(e.pointerId); riel.classList.add('lleva');
    const p = vuelta(pos, largo) / largo, q = enRiel(e), d = vuelta(q - p, 1);
    pos = p * largo;
    if (d <= TRAMO) tomado = q - p;
    else { tomado = TRAMO / 2; llevar((q - tomado) * largo, .5); }
  });
  riel.addEventListener('pointermove', e => { if (!enBarra) return; gsap.killTweensOf(mueve); pos = (enRiel(e) - tomado) * largo; pintarEquipo(); });
  const suelta = () => { if (enBarra) { enBarra = false; riel.classList.remove('lleva'); espera = performance.now() + 2200; } };
  riel.addEventListener('pointerup', suelta); riel.addEventListener('pointercancel', suelta);
  riel.addEventListener('keydown', e => {
    const n = Math.round(pos / unidad), a = { ArrowRight: n + 1, ArrowUp: n + 1, ArrowLeft: n - 1, ArrowDown: n - 1, Home: 0, End: gente.length - 1 }[e.key];
    if (a === undefined) return;
    e.preventDefault(); llevar(a * unidad);
  });
  addEventListener('resize', medirEquipo); medirEquipo();

  /* ── Cierre: el punto llega rodando, sube por la «C» mostrando los 5 pasos y se queda en el primero.
     Al apuntar, enfocar o elegir una respuesta, se desliza al lugar de esa respuesta. ── */
  const rem = $('#remate'), cvF = $('#curvaFin'), anillo = $('#anillo'), luz = $('#luz'), elige = $('#elige');
  const fin = { u: RM ? 1 : 0, f: RM ? 1 : 0 }, foco = { x: null, y: 0, lx: null, ly: 0 };
  let remVisto = false, llego = RM, remCerca = false;
  function dibujarFin(t) {
    const { ctx, w, h } = Curva.lienzo(cvF), movil = w < 900, fino = movil ? 3 : 4;
    const a = anillo.getBoundingClientRect(), s = rem.getBoundingClientRect(), ext = a.width / 2, cx = a.left - s.left + ext, base = Math.round(a.bottom - s.top);
    const g = ext * .1, R = ext - g / 2, u = suave(fin.u), uno = ANG / 5, vida = RM ? 0 : Math.sin(t / 1500) * .035;
    /* Los cinco tramos por recorrer */
    ctx.lineWidth = g; ctx.lineCap = 'butt'; ctx.strokeStyle = `rgba(255,255,255,${.13 * u})`;
    for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(cx, base - g / 2 - R, R, Math.PI / 2 + k * uno + (k ? .025 : 0), Math.PI / 2 + (k + 1) * uno - .025); ctx.stroke(); }
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w * lim(fin.u * 1.6), h); ctx.clip();
    Curva.horizonte(ctx, w, base, fino); ctx.restore();
    const f = Math.max(0, fin.f + vida * lim(fin.f)), ang = f * uno;
    if (fin.u > .5) Curva.cinta(ctx, { cx, base, R, g: mezcla(fino, g, suave(lim(fin.u * 2 - 1))), ang, fin: w + 4 });
    /* El punto: rueda por el suelo y luego va en la punta de la cinta */
    const br = g * .8, sube = suave(lim(fin.f * 2.5)), [px, py] = Curva.punto({ cx, base, R, g }, -ang * R);
    const x = mezcla(-br * 2, cx, sale(fin.u)), by = mezcla(base - fino - br, py, sube), bx2 = fin.f ? px : x;
    if (sube) { ctx.fillStyle = NOCHE; ctx.beginPath(); ctx.arc(bx2, by, br + 4 * sube, 0, 7); ctx.fill(); }
    Curva.bola(ctx, bx2, by, br, x / br - ang);
    /* Resplandor: sigue al cursor o al dedo; si no hay, deriva alrededor de la «C» */
    const mxL = foco.x === null ? cx + (RM ? 0 : Math.sin(t / 4200) * w * .16) : foco.x, myL = foco.x === null ? base - ext + (RM ? 0 : Math.cos(t / 5300) * h * .12) : foco.y;
    if (foco.lx === null || RM) { foco.lx = mxL; foco.ly = myL; }
    foco.lx += (mxL - foco.lx) * .035; foco.ly += (myL - foco.ly) * .035;
    luz.style.transform = `translate(${foco.lx}px,${foco.ly}px)`; luz.style.opacity = u;
  }
  const girar = t => {
    if (!remCerca) return;
    if (!document.documentElement.classList.contains('en-diag')) dibujarFin(t);
    if (!RM) requestAnimationFrame(girar);
  };
  new IntersectionObserver(([e]) => { const antes = remCerca; remCerca = e.isIntersecting; if (remCerca && !antes) requestAnimationFrame(girar); }).observe(rem);
  /* Cada respuesta tiene su lugar: la opción i de n lleva el punto a i/n del arco. Sin apuntar, reposa en el primer tramo.
     Entre una y otra (el espacio que las separa) se conserva la última, así el punto nunca vuelve atrás de paso. */
  const REPOSO = 1;
  let apuntada = null, destino = REPOSO;
  function avance() {
    if (!llego) return;
    const ops = [...elige.querySelectorAll('button')], b = apuntada || elige.querySelector(':focus-visible') || elige.querySelector('.elegida');
    const f = b ? 5 * (ops.indexOf(b) + 1) / ops.length : REPOSO;
    if (f === destino) return;
    destino = f;
    if (RM) { fin.f = f; dibujarFin(0); } else gsap.to(fin, { f, duration: .5, ease: 'power2.out', overwrite: 'auto' });
  }
  elige.addEventListener('pointerover', e => { const b = e.pointerType !== 'touch' && e.target.closest('button'); if (b && b !== apuntada) { apuntada = b; avance(); } });
  elige.addEventListener('pointerleave', () => { apuntada = null; avance(); });
  elige.addEventListener('focusin', avance); elige.addEventListener('focusout', () => setTimeout(avance));
  new MutationObserver(avance).observe(elige, { subtree: true, attributes: true, attributeFilter: ['class'] });
  if (RM) addEventListener('resize', () => dibujarFin(0));
  else {
    const sigue = e => { const r = rem.getBoundingClientRect(); foco.x = e.clientX - r.left; foco.y = e.clientY - r.top; };
    rem.addEventListener('pointermove', sigue, { passive: true }); rem.addEventListener('pointerdown', sigue, { passive: true });
    rem.addEventListener('pointerleave', () => foco.x = null);
  }
  new IntersectionObserver(([e], ob) => {
    if (!e.isIntersecting || remVisto) return;
    remVisto = true; ob.disconnect();
    if (!RM) gsap.timeline({ onComplete: () => { llego = true; avance(); } })
      .to(fin, { u: 1, duration: 1.1, ease: 'power1.inOut' })
      .to(fin, { f: 5, duration: 1.15, ease: 'power2.out' }, '-=.05')
      .to(fin, { f: 1, duration: 1, ease: 'power3.inOut' }, '+=.1');
  }, { threshold: .45 }).observe(anillo);

  /* ── Método: el scroll elige el paso; el cambio corre por tiempo y siempre termina.
     El punto, el anillo y el número descansan en un paso entero, nunca entre dos. ── */
  if (!RM) {
    const met = $('#metodo'), caja = met.firstElementChild, lista = $('#pasosMetodo'), via = $('#via'), [hiloV, bolaV] = via.children;
    const pasosM = [...lista.querySelectorAll('li:not(.via)')], sello = $('#sello'), cvS = sello.firstElementChild, num = sello.lastElementChild, N = pasosM.length;
    const est = { q: 0, a: 0 }, HOLGURA = .1;      // q: fila del punto; a: tramos llenos del anillo
    let activoM = -1, elegido = 0, fila = 1, metCerca = false, cambia = false, fija = false;
    sello.hidden = false;
    pasosM.forEach((li, k) => {
      const h = li.querySelector('h3'), b = document.createElement('button');
      b.textContent = h.textContent; b.setAttribute('aria-controls', `paso-${k + 1}`); h.replaceChildren(b);
      b.addEventListener('click', () => {
        const y = scrollY + (fija ? met.getBoundingClientRect().top + (k + .5) / N * recorrido() : (lista.getBoundingClientRect().top - innerHeight * .72) + (k + .5) / N * innerHeight * .5);
        window.lenis ? lenis.scrollTo(y, { duration: 1.1 }) : scrollTo({ top: y, behavior: 'smooth' });
      });
    });
    /* Al final del recorrido queda una pausa corta con el último paso completo */
    const recorrido = () => (met.offsetHeight - caja.offsetHeight) * .94;
    const meta = () => N * lim(fija ? -met.getBoundingClientRect().top / recorrido() : (innerHeight * .72 - lista.getBoundingClientRect().top) / (innerHeight * .5));
    function abrirPaso(k) {
      if (k === activoM) return;
      const sube = k > activoM; activoM = k;
      pasosM.forEach((li, j) => { li.classList.toggle('abierto', j === k); li.querySelector('button').setAttribute('aria-expanded', j === k); });
      gsap.killTweensOf(num);
      gsap.timeline().to(num, { yPercent: sube ? -22 : 22, opacity: 0, duration: .16, ease: 'power1.in' })
        .call(() => num.textContent = k + 1).fromTo(num, { yPercent: sube ? 22 : -22, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .4, ease: 'power3.out' });
    }
    function medirMetodo() {
      /* El alto de la lista es siempre el mismo: lo que se pliega arriba se abre abajo */
      fila = parseFloat(getComputedStyle(lista).getPropertyValue('--fila'));
      lista.style.height = fila * N + Math.max(...pasosM.map(li => li.querySelector('.panel > div').scrollHeight)) + 'px';
      met.classList.add('fija');
      const cs = getComputedStyle(caja), izq = caja.firstElementChild.offsetHeight, una = !cs.gridTemplateColumns.includes(' ');
      const pide = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + (una ? izq + parseFloat(cs.rowGap) + lista.offsetHeight : Math.max(izq, lista.offsetHeight));
      fija = pide <= innerHeight && innerHeight > 480;
      met.classList.toggle('fija', fija);
      pintarMetodo();
    }
    function pintarMetodo() {
      const alto = via.offsetHeight, y = est.q * fila;
      hiloV.style.transform = `scaleY(${y / alto})`; bolaV.style.transform = `translateY(${y}px)`;
      const { ctx, w, h } = Curva.lienzo(cvS), D = Math.min(h, w) - 12, g = D * .085, R = (D - g) / 2, cx = 12 + D / 2, ang = 4.15, uno = ang / N;
      ctx.lineWidth = g; ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(18,0,59,.1)';
      for (let k = 0; k < N; k++) { ctx.beginPath(); ctx.arc(cx, h - g / 2 - R, R, Math.PI / 2 + k * uno + (k ? .025 : 0), Math.PI / 2 + (k + 1) * uno - .025); ctx.stroke(); }
      const o = { cx, base: h, R, g, ang: est.a * uno, fin: w };
      Curva.cinta(ctx, o);
      const [px, py] = Curva.punto(o, -o.ang * R);
      ctx.fillStyle = '#F5F2EC'; ctx.beginPath(); ctx.arc(px, py, g * .8 + 3, 0, 7); ctx.fill();
      Curva.bola(ctx, px, py, g * .8, -o.ang);
    }
    /* Umbral con holgura: en el borde entre dos pasos no parpadea */
    function elegirPaso() {
      const m = meta();
      if (m > elegido + 1 + HOLGURA) elegido = Math.min(N - 1, Math.floor(m - HOLGURA));
      else if (m < elegido - HOLGURA) elegido = Math.max(0, Math.floor(m + HOLGURA));
    }
    /* Un paso a la vez y en orden; si el scroll ya va lejos, cada cambio es más breve */
    function avanzar() {
      if (cambia || !metCerca) return;
      elegirPaso();
      const k = activoM + Math.sign(elegido - activoM);
      if (k === activoM && est.a === k + 1) return;
      cambia = true; abrirPaso(k);
      gsap.to(est, { q: k, a: k + 1, duration: Math.abs(elegido - k) ? .4 : .75, ease: 'power2.inOut', onUpdate: pintarMetodo, onComplete: () => { cambia = false; avanzar(); } });
    }
    abrirPaso(0); medirMetodo(); addEventListener('resize', medirMetodo); document.fonts.ready.then(medirMetodo);
    new IntersectionObserver(([e]) => {
      const antes = metCerca; metCerca = e.isIntersecting;
      if (!metCerca || antes) return;
      /* Al llegar desde abajo ya está en el paso que corresponde */
      elegirPaso();
      if (elegido !== activoM) { gsap.killTweensOf(est); cambia = false; abrirPaso(elegido); est.q = elegido; est.a = elegido + 1; pintarMetodo(); }
      avanzar();
    }).observe(met);
    addEventListener('scroll', avanzar, { passive: true }); addEventListener('resize', avanzar);
  }

  /* ── Con el avance de la página: raya de la barra y Horizontes ── */
  const oscuras = $$('.osc'), rayas = $$('.hz'), arco = $('#arcoTemas'), arcoP = arco.firstElementChild;
  const alBajar = () => {
    const H = innerHeight, m = nav.offsetHeight / 2;
    nav.classList.toggle('baja', scrollY > 12);
    nav.classList.toggle('noche', oscuras.some(s => { const q = s.getBoundingClientRect(); return q.top <= m && q.bottom > m; }));
    if (!RM) {
      /* El Horizonte de cada sección noche se estira a medida que llega al centro */
      rayas.forEach(e => { const y = e.parentElement.getBoundingClientRect().bottom; e.style.transform = `scaleX(${lim((H * 1.02 - y) / (H * .5))})`; });
      const a = arco.getBoundingClientRect(); arcoP.style.strokeDashoffset = 1 - lim((H * 1.05 - a.top) / (a.height + H * .3));
    }
  };
  addEventListener('scroll', alBajar, { passive: true }); addEventListener('resize', alBajar); alBajar();

  /* ── Botones con imán leve ── */
  if (!RM && fino) {
    let activo = null;
    addEventListener('pointermove', e => {
      const b = e.target.closest && e.target.closest('.btn');
      if (activo && activo !== b) { gsap.to(activo, { x: 0, y: 0, duration: .7, ease: 'elastic.out(1, .5)', overwrite: 'auto', clearProps: 'transform' }); activo = null; }
      if (!b) return;
      activo = b; const r = b.getBoundingClientRect();
      gsap.to(b, { x: lim((e.clientX - r.left - r.width / 2) * .04, -4, 4), y: lim((e.clientY - r.top - r.height / 2) * .1, -3, 3), duration: .4, ease: 'power3.out', overwrite: 'auto' });
    }, { passive: true });
  }
})();
