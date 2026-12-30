/* La cinta de Cintegrada: una sola línea que es Horizonte cuando está estirada
   y arco de la «C» cuando se enrolla. Se usa en la portada y en el diagnóstico. */
gsap.config({ nullTargetWarn: false });
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mezcla = (a, b, t) => a + (b - a) * t;
const NOCHE = '#12003B';

const Curva = (() => {
  const STOPS = [[168, 15, 92], [224, 64, 90], [240, 138, 60], [249, 213, 43]];
  const color = t => {
    const x = lim(t) * 3, i = Math.min(2, Math.floor(x)), f = x - i;
    return `rgb(${STOPS[i].map((c, k) => Math.round(mezcla(c, STOPS[i + 1][k], f))).join()})`;
  };

  function lienzo(c) {
    const ctx = c.getContext('2d'), d = Math.min(2, devicePixelRatio || 1);
    const w = c.clientWidth, h = c.clientHeight;
    if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  // Punto de la cinta a distancia s del contacto con el suelo (s<0: tramo enrollado)
  const punto = (o, s) => {
    const y0 = o.base - o.g / 2;
    if (s >= 0) return [o.cx + s, y0];
    const a = -s / o.R;
    return [o.cx - Math.sin(a) * o.R, y0 - (1 - Math.cos(a)) * o.R];
  };

  /* o = {cx: contacto, base, R: radio medio, g: grosor, ang: radianes enrollados, fin: x final, plano?: color sólido,
     llano?: 0..1, cuánto calza su color con el del Horizonte que tiene debajo} */
  function cinta(ctx, o) {
    const s0 = -o.ang * o.R, s1 = o.fin - o.cx, L = s1 - s0;
    if (L <= 0) return;
    const n = Math.max(24, Math.ceil(L / 7));
    ctx.lineWidth = o.g; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    if (o.plano) {
      ctx.strokeStyle = o.plano; ctx.beginPath();
      for (let i = 0; i <= n; i++) ctx.lineTo(...punto(o, s0 + L * i / n));
      ctx.stroke(); return;
    }
    for (let i = 0; i < n; i++) {
      const a = s0 + L * i / n, b = s0 + L * Math.min(n, i + 1.35) / n;
      const p = (i + .5) / n, llano = o.llano || 0;
      ctx.strokeStyle = color(p + (Math.max(0, Math.min(1, punto(o, a)[0] / o.fin)) - p) * llano);
      ctx.beginPath(); ctx.moveTo(...punto(o, a)); ctx.lineTo(...punto(o, (a + b) / 2)); ctx.lineTo(...punto(o, b)); ctx.stroke();
    }
  }

  function horizonte(ctx, w, base, g) {
    const gr = ctx.createLinearGradient(0, 0, w, 0);
    [0, 1 / 3, 2 / 3, 1].forEach(t => gr.addColorStop(t, color(t)));
    ctx.fillStyle = gr; ctx.fillRect(0, base - g, w, g);
  }

  function bola(ctx, x, y, r, giro) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(giro);
    const gr = ctx.createLinearGradient(-r, -r, r, r);
    [['#F9D52B', 0], ['#F08A3C', .4], ['#E0405A', .72], ['#B0125F', 1]].forEach(([c, t]) => gr.addColorStop(t, c));
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore();
  }

  return { lienzo, cinta, horizonte, bola, punto, color };
})();
