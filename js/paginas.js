/* Comportamiento de las páginas interiores (el del inicio vive en portada.js). */
(() => {
  const html = document.documentElement, $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  if (!RM) html.classList.add('js');
  const nav = $('#nav');
  let lenis = null;
  if (!RM && window.Lenis) {
    lenis = window.lenis = new Lenis({ duration: 1.05, anchors: { offset: -96 } });
    const cuadro = t => { lenis.raf(t); requestAnimationFrame(cuadro); };
    requestAnimationFrame(cuadro);
  }
  const altoNav = () => nav.offsetHeight;
  const irA = (el, extra = 20, ya = false) => {
    if (lenis) lenis.resize();
    const y = el.getBoundingClientRect().top + scrollY - altoNav() - extra;
    if (lenis && !ya) lenis.scrollTo(y, { duration: 1.1 });
    else if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else scrollTo(0, y);
  };

  /* ---------- Artículo ---------- */
  const art = $('#articulo');
  if (art) {
    const slug = new URLSearchParams(location.search).get('slug');
    const todos = window.ARTICULOS || [], a = slug ? todos.find(x => x.slug === slug) : todos[0];
    const arco = '<svg class="arco" viewBox="0 0 100 100" aria-hidden="true"><path pathLength="1" d="M79.6 14.8A46 46 0 1 0 79.6 85.2"/></svg>';
    const tapa = x => x.tapa === 'ilu'
      ? `<span class="tapa ilu"><img src="${x.img}" width="1050" height="700" alt=""></span>`
      : `<span class="tapa ${x.tapa}">${arco}<img src="${x.img}" width="560" height="560" alt=""></span>`;
    const tarjeta = (x, k) => `<li data-entra style="--i:${k}"><a class="tarjeta" href="articulo.html?slug=${x.slug}">${tapa(x)}<span class="tema">${x.tema}</span><h3>${x.titulo}</h3><span class="firma">${x.autor}<time datetime="${x.iso}">${x.fecha}</time></span></a></li>`;
    let rel;
    if (!a) {
      document.title = 'Artículo no encontrado | Cintegrada';
      art.innerHTML = '<section class="cab"><div class="ancho"><h1 data-titular>No encontramos ese artículo</h1><p data-entra>Puede que la dirección haya cambiado.</p><a class="ir" href="blog.html">Todos los artículos</a></div></section>';
      rel = todos.slice(0, 3);
    } else {
      document.title = a.titulo + ' | Cintegrada';
      $('meta[name="description"]').content = a.extracto;
      const autor = a.ficha && !a.autor.includes(' y ') ? `<a href="equipo.html#${a.ficha}">${a.autor}</a>` : a.autor.replace('Fernando Pablos', '<a href="equipo.html#fernando-pablos">Fernando Pablos</a>');
      art.innerHTML = `<div class="avance" id="avance" aria-hidden="true"></div>
        <header class="art-cab"><div class="ancho"><div><a class="volver" href="blog.html">Blog</a><span class="tema">${a.tema}</span><h1 data-titular>${a.titulo}</h1><p class="firma">${autor}<time datetime="${a.iso}">${a.fecha}, ${a.min} minutos de lectura</time></p></div><div data-entra style="--i:3">${tapa(a)}</div></div></header>
        <div class="ancho"><div class="art-cuerpo"><nav class="indice" aria-label="En este artículo"><b>En este artículo</b></nav><div class="prosa">${a.html}</div></div></div>`;
      const hs = $$('.prosa h2', art), ind = $('.indice', art);
      if (hs.length < 3) { ind.remove(); $('.art-cuerpo', art).classList.add('sola'); }
      else hs.forEach((h, i) => { h.id = 'parte-' + (i + 1); ind.insertAdjacentHTML('beforeend', `<a href="#${h.id}">${h.textContent}</a>`); });
      rel = a.rel.map(s => todos.find(x => x.slug === s));
      const prosa = $('.prosa', art), barra = $('#avance'), en = $$('.indice a', art);
      addEventListener('scroll', () => {
        const r = prosa.getBoundingClientRect();
        barra.style.transform = `scaleX(${lim((innerHeight * .5 - r.top) / r.height)})`;
        barra.style.opacity = r.bottom < altoNav() ? 0 : 1;
        let k = -1; hs.forEach((h, i) => { if (h.getBoundingClientRect().top < innerHeight * .35) k = i; });
        en.forEach((x, i) => x.classList.toggle('aqui', i === k));
      }, { passive: true });
    }
    $('#relacionados ul').innerHTML = rel.map(tarjeta).join('');
    $('#relacionados').hidden = false;
  }

  /* ---------- Cierre: la primera pregunta del diagnóstico (mismo bloque que portada.js) ---------- */
  $('#primera').textContent = DIAG.primera;
  $('#elige').innerHTML = Object.entries(DIAG.areas).map(([id, a], i) =>
    `<li data-entra style="--i:${i + 1}"><button data-area="${id}" aria-pressed="false"><span>${a.txt}</span><i aria-hidden="true"></i></button></li>`).join('');

  /* ---------- Titulares por palabras ---------- */
  if (!RM) $$('[data-titular]').forEach(h => {
    const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodos = [];
    while (w.nextNode()) nodos.push(w.currentNode);
    let k = 0;
    nodos.forEach(t => {
      const f = document.createDocumentFragment();
      t.data.split(/(\s+)/).forEach(p => {
        if (!p) return;
        if (/^\s+$/.test(p)) return f.append(' ');
        const s = document.createElement('span'), d = document.createElement('span');
        s.className = 'pal'; d.style.setProperty('--k', k++); d.textContent = p; s.append(d); f.append(s);
      });
      t.replaceWith(f);
    });
  });

  /* ---------- Entradas ---------- */
  const vistos = $$('[data-titular],[data-entra],[data-ve],.filas,.faq,.gente-p');
  if (RM) vistos.forEach(e => e.classList.add('dentro'));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting || e.boundingClientRect.top < 0) { e.target.classList.add('dentro'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: .01 });
    vistos.forEach(e => io.observe(e));
  }

  /* ---------- Servicios ---------- */
  if ($('#srvCurva')) {
    /* Cabecera: la cinta se enrolla una vez alrededor de la foto; el punto rueda por el Horizonte */
    const cv = $('#srvCurva'), aro = $('#srvAro'), sec = cv.parentElement, tarjetas = $$('.srv-tar'), mira = matchMedia('(min-width: 700px)');
    const o = { u: RM ? 1 : 0, ang: RM ? 4.15 : 0, x: 0 }; let cerca = true, listo = RM, sobre = null;
    const reposo = () => { const a = aro.getBoundingClientRect(); return a.left + a.width / 2 - a.width * .72; };
    const lugar = () => { if (!sobre || !mira.matches) return reposo(); const r = sobre.getBoundingClientRect(); return r.left + r.width / 2; };
    const pinta = t => {
      const { ctx, w } = Curva.lienzo(cv), a = aro.getBoundingClientRect(), s = sec.getBoundingClientRect();
      const ext = a.width / 2, cx = a.left - s.left + ext, base = Math.round(a.bottom - s.top), g = ext * .13, R = ext - g / 2, br = g * .62;
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w * lim(o.u * 1.3), base + 4); ctx.clip();
      Curva.horizonte(ctx, w, base, 4); ctx.restore();
      if (o.ang > .01) Curva.cinta(ctx, { cx, base, R, g: mezcla(4, g, lim(o.ang)), ang: o.ang + (RM ? 0 : Math.sin(t / 1900) * .06 * lim(o.ang / 4)), fin: w + 4, llano: 0 });
      if (o.u) Curva.bola(ctx, o.x, base - 4 - br, br, o.x / br);
    };
    const gira = t => { if (!cerca) return; if (listo && !gsap.isTweening(o)) { const x = lugar(); if (Math.abs(x - o.x) > 1 && !sobre) o.x = x; } pinta(t); if (!RM) requestAnimationFrame(gira); };
    const rueda = () => { if (!listo) return; if (RM) { o.x = lugar(); pinta(0); } else gsap.to(o, { x: lugar(), duration: .9, ease: 'power2.out', overwrite: 'auto' }); };
    /* Las tarjetas: cada figura responde a su manera */
    tarjetas.forEach(t => {
      const via = $('.via', t), b = $('.bola', t), v = { p: 0 }, largo = via && via.getTotalLength();
      const va = p => via && gsap.to(v, { p, duration: RM ? 0 : 1.1, ease: 'power2.inOut', overwrite: true, onUpdate() { const q = via.getPointAtLength(v.p * largo); b.setAttribute('cx', q.x); b.setAttribute('cy', q.y); } });
      const entra = () => { sobre = t; rueda(); va(1); }, saleT = () => { if (sobre === t) sobre = null; rueda(); va(0); };
      t.addEventListener('pointerenter', e => e.pointerType !== 'touch' && entra()); t.addEventListener('pointerleave', saleT);
      t.addEventListener('focus', () => t.matches(':focus-visible') && entra()); t.addEventListener('blur', saleT);
    });
    if (RM) { o.x = reposo(); requestAnimationFrame(pinta); addEventListener('resize', () => { o.x = reposo(); pinta(0); }); addEventListener('load', () => { o.x = reposo(); pinta(0); }); }
    else {
      new IntersectionObserver(([e]) => { const antes = cerca; cerca = e.isIntersecting; if (cerca && !antes) requestAnimationFrame(gira); }).observe(sec);
      o.x = -20; requestAnimationFrame(gira);
      gsap.timeline({ delay: .35, onComplete: () => { listo = true; rueda(); } })
        .to(o, { u: 1, duration: 1.1, ease: 'power1.inOut' }).to(o, { x: () => reposo(), duration: 1.3, ease: 'power2.out' }, '<.1')
        .to(o, { ang: 4.15, duration: 1.5, ease: 'power2.inOut' }, '<.35');
    }

    /* 70:20:10: al apuntar, tocar o enfocar un tramo, el centro muestra qué es */
    const dona = $('#srvDona'), num = $('figcaption b', dona), txt = $('figcaption span', dona); dona.dataset.k = 1;
    const pone = b => {
      if (dona.dataset.k === b.dataset.k) return;
      dona.dataset.k = b.dataset.k; $$('button', dona).forEach(x => x.setAttribute('aria-pressed', x === b));
      const n = { v: +num.textContent }; txt.textContent = b.dataset.t;
      gsap.killTweensOf(num);
      if (RM) num.textContent = b.textContent; else gsap.to(num, { duration: .5, ease: 'power2.out', onUpdate() { num.textContent = Math.round(mezcla(n.v, +b.textContent, this.ratio)); } });
    };
    $$('button', dona).forEach(b => ['pointerenter', 'click', 'focus'].forEach(n => b.addEventListener(n, () => pone(b))));
    $$('circle', dona).forEach((c, i) => c.addEventListener('pointerenter', () => pone($$('button', dona)[i])));

    /* Arco de consultoría e hilo de coaching: el scroll lleva el trazo y el punto */
    const hilos = [$('#srvArco'), $('#srvHilo')].map((caja, k) => {
      const via = $('.va', caja), L = via.getTotalLength(), b = $('.bola', caja), h = { caja, v: 0, meta: -1 };
      if (k) {
        const ns = $$('.n', caja), ls = $$('li', caja);
        ls.forEach((l, i) => { const q = via.getPointAtLength(L * i / 3); ns[i].setAttribute('cx', q.x); ns[i].setAttribute('cy', q.y); l.style.left = q.x / 11.2 + '%'; l.style.top = q.y / 2.5 + '%'; });
      }
      h.pinta = () => { const q = via.getPointAtLength(L * h.v); via.style.strokeDashoffset = 1 - h.v; via.style.strokeDasharray = '1 1'; b.setAttribute('cx', q.x); b.setAttribute('cy', q.y); caja.style.setProperty('--p', h.v); };
      return h;
    });
    const avanza = () => hilos.forEach(h => {
      const r = h.caja.getBoundingClientRect(), p = RM ? 1 : lim((innerHeight * .82 - r.top) / (r.height * .55 + innerHeight * .22));
      if (p === h.meta) return; h.meta = p;
      if (RM) { h.v = 1; h.pinta(); } else gsap.to(h, { v: p, duration: .8, ease: 'power2.out', overwrite: true, onUpdate: h.pinta });
    });
    addEventListener('scroll', avanza, { passive: true }); addEventListener('resize', avanza); avanza();
  }

  /* ---------- Un solo llamado al diagnóstico a la vista ---------- */
  const aLaVista = new Set(); let visto = false;
  const ioD = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? aLaVista.add(e.target) : aLaVista.delete(e.target));
    visto = true; nav.classList.toggle('con-diag', visto && !aLaVista.size);
  }, { rootMargin: '140px 0px' });
  $$('[data-diagnostico]:not(.btn-nav), #elige').forEach(b => ioD.observe(b));

  /* ---------- Cierre: anillo, punto y resplandor (copia de portada.js; si cambia allá, cambiar acá) ---------- */
  {
  const ANG = 4.15, suave = t => t * t * (3 - 2 * t), sale = t => 1 - Math.pow(1 - t, 3);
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
  }

  /* ---------- Menú ---------- */
  const abre = $('#abreMenu');
  const menu = v => { nav.classList.toggle('menu', v); abre.setAttribute('aria-expanded', v); };
  abre.addEventListener('click', () => menu(!nav.classList.contains('menu')));
  $$('#menu a').forEach(x => x.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

  /* ---------- Método: hilo ---------- */
  const hilo = $('#hilo');
  let pintaHilo = () => {};
  if (hilo) {
    const base = $('.base', hilo), va = $('.va', hilo), bola = $('circle', hilo), tramos = $$('.tramo', hilo);
    let L = 0, tabla = [], alto = 0;
    const arma = () => {
      const W = hilo.clientWidth; alto = hilo.clientHeight;
      let d;
      if (innerWidth < 900) d = `M12 0V${alto}`;
      else {
        d = `M${W * .5} -10`; let y0 = -10;
        tramos.forEach((t, i) => {
          const y1 = t.offsetTop + t.offsetHeight, s = i % 2 ? -1 : 1, x = W * (.5 + s * .365), h = y1 - y0, u = i === tramos.length - 1;
          d += `C${W * (.5 + s * .2)} ${y0 + h * .1} ${x} ${y0 + h * .2} ${x} ${y0 + h * .5}S${W * (.5 + s * .2)} ${y1 - h * (u ? 0 : .1)} ${W * .5} ${y1}`; y0 = y1;
        });
      }
      base.setAttribute('d', d); va.setAttribute('d', d);
      L = va.getTotalLength(); va.style.strokeDasharray = L + ' ' + L;
      $('#gradH').setAttribute('y2', alto);
      tabla = Array.from({ length: 241 }, (_, i) => { const p = va.getPointAtLength(L * i / 240); return [p.x, p.y]; });
      pintaHilo();
    };
    let s = 0, meta = 0, corre = false;
    const dibuja = () => {
      va.style.strokeDashoffset = L * (1 - s);
      const p = va.getPointAtLength(L * s);
      bola.setAttribute('cx', p.x); bola.setAttribute('cy', p.y);
      tramos.forEach(t => t.classList.toggle('vivo', p.y > t.offsetTop + t.offsetHeight * (innerWidth < 900 ? .02 : .3)));
    };
    const sigue = () => {
      s += (meta - s) * .12;
      if (Math.abs(meta - s) < .0004) { s = meta; corre = false; }
      dibuja(); if (corre) requestAnimationFrame(sigue);
    };
    pintaHilo = () => {
      if (!tabla.length) return;
      const y = RM ? alto : innerHeight * .62 - hilo.getBoundingClientRect().top;
      let i = tabla.findIndex(p => p[1] >= y); if (i < 0) i = 240;
      if (i > 0 && y < alto) { const a = tabla[i - 1], b = tabla[i]; i = i - 1 + lim((y - a[1]) / ((b[1] - a[1]) || 1)); }
      meta = lim(i / 240);
      if (RM) { s = meta; dibuja(); } else if (!corre) { corre = true; requestAnimationFrame(sigue); }
    };
    new ResizeObserver(arma).observe(hilo);
  }

  /* ---------- Equipo: ficha ---------- */
  const gente = $('#gente');
  let abrirPersona = null;
  if (gente) {
    const personas = $$('.gente-p', gente);
    let ficha = null, actual = null;
    const finDeFila = li => { const y = li.offsetTop; let u = li; for (const p of personas) if (Math.abs(p.offsetTop - y) < 4) u = p; return u; };
    const coloca = () => { if (ficha && actual) { const u = finDeFila(actual); if (u.nextElementSibling !== ficha) u.after(ficha); } };
    const xDe = li => li.offsetLeft + $('.cara', li).offsetWidth / 2 - ficha.offsetLeft;
    const cierra = foco => {
      if (!ficha) return;
      const f = ficha, li = actual; ficha = actual = null;
      li.classList.remove('elegida'); $('button', li).setAttribute('aria-expanded', 'false'); gente.classList.remove('con-ficha');
      const fin = () => { f.remove(); if (lenis) lenis.resize(); };
      if (RM) fin(); else gsap.to(f, { height: 0, duration: .5, ease: 'power2.inOut', onComplete: fin });
      if (foco) $('button', li).focus({ preventScroll: true });
      history.replaceState(history.state, '', location.pathname);
    };
    abrirPersona = (li, { ya = false, foco = true } = {}) => {
      if (actual === li) return;
      const antes = li.getBoundingClientRect().top, xPrev = ficha && actual ? xDe(actual) : null;
      if (ficha) { gsap.killTweensOf(ficha); ficha.remove(); actual.classList.remove('elegida'); $('button', actual).setAttribute('aria-expanded', 'false'); }
      actual = li; ficha = document.createElement('li'); ficha.className = 'ficha osc';
      const ps = $$('.bio p', li), [p1, ...resto] = ps.map(p => p.innerHTML);
      ficha.innerHTML = `<i class="hz" aria-hidden="true" style="transform:none"></i><i class="bola" aria-hidden="true"></i>
        <div class="ficha-in"><div class="foto-g"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="47.6" pathLength="360"/></svg><img src="${$('img', li).getAttribute('src')}" width="560" height="560" alt="Retrato de ${$('strong', li).textContent}"></div>
        <div class="ficha-t"><h2 tabindex="-1">${$('strong', li).textContent}</h2><p class="rol">${$('.cargo', li).textContent}</p><p class="bio-a">${p1}</p><div class="bio-b">${resto.map(p => `<p>${p}</p>`).join('')}</div></div></div>
        <button class="cerrar" aria-label="Cerrar ficha"></button>`;
      finDeFila(li).after(ficha);
      li.classList.add('elegida', 'dentro'); gente.classList.add('con-ficha'); $('button', li).setAttribute('aria-expanded', 'true');
      $('.cerrar', ficha).addEventListener('click', () => cierra(true));
      const dif = li.getBoundingClientRect().top - antes;
      if (Math.abs(dif) > 1) lenis ? lenis.scrollTo(scrollY + dif, { immediate: true, force: true }) : scrollBy(0, dif);
      const x = xDe(li), bola = $('.bola', ficha), aro = $('circle', ficha);
      if (RM) { gsap.set(bola, { x }); aro.style.strokeDashoffset = 0; }
      else {
        const desde = xPrev === null ? 0 : xPrev;
        gsap.fromTo(bola, { x: desde, rotation: 0 }, { x, rotation: (x - desde) * 5.2, duration: 1.1, ease: 'power3.inOut' });
        gsap.fromTo(aro, { strokeDashoffset: 215 }, { strokeDashoffset: 0, duration: 1.3, delay: .25, ease: 'power2.inOut' });
        gsap.from([$('.foto-g img', ficha), ...$('.ficha-t', ficha).children], { autoAlpha: 0, duration: .7, stagger: .07, delay: .2, ease: 'none' });
        if (xPrev === null && !ya) gsap.from(ficha, { height: 0, duration: .7, ease: 'power3.inOut', clearProps: 'height', onComplete: () => lenis && lenis.resize() });
      }
      history.replaceState(history.state, '', '#' + li.id);
      irA(li, 24, ya);
      if (foco) $('h2', ficha).focus({ preventScroll: true });
    };
    personas.forEach(li => $('button', li).addEventListener('click', () => actual === li ? cierra(false) : abrirPersona(li)));
    addEventListener('keydown', e => { if (e.key === 'Escape' && $('#diag').hidden) cierra(true); });
    let an = innerWidth;
    addEventListener('resize', () => {
      if (innerWidth === an || !ficha) return; an = innerWidth;
      ficha.remove(); coloca(); gsap.set($('.bola', ficha), { x: xDe(actual) });
    });
  }

  /* ---------- Scroll: barra y Horizonte ---------- */
  const oscuras = $$('.osc'), hzs = $$('.osc > .hz');
  const alMover = () => {
    const H = innerHeight, m = altoNav() / 2;
    nav.classList.toggle('baja', scrollY > 12);
    nav.classList.toggle('noche', [...oscuras, ...$$('.ficha')].some(s => { const r = s.getBoundingClientRect(); return r.top <= m && r.bottom >= m; }));
    if (!RM) hzs.forEach(z => { z.style.transform = `scaleX(${lim((H * 1.02 - z.parentElement.getBoundingClientRect().bottom) / (H * .5))})`; });
    pintaHilo();
  };
  addEventListener('scroll', alMover, { passive: true });
  addEventListener('resize', alMover);

  /* ---------- Listo y destino del enlace ---------- */
  const alHash = ya => {
    const id = decodeURIComponent(location.hash.slice(1)); if (!id || id === 'diagnostico') return;
    const el = document.getElementById(id); if (!el) return;
    if (abrirPersona && el.classList.contains('gente-p')) abrirPersona(el, { ya, foco: false });
    else irA(el, el.matches('section') ? -2 : 20, ya);
  };
  if ('scrollRestoration' in history && location.hash) history.scrollRestoration = 'manual';
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]).then(() => {
    html.classList.add('listo'); alMover();
    requestAnimationFrame(() => { alHash(true); alMover(); });
  });
  addEventListener('hashchange', () => { if (abrirPersona) alHash(false); });
})();
