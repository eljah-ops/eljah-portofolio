/* Fond animé : des points reliés, comme un réseau qui respire. Un seul canvas fixe, derrière la page.
   Son opacité est plafonnée dans styles.css (.fond) pour que les textes posés dessus restent lisibles.
   En pause (classe « still »), il reste affiché, immobile. */
(() => {
  const canvas = document.querySelector('.fond');
  const pen = canvas.getContext('2d');
  const root = document.documentElement;
  const REACH = 135, POINTER_REACH = 170; // distances de liaison, en pixels
  let width, height, scale, tone, points = [], pointer = null, frame = 0, last = 0;

  const resize = () => {
    scale = Math.min(devicePixelRatio || 1, 2);
    width = innerWidth; height = innerHeight;
    canvas.width = width * scale; canvas.height = height * scale;
    const count = Math.round(Math.min(90, width * height / 17000));
    while (points.length < count) points.push({ x: Math.random() * width, y: Math.random() * height, angle: Math.random() * 6.3, speed: 5 + Math.random() * 9 });
    points.length = count;
    points.forEach(p => { p.x = Math.min(p.x, width); p.y = Math.min(p.y, height); });
  };
  // Un point sorti de l'écran revient par le bord opposé
  const wrap = (value, max) => value < -10 ? max + 10 : value > max + 10 ? -10 : value;
  const link = (a, b, reach, strength) => {
    const distance = Math.hypot(a.x - b.x, a.y - b.y);
    if (distance >= reach) return;
    pen.strokeStyle = `rgba(${tone},${(1 - distance / reach) * strength})`;
    pen.beginPath(); pen.moveTo(a.x, a.y); pen.lineTo(b.x, b.y); pen.stroke();
  };
  const paint = dt => {
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.clearRect(0, 0, width, height);
    points.forEach(p => {
      p.x = wrap(p.x + Math.cos(p.angle) * p.speed * dt, width);
      p.y = wrap(p.y + Math.sin(p.angle) * p.speed * dt, height);
    });
    points.forEach((a, i) => {
      for (let j = i + 1; j < points.length; j++) link(a, points[j], REACH, .8);
      if (pointer) link(a, pointer, POINTER_REACH, 1);
      pen.fillStyle = `rgb(${tone})`;
      pen.beginPath(); pen.arc(a.x, a.y, 1.8, 0, 7); pen.fill();
    });
  };

  const stopped = () => document.hidden || root.classList.contains('still') || document.body.classList.contains('dialog-open');
  const run = () => {
    if (frame || stopped()) return;
    frame = requestAnimationFrame(now => {
      frame = 0;
      if (now - last > 30) { paint(Math.min(.05, (now - last) / 1000)); last = now; }
      run();
    });
  };
  const refresh = () => { tone = getComputedStyle(root).getPropertyValue('--net').trim(); paint(0); run(); };

  addEventListener('resize', () => { resize(); paint(0); });
  addEventListener('pointermove', event => { if (event.pointerType === 'mouse') pointer = { x: event.clientX, y: event.clientY }; }, { passive: true });
  root.addEventListener('pointerleave', () => { pointer = null; });
  document.addEventListener('visibilitychange', run);
  const changes = new MutationObserver(refresh); // thème, pause, fenêtre ouverte
  changes.observe(root, { attributes: true, attributeFilter: ['class', 'data-theme'] });
  changes.observe(document.body, { attributes: true, attributeFilter: ['class'] });
  resize(); refresh();
})();
