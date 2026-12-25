/* Le vivant : fond et câble animés, démonstration des agents, Jack le compagnon.
   Rien ici n'est indispensable : sans script ou en mouvement réduit, la page reste complète. */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tr = (fr, en) => root.lang === 'en' ? en : fr;
  const stored = key => { try { return sessionStorage.getItem(key); } catch { return null; } };
  const store = (key, value) => { try { sessionStorage.setItem(key, value); } catch { /* stockage bloqué */ } };
  let paused = reduced.matches || stored('motion') === 'off';

  /* ---------- Fond et câble de l'accueil ---------- */
  const hero = $('.hero');
  const field = $('.field-canvas');
  const box = $('.cable');
  const cable = $('canvas', box);
  const COLORS = { orange: '#f26a1b', green: '#12925a', blue: '#2f6df6', brown: '#8a4b2a' };
  // Brochage T568B : [paire, rayé]
  const PINS = [['orange', 1], ['orange', 0], ['green', 1], ['blue', 0], ['blue', 1], ['green', 0], ['brown', 1], ['brown', 0]];
  const PAIR_Y = { orange: 62, green: 122, blue: 182, brown: 242 };
  const JACKET_Y = { orange: 136, green: 146, blue: 156, brown: 166 };
  const pointer = { x: -9999, y: -9999 };
  const plucks = [];
  let packets = [], size = {}, visible = true, frame = 0, tint = '', jacketColor = '', last = 0, clock = 0;

  const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const measure = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const h = hero.getBoundingClientRect(), c = box.getBoundingClientRect();
    [[field, h], [cable, c]].forEach(([canvas, rect]) => {
      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
    });
    const scale = c.height / 300;
    const width = c.width / scale;
    size = { ratio, w: h.width, h: h.height, scale, width, jacket: Math.min(1086, width * .8), top: c.top - h.top };
    const styles = getComputedStyle(root);
    tint = styles.getPropertyValue('--on-hero').trim();
    jacketColor = styles.getPropertyValue('--jacket').trim();
  };
  // Hauteur d'un brin à l'abscisse x, en unités du dessin (300 de haut)
  const wireY = (i, x, t) => {
    const [pair, striped] = PINS[i];
    const u = x * 1086 / size.jacket;
    const pin = 87 + i * 18;
    const free = ease((u - 280) / 260) * (1 - ease((u - 860) / 230));
    let y = pin + (PAIR_Y[pair] - pin) * ease((u - 330) / 230) + (JACKET_Y[pair] - PAIR_Y[pair]) * ease((u - 760) / 330);
    y += 9 * ease((u - 440) / 130) * Math.sin(2 * Math.PI * u / 92 + (striped ? Math.PI : 0));
    y += free * 5 * Math.sin(t * 1.1 + u * .008 + PAIR_Y[pair]);
    for (const p of plucks) {
      const age = t - p.t;
      if (p.pair === pair) y += free * p.power * Math.exp(-age * 2.2 - ((x - p.x) / 130) ** 2) * Math.cos(age * 19);
    }
    return y;
  };
  const drawWire = (g, i, from, to, t) => {
    const [pair, striped] = PINS[i];
    const line = new Path2D();
    for (let x = from; x < to; x += 7) line.lineTo(x, wireY(i, x, t));
    line.lineTo(to, wireY(i, to, t));
    g.strokeStyle = '#101a3c'; g.lineWidth = 11; g.stroke(line);
    g.strokeStyle = striped ? '#fff' : COLORS[pair]; g.lineWidth = 8; g.stroke(line);
    if (striped) { g.lineCap = 'butt'; g.setLineDash([9, 15]); g.strokeStyle = COLORS[pair]; g.stroke(line); g.setLineDash([]); g.lineCap = 'round'; }
  };
  const drawCable = t => {
    const g = cable.getContext('2d');
    const k = size.ratio * size.scale, J = size.jacket;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, size.width, 300);
    g.lineCap = g.lineJoin = 'round';
    PINS.forEach((_, i) => drawWire(g, i, 210, J + 14, t));
    const turn = J / 1086;
    PINS.forEach(([, striped], i) => { if (!striped) for (let u = 506; u + 46 < 1086; u += 92) drawWire(g, i, (u + 5) * turn, (u + 41) * turn, t); });
    // Les paquets de données remontent les brins vers la fiche
    packets.forEach(p => {
      const y = wireY(p.wire, p.x, t);
      g.beginPath(); g.arc(p.x, y, 8, 0, 7); g.fillStyle = '#fff'; g.fill(); g.strokeStyle = '#101a3c'; g.lineWidth = 3; g.stroke();
    });
    const sway = 5 * Math.sin(t * .9), end = size.width + 60;
    const jacket = dy => { g.beginPath(); g.moveTo(J, 151 + dy); g.bezierCurveTo(J + (end - J) * .35, 151 + dy, J + (end - J) * .5, 200 + sway + dy, end, 128 + dy); };
    jacket(0); g.strokeStyle = jacketColor; g.lineWidth = 66; g.stroke();
    jacket(-17); g.strokeStyle = '#ffffff59'; g.lineWidth = 7; g.stroke();
    // Fiche RJ45
    g.strokeStyle = '#101a3c'; g.lineWidth = 4; g.fillStyle = '#e9f1ffcc';
    g.beginPath(); g.moveTo(120, 62); g.lineTo(270, 40); g.lineTo(270, 62); g.fill(); g.stroke();
    g.beginPath(); g.roundRect(50, 62, 230, 176, 9); g.fill(); g.stroke();
    for (let i = 0; i < 8; i++) {
      const lit = packets.some(p => p.wire === i && p.x < 235);
      g.fillStyle = lit ? '#fff' : '#e2a100'; g.fillRect(62, 83 + i * 18, 58, 8);
    }
    g.globalAlpha = .45; g.lineWidth = 3; g.beginPath(); g.moveTo(210, 64); g.lineTo(210, 236); g.moveTo(138, 64); g.lineTo(138, 236); g.stroke(); g.globalAlpha = 1;
  };
  const drawField = t => {
    const g = field.getContext('2d');
    g.setTransform(size.ratio, 0, 0, size.ratio, 0, 0);
    g.clearRect(0, 0, size.w, size.h);
    g.strokeStyle = tint; g.lineCap = 'round'; g.lineWidth = 2;
    const step = size.w < 700 ? 30 : 38;
    // Trois groupes d'opacité : un seul tracé chacun, donc très léger
    const groups = [[.1, new Path2D()], [.2, new Path2D()], [.45, new Path2D()]];
    for (let y = step / 2; y < size.h; y += step) for (let x = step / 2; x < size.w; x += step) {
      const wave = Math.sin(x * .006 + y * .009 - t * 1.1) * .5 + .5;
      const near = Math.max(0, 1 - Math.hypot(x - pointer.x, y - pointer.y) / 170);
      const angle = wave * 1.6 + near * 2.4, r = 1.5 + wave * 3 + near * 8;
      const path = groups[near > .25 ? 2 : wave > .72 ? 1 : 0][1];
      path.moveTo(x - Math.cos(angle) * r, y - Math.sin(angle) * r);
      path.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
    }
    groups.forEach(([alpha, path]) => { g.globalAlpha = alpha; g.stroke(path); });
    g.globalAlpha = 1;
  };
  const tick = now => {
    frame = 0;
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now; clock += dt;
    packets.forEach(p => { p.x -= p.speed * dt; });
    packets = packets.filter(p => p.x > 125);
    if (packets.length < 6 && Math.random() < dt * 1.6) packets.push({ wire: Math.floor(Math.random() * 8), x: size.jacket, speed: 190 + Math.random() * 170 });
    while (plucks.length && clock - plucks[0].t > 2.5) plucks.shift();
    drawField(clock); drawCable(clock);
    schedule();
  };
  const schedule = () => { if (!frame && visible && !paused) frame = requestAnimationFrame(tick); };
  const paint = () => { measure(); drawField(clock); drawCable(clock); schedule(); };

  hero.addEventListener('pointermove', event => {
    const rect = hero.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    const cx = x / size.scale, cy = (y - size.top) / size.scale, before = (pointer.y - size.top) / size.scale;
    // Traverser une paire la fait vibrer comme une corde
    if (pointer.x > -999 && cx > 250 && cx < size.jacket) Object.entries(PAIR_Y).forEach(([pair, py]) => {
      if ((before - py) * (cy - py) < 0) plucks.push({ pair, x: cx, t: clock, power: Math.max(-46, Math.min(46, (cy - before) * 2.4)) });
    });
    if (plucks.length > 8) plucks.splice(0, plucks.length - 8);
    pointer.x = x; pointer.y = y;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; schedule(); }).observe(hero);
  new ResizeObserver(paint).observe(hero);
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  box.classList.add('live');

  /* ---------- Pause des animations ---------- */
  const toggle = $('[data-motion-toggle]');
  const syncMotion = () => {
    root.classList.toggle('still', paused);
    toggle.hidden = false;
    toggle.textContent = paused ? tr('Animer le fond', 'Play motion') : tr('Mettre en pause', 'Pause motion');
    last = 0; schedule();
  };
  toggle.addEventListener('click', () => { paused = !paused; store('motion', paused ? 'off' : 'on'); syncMotion(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; syncMotion(); });

  /* ---------- Démonstration des agents ---------- */
  const stage = $('.orchestra-stage');
  const log = $('.orchestra-log');
  const svg = $('svg', stage);
  const AT = { moi: [300, 60], cherif: [300, 236], sofia: [96, 424], ibrahima: [300, 424], qa: [504, 424] };
  const EDGES = [['moi', 'cherif', 'orange'], ['cherif', 'sofia', 'green'], ['cherif', 'ibrahima', 'blue'], ['cherif', 'qa', 'brown'], ['ibrahima', 'qa', 'blue']];
  const route = (a, b) => { const [ax, ay] = AT[a], [bx, by] = AT[b]; return ay === by ? `M${ax} ${ay}C${ax + 60} ${ay + 86} ${bx - 60} ${by + 86} ${bx} ${by}` : `M${ax} ${ay}C${ax} ${(ay + by) / 2} ${bx} ${(ay + by) / 2} ${bx} ${by}`; };
  svg.innerHTML = EDGES.map(([a, b]) => `<path data-edge="${a}-${b}" d="${route(a, b)}"/>`).join('') + '<g></g>';
  const S = (from, to, fr, en) => ({ from, to, fr, en });
  const start = S('moi', ['cherif'], 'Elijah confie la mission à Cherif', 'Elijah gives Cherif the mission');
  const close = [S('qa', ['cherif'], 'Cherif QA : validé', 'Cherif QA: approved'), S('cherif', ['moi'], 'Cherif fait la synthèse, Elijah décide de la suite', 'Cherif sums up, Elijah decides what comes next')];
  const MISSIONS = {
    site: [start, S('cherif', ['sofia', 'ibrahima'], 'Cherif découpe : maquette pour Sofia, code pour Ibrahima', 'Cherif splits it: mockup for Sofia, code for Ibrahima'), S('ibrahima', ['qa'], 'Ibrahima livre sur une branche isolée', 'Ibrahima delivers on an isolated branch'), S('qa', ['ibrahima'], 'Cherif QA : à corriger, le menu déborde sur mobile', 'Cherif QA: needs fixing, the menu overflows on mobile'), S('ibrahima', ['qa'], 'Ibrahima corrige, nouveau test', 'Ibrahima fixes it, new test'), ...close],
    bug: [start, S('cherif', ['ibrahima'], 'Cherif confie le bug à Ibrahima', 'Cherif hands the bug to Ibrahima'), S('ibrahima', ['qa'], 'Ibrahima écrit un test, corrige et livre', 'Ibrahima writes a test, fixes and delivers'), ...close],
    doc: [start, S('cherif', ['sofia', 'ibrahima'], 'Cherif répartit : mise en page et recherche', 'Cherif shares it out: layout and research'), S('sofia', ['cherif'], 'Sofia rend la mise en page', 'Sofia returns the layout'), S('cherif', ['qa'], 'Le document part en relecture', 'The document goes to review'), ...close]
  };
  let run = 0;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const light = names => $$('.agent', stage).forEach(el => el.classList.toggle('active', names.includes(el.dataset.agent)));
  const send = (from, to, duration) => {
    const edge = $(`[data-edge="${from}-${to}"]`, svg) || $(`[data-edge="${to}-${from}"]`, svg);
    const back = !edge.dataset.edge.startsWith(from + '-');
    edge.classList.add('on');
    const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    dot.setAttribute('r', 11);
    svg.lastElementChild.append(dot);
    const length = edge.getTotalLength(), t0 = performance.now();
    return new Promise(resolve => {
      const move = now => {
        const p = ease((now - t0) / duration), at = edge.getPointAtLength(length * (back ? 1 - p : p));
        dot.setAttribute('cx', at.x); dot.setAttribute('cy', at.y);
        if (p < 1) requestAnimationFrame(move); else { dot.remove(); resolve(); }
      };
      requestAnimationFrame(move);
    });
  };
  const play = async name => {
    const id = ++run;
    hush();
    $$('[data-mission]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mission === name)));
    log.replaceChildren(); svg.lastElementChild.replaceChildren();
    $$('path', svg).forEach(path => path.classList.remove('on'));
    const instant = paused || reduced.matches;
    for (const step of MISSIONS[name]) {
      light([step.from]);
      const li = document.createElement('li');
      li.textContent = tr(step.fr, step.en);
      log.append(li);
      if (instant) step.to.forEach(to => ($(`[data-edge="${step.from}-${to}"]`, svg) || $(`[data-edge="${to}-${step.from}"]`, svg)).classList.add('on'));
      else { await Promise.all(step.to.map(to => send(step.from, to, 950))); if (id !== run) return; light(step.to); await wait(650); if (id !== run) return; }
    }
    light(['moi']);
    if (innerWidth >= 800) say(tr('Mission terminée. À vous d’en lancer une autre ?', 'Mission complete. Want to launch another one?'));
  };
  $$('[data-mission]').forEach(button => { button.setAttribute('aria-pressed', 'false'); button.addEventListener('click', () => play(button.dataset.mission)); });

  // Une première mission se joue seule à l'arrivée sur la section
  const first = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    first.disconnect();
    if (!run && !paused && innerWidth >= 800) play('site');
  }, { threshold: .6 });
  first.observe(stage);

  /* ---------- Jack, le compagnon ---------- */
  const jack = $('.jack');
  const bubble = $('.jack-says');
  const pupils = $('.pupils', jack);
  let bubbleTimer, quiet = stored('jack') === 'quiet';
  const hush = () => { bubble.hidden = true; clearTimeout(bubbleTimer); };
  function say(text) {
    if (quiet || $('dialog[open]')) return;
    $('span', bubble).textContent = text;
    bubble.hidden = false;
    jack.classList.remove('hop'); void jack.offsetWidth; jack.classList.add('hop');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(hush, 6500);
  }
  $('.jack-hush', jack).addEventListener('click', () => { quiet = true; store('jack', 'quiet'); hush(); $('.jack-body').focus(); });
  $('.jack-body').addEventListener('click', hush);
  addEventListener('pointermove', event => {
    if (paused) return;
    const rect = jack.getBoundingClientRect();
    const dx = event.clientX - rect.right + 38, dy = event.clientY - rect.bottom + 48, d = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, d / 120) * 5;
    pupils.style.transform = `translate(${dx / d * reach}px,${dy / d * reach}px)`;
  }, { passive: true });
  const LINES = {
    orchestration: ['Choisissez une mission : l’équipe se met au travail.', 'Pick a mission and the team gets to work.'],
    projets: ['Un projet vous intrigue ? Je peux vous en dire plus.', 'Curious about a project? I can tell you more.'],
    'savoir-faire': ['Touchez une technologie soulignée pour voir où elle sert.', 'Tap an underlined technology to see where it is used.'],
    contact: ['Elijah répond par email ou par téléphone.', 'You can reach Elijah by email or phone.']
  };
  const told = new Set();
  const watch = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting || told.has(target.id) || innerWidth < 800) return; // sur téléphone, Jack ne coupe pas la lecture
    told.add(target.id);
    say(tr(...LINES[target.id]));
  }), { rootMargin: '-45% 0px -50% 0px' });
  jack.hidden = false;
  Object.keys(LINES).forEach(id => watch.observe(document.getElementById(id)));
  setTimeout(() => { if (scrollY < 200) say(tr('Bonjour, moi c’est Jack. Une question sur Elijah ? Touchez-moi.', 'Hi, I’m Jack. A question about Elijah? Tap me.')); }, 2200);
  // Sur téléphone, Jack se baisse pendant la lecture et revient quand on remonte
  let lastY = scrollY;
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - lastY) < 12) return;
    const down = scrollY > lastY && scrollY > 300;
    jack.classList.toggle('duck', down);
    if (down && innerWidth < 800) hush();
    lastY = scrollY;
  }, { passive: true });

  document.addEventListener('portfolio-language', () => { syncMotion(); hush(); ++run; log.replaceChildren(); svg.lastElementChild.replaceChildren(); light([]); });
  syncMotion(); paint();
})();
