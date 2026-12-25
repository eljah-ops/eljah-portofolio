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
  const photo = $('.hero-photo');
  const crew = $$('[data-crew]', box);
  const COLORS = { orange: '#f26a1b', green: '#12925a', blue: '#2f6df6', brown: '#8a4b2a' };
  const LIT = { orange: '#ff8a3d', green: '#22c77f', blue: '#6d9bff', brown: '#c98456' };
  const pointer = { x: -9999, y: -9999 };
  const plucks = [];
  let packets = [], pairs = [], size = {}, visible = true, frame = 0, tint = '', jacketColor = '', last = 0, clock = 0, nextJob = .6, chosen = '';

  const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const cubic = (p, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
  // La gaine sort de la photo ; chaque paire torsadée se branche sur un agent
  const measure = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const h = hero.getBoundingClientRect(), c = box.getBoundingClientRect(), f = photo.getBoundingClientRect();
    [[field, h], [cable, c]].forEach(([canvas, rect]) => {
      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
    });
    const narrow = innerWidth <= 800;
    const photoX = f.left - c.left, photoY = f.bottom - c.top;
    const mouth = narrow ? [c.width / 2, 34] : [photoX + 6, 78];
    const exit = [photoX + f.width * .5, photoY - 24];
    size = { ratio, w: h.width, h: h.height, cw: c.width, ch: c.height, top: c.top - h.top, narrow, mouth, wire: narrow ? 5 : 7, twist: narrow ? 5.5 : 8, period: narrow ? 46 : 78,
      jacket: narrow ? [exit, [exit[0], 20], [mouth[0], -14], mouth] : [exit, [exit[0], 128], [mouth[0] + 110, 82], mouth] };
    pairs = crew.map((el, i) => {
      const r = el.getBoundingClientRect(), to = [r.left - c.left + r.width / 2, el.offsetTop + el.offsetParent.offsetTop - 7];
      const from = narrow ? [mouth[0] + (i - 1.5) * 8, mouth[1]] : [mouth[0], mouth[1] + (i - 1.5) * 10];
      const level = 12 + i * 28;
      const curve = narrow ? [from, [from[0], from[1] + 44], [to[0], to[1] - 48], to] : [from, [from[0] - (from[0] - to[0]) * .42, level - 8], [to[0], level - 14], to];
      const points = [];
      let length = 0;
      for (let k = 0; k <= 90; k++) {
        const p = cubic(curve, k / 90), q = cubic(curve, Math.min(1, k / 90 + .004)), o = cubic(curve, Math.max(0, k / 90 - .004));
        const dx = q[0] - o[0], dy = q[1] - o[1], d = Math.hypot(dx, dy) || 1;
        if (k) length += Math.hypot(p[0] - points[k - 1].x, p[1] - points[k - 1].y);
        points.push({ x: p[0], y: p[1], nx: -dy / d, ny: dx / d, at: length });
      }
      return { el, color: el.dataset.pair, points, length };
    });
    const styles = getComputedStyle(root);
    tint = styles.getPropertyValue('--on-hero').trim();
    jacketColor = styles.getPropertyValue('--jacket').trim();
  };
  // Écart de la paire autour de son tracé : balancement et vibration
  const drift = (pair, p, t) => {
    const u = p.at / pair.length, hold = Math.sin(Math.PI * u);
    let y = hold * 3.5 * Math.sin(t * 1.2 + u * 5 + pair.length);
    for (const k of plucks) if (k.pair === pair.color) y += hold * k.power * Math.exp(-(t - k.t) * 2.4 - ((p.at - k.at) / 90) ** 2) * Math.cos((t - k.t) * 20);
    return y;
  };
  const drawPair = (g, pair, t) => {
    const { wire, twist, period } = size, on = pair.el.dataset.crew === chosen;
    const strand = side => pair.points.map(p => {
      const wind = Math.min(1, p.at / 30, (pair.length - p.at) / 22) * twist;
      const off = drift(pair, p, t) + side * wind * Math.sin(2 * Math.PI * p.at / period);
      return [p.x + p.nx * off, p.y + p.ny * off, p.at];
    });
    const a = strand(1), b = strand(-1);
    const path = pts => { const line = new Path2D(); pts.forEach(([x, y]) => line.lineTo(x, y)); return line; };
    const tone = (on ? LIT : COLORS)[pair.color];
    const lay = (line, striped, dash) => {
      g.lineCap = 'round'; g.setLineDash([]);
      g.strokeStyle = '#06282e'; g.lineWidth = wire + 3; g.stroke(line);
      g.strokeStyle = striped ? '#fff' : tone; g.lineWidth = wire; g.stroke(line);
      if (striped) { g.lineCap = 'butt'; g.setLineDash([wire * 1.1, wire * 1.9]); g.lineDashOffset = -dash; g.strokeStyle = tone; g.stroke(line); g.setLineDash([]); g.lineDashOffset = 0; }
    };
    g.globalAlpha = chosen && !on ? .32 : 1;
    if (on) { g.strokeStyle = LIT[pair.color] + '55'; g.lineWidth = wire * 4.6; g.lineCap = 'round'; g.stroke(path(pair.points.map(p => { const d = drift(pair, p, t); return [p.x + p.nx * d, p.y + p.ny * d]; }))); }
    lay(path(b), true, 0); lay(path(a), false);
    // Un croisement sur deux, le brin rayé repasse devant : c'est la torsade
    for (let from = period * .75; from + period * .5 < pair.length; from += period) {
      const part = b.filter(p => p[2] >= from + 3 && p[2] <= from + period * .5 - 3);
      if (part.length > 2) lay(path(part), true, 0);
    }
    g.globalAlpha = 1;
  };
  const drawCable = t => {
    const g = cable.getContext('2d');
    g.setTransform(size.ratio, 0, 0, size.ratio, 0, 0);
    g.clearRect(0, 0, size.cw, size.ch);
    g.lineJoin = 'round';
    pairs.forEach(pair => drawPair(g, pair, t));
    packets.forEach(({ pair, s, back }) => {
      const p = pair.points[Math.round(Math.min(1, Math.max(0, s)) * 90)], d = drift(pair, p, t);
      g.beginPath(); g.arc(p.x + p.nx * d, p.y + p.ny * d, size.narrow ? 6 : 7.5, 0, 7);
      g.fillStyle = back ? '#9df5e3' : '#fff'; g.fill(); g.strokeStyle = '#06282e'; g.lineWidth = 3; g.stroke();
    });
    const [e, c1, c2, m] = size.jacket, w = size.narrow ? 38 : 48;
    const jacket = () => { g.beginPath(); g.moveTo(...e); g.bezierCurveTo(...c1, ...c2, ...m); };
    g.lineCap = 'butt';
    jacket(); g.strokeStyle = '#06282e'; g.lineWidth = w + 5; g.stroke();
    jacket(); g.strokeStyle = jacketColor; g.lineWidth = w; g.stroke();
    // Bague au bout de la gaine
    g.fillStyle = '#e2603f'; g.strokeStyle = '#06282e'; g.lineWidth = 2.5; g.beginPath();
    if (size.narrow) g.roundRect(m[0] - w / 2 - 3, m[1] - 6, w + 6, 14, 5); else g.roundRect(m[0] - 8, m[1] - w / 2 - 3, 15, w + 6, 5);
    g.fill(); g.stroke();
  };
  // Une mission part vers l'agent, il travaille, le résultat revient
  const dispatch = pair => { if (!packets.some(p => p.pair === pair)) packets.push({ pair, s: 0, back: false, hold: 0 }); };
  const runJobs = dt => {
    nextJob -= dt;
    if (nextJob <= 0) { dispatch(pairs[Math.floor(Math.random() * pairs.length)]); nextJob = .7 + Math.random() * .8; }
    packets = packets.filter(p => {
      const step = dt * (size.narrow ? 150 : 330) / p.pair.length;
      if (p.back) { p.s -= step; return p.s > 0; }
      if (p.s < 1) { p.s += step; if (p.s >= 1) p.pair.el.classList.add('busy'); return true; }
      p.hold += dt;
      if (p.hold > .8) { p.back = true; p.pair.el.classList.remove('busy'); }
      return true;
    });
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
    runJobs(dt);
    while (plucks.length && clock - plucks[0].t > 2.5) plucks.shift();
    drawField(clock); drawCable(clock);
    schedule();
  };
  const schedule = () => { if (!frame && visible && !paused) frame = requestAnimationFrame(tick); };
  const paint = () => { measure(); drawField(clock); drawCable(clock); schedule(); };

  hero.addEventListener('pointermove', event => {
    const rect = hero.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    // Traverser une paire la fait vibrer comme une corde
    if (pointer.x > -999) pairs.forEach(pair => {
      let near = pair.points[0], best = 1e9;
      pair.points.forEach(p => { const d = Math.hypot(p.x - x, p.y + size.top - y); if (d < best) { best = d; near = p; } });
      const side = (px, py) => (px - near.x) * near.nx + (py - size.top - near.y) * near.ny;
      const now = side(x, y), was = side(pointer.x, pointer.y);
      if (now * was < 0 && best < 60) plucks.push({ pair: pair.color, at: near.at, t: clock, power: Math.max(-26, Math.min(26, (now - was) * 1.6)) });
    });
    if (plucks.length > 8) plucks.splice(0, plucks.length - 8);
    pointer.x = x; pointer.y = y;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { pointer.x = pointer.y = -9999; });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; schedule(); }).observe(hero);
  new ResizeObserver(paint).observe(hero);
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  const ROLES = {
    cherif: ['Cherif découpe la mission, la répartit et fait la synthèse.', 'Cherif splits the mission, assigns it and sums up.'],
    sofia: ['Sofia dessine les interfaces et tient la direction artistique.', 'Sofia designs the interfaces and leads the art direction.'],
    ibrahima: ['Ibrahima code sur une branche isolée, puis ouvre la pull request.', 'Ibrahima codes on an isolated branch, then opens the pull request.'],
    qa: ['Cherif QA teste le travail des autres et renvoie ce qui ne va pas.', 'Cherif QA tests the others’ work and sends back what is wrong.']
  };
  const note = $('.crew-note', box);
  let pinned = '';
  const choose = name => {
    chosen = name;
    note.textContent = name ? tr(...ROLES[name]) : tr('Quatre paires dans un câble, quatre agents dans mon équipe.', 'Four pairs in a cable, four agents on my team.');
    if (paused) drawCable(clock);
  };
  crew.forEach(el => {
    const name = el.dataset.crew;
    el.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') choose(name); });
    el.addEventListener('pointerleave', () => choose(pinned));
    el.addEventListener('focus', () => choose(name));
    el.addEventListener('blur', () => choose(pinned));
    el.addEventListener('click', () => {
      pinned = pinned === name ? '' : name;
      crew.forEach(other => other.setAttribute('aria-pressed', String(other.dataset.crew === pinned)));
      choose(pinned);
      if (pinned) dispatch(pairs.find(pair => pair.el === el));
    });
  });
  document.addEventListener('portfolio-language', () => choose(chosen));

  /* ---------- Pause des animations ---------- */
  const toggle = $('[data-motion-toggle]');
  const syncMotion = () => {
    root.classList.toggle('still', paused);
    if (paused) { packets = []; crew.forEach(el => el.classList.remove('busy')); if (size.jacket) drawCable(clock); }
    toggle.hidden = false;
    toggle.textContent = paused ? tr('Animer le fond', 'Play motion') : tr('Mettre en pause', 'Pause motion');
    last = 0; schedule();
    syncFlow();
  };
  toggle.addEventListener('click', () => { paused = !paused; store('motion', paused ? 'off' : 'on'); syncMotion(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; syncMotion(); });

  /* ---------- Démonstration des agents : le défilement fait avancer l'exécution ---------- */
  const flow = $('.flow');
  const map = $('.flow-map', flow);
  const wires = $('.wires', map);
  const stepsList = $('.flow-steps', flow);
  const captions = $$('li', stepsList);
  const nodes = Object.fromEntries($$('.node', map).map(el => [el.dataset.node, el]));
  const STEPS = captions.length;
  // Liaisons : départ, arrivée, étape pendant laquelle le message circule
  const LINKS = [['msg', 'cherif', 1], ['cherif', 'sofia', 2], ['cherif', 'ibrahima', 2], ['sofia', 'qa', 3], ['ibrahima', 'qa', 3], ['qa', 'ibrahima', 4], ['ibrahima', 'qa', 5], ['qa', 'pr', 6], ['pr', 'moi', 7]];
  // Passages de chaque nœud : étape, pendant, après, état final
  const VISITS = {
    msg: [[0, ['« Page tarifs »', '“Pricing page”'], ['Mission envoyée', 'Mission sent']]],
    cherif: [[1, ['Découpe la mission…', 'Splitting the mission…'], ['2 tâches confiées', '2 tasks assigned']]],
    sofia: [[2, ['Dessine la page…', 'Designing the page…'], ['Maquette prête', 'Mockup ready']]],
    ibrahima: [[2, ['Code sur sa branche…', 'Coding on a branch…'], ['Page livrée', 'Page delivered']], [4, ['Corrige le menu…', 'Fixing the menu…'], ['Correctif livré', 'Fix delivered']]],
    qa: [[3, ['Teste la page…', 'Testing the page…'], ['Menu à corriger', 'Menu needs fixing'], 'fix'], [5, ['Reteste…', 'Testing again…'], ['Validé', 'Approved']]],
    pr: [[6, ['Ouverture…', 'Opening…'], ['Prête à relire', 'Ready for review']]],
    moi: [[7, ['Relit le travail…', 'Reviewing the work…'], ['Décision prise', 'Decision made']]]
  };
  const TRAVEL = .4; // part de l'étape où le message voyage, avant que le nœud travaille
  let lines = [], shown = 0, target = 0, flowFrame = 0;

  const buildWires = () => {
    const w = map.clientWidth, h = map.clientHeight, across = innerWidth > 1020;
    wires.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const at = name => {
      const el = nodes[name], x = el.offsetLeft, y = el.offsetTop, hw = el.offsetWidth / 2, hh = el.offsetHeight / 2;
      return { x, y, l: x - hw, r: x + hw, t: y - hh, b: y + hh };
    };
    lines = LINKS.map(([from, to, step]) => {
      const a = at(from), b = at(to);
      let d;
      if (step === 4) d = across
        ? `M${a.x} ${a.b}C${a.x} ${b.b + 34} ${b.x + 60} ${b.b + 38} ${b.x} ${b.b}`
        : `M${a.r} ${a.y}C${b.r + 26} ${a.y} ${b.r + 22} ${b.y + 40} ${b.r} ${b.y}`;
      else if (from === 'pr') d = across ? `M${a.x} ${a.b}L${b.x} ${b.t}` : `M${a.r} ${a.y}L${b.l} ${b.y}`;
      else if (across) { const c = Math.max(24, (b.l - a.r) / 2); d = `M${a.r} ${a.y}C${a.r + c} ${a.y} ${b.l - c} ${b.y} ${b.l} ${b.y}`; }
      else { const c = (b.t - a.b) / 2; d = `M${a.x} ${a.b}C${a.x} ${a.b + c} ${b.x} ${b.t - c} ${b.x} ${b.t}`; }
      return { step, d };
    });
    wires.innerHTML = lines.map(({ d }) => `<path d="${d}"/>`).join('') + lines.map(({ d }) => `<path class="live" pathLength="1" stroke-dasharray="1 2" d="${d}"/>`).join('') + lines.map(() => '<circle r="8"/>').join('');
    const live = $$('.live', wires), dots = $$('circle', wires);
    lines.forEach((line, i) => Object.assign(line, { path: live[i], dot: dots[i], length: live[i].getTotalLength() }));
  };
  const renderFlow = p => {
    lines.forEach(({ step, path, dot, length }) => {
      const t = ease((p - step) / TRAVEL), moving = t > 0 && t < 1;
      path.style.visibility = t > 0 ? '' : 'hidden';
      path.style.strokeDashoffset = 1 - t;
      dot.style.visibility = moving ? '' : 'hidden';
      if (moving) { const point = path.getPointAtLength(length * t); dot.setAttribute('cx', point.x); dot.setAttribute('cy', point.y); }
    });
    Object.entries(VISITS).forEach(([name, visits]) => {
      let state = 'wait', text = ['En attente', 'Waiting'], work = 0;
      visits.forEach(([step, during, after, end = 'ok']) => {
        const start = step ? step + TRAVEL : 0;
        if (p < start) return;
        work = Math.min(1, (p - start) / (step + .95 - start));
        [state, text] = work < 1 ? ['run', during] : [end, after];
      });
      const el = nodes[name], out = $('.node-out', el), label = tr(...text);
      el.dataset.state = state;
      el.style.setProperty('--p', work);
      if (out.textContent !== label) out.textContent = label;
    });
    const now = Math.min(STEPS - 1, Math.floor(p));
    captions.forEach((li, i) => li.classList.toggle('now', i === now));
    stepsList.style.setProperty('--done', p / STEPS);
  };
  const scrubbing = () => flow.classList.contains('scrub');
  const range = () => flow.offsetHeight - innerHeight;
  const flowTick = () => {
    flowFrame = 0;
    // Léger amorti : le graphe suit la molette sans à-coups
    shown += (target - shown) * .16;
    if (Math.abs(target - shown) < .004) shown = target;
    renderFlow(shown);
    if (shown !== target) flowFrame = requestAnimationFrame(flowTick);
  };
  const readScroll = () => {
    if (!scrubbing()) return;
    target = Math.min(1, Math.max(0, -flow.getBoundingClientRect().top / range())) * STEPS;
    if (target !== shown && !flowFrame) flowFrame = requestAnimationFrame(flowTick);
  };
  // Sans animation ou sur un écran trop bas : graphe terminé et étapes en liste
  function syncFlow() {
    flow.classList.toggle('scrub', !paused && innerHeight >= 540);
    buildWires();
    if (!scrubbing()) { shown = target = STEPS; }
    renderFlow(shown);
    readScroll();
  }
  Object.values(nodes).forEach(el => el.addEventListener('click', () => {
    if (!scrubbing()) return;
    const top = scrollY + flow.getBoundingClientRect().top;
    scrollTo({ top: top + range() * (Number(el.dataset.step) + .75) / STEPS });
  }));
  addEventListener('scroll', readScroll, { passive: true });
  new ResizeObserver(syncFlow).observe(map);
  // Un nœud change de hauteur avec son texte : on recale les liaisons
  const nodeSizes = new ResizeObserver(() => { buildWires(); renderFlow(shown); });
  Object.values(nodes).forEach(el => nodeSizes.observe(el));

  /* ---------- Jack, le compagnon ---------- */
  const jack = $('.jack');
  const bubble = $('.jack-says');
  const look = $('.look', jack);
  const gaze = { x: 0, y: 0, tx: 0, ty: 0, frame: 0 };
  let bubbleTimer, quiet = stored('jack') === 'quiet';
  const hush = () => { bubble.hidden = true; clearTimeout(bubbleTimer); };
  function say(text) {
    if (quiet || $('dialog[open]')) return;
    $('.jack-talk', bubble).textContent = text;
    bubble.hidden = false;
    jack.classList.remove('hop'); void jack.offsetWidth; jack.classList.add('hop');
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(hush, 6500);
  }
  $('.jack-hush', jack).addEventListener('click', () => { quiet = true; store('jack', 'quiet'); hush(); $('.jack-body').focus(); });
  $$('[data-open-guide]', jack).forEach(button => button.addEventListener('click', hush));
  // Le regard glisse vers le curseur au lieu de sauter
  const follow = () => {
    gaze.x += (gaze.tx - gaze.x) * .14; gaze.y += (gaze.ty - gaze.y) * .14;
    look.setAttribute('transform', `translate(${gaze.x.toFixed(2)} ${gaze.y.toFixed(2)})`);
    gaze.frame = Math.abs(gaze.tx - gaze.x) + Math.abs(gaze.ty - gaze.y) > .05 ? requestAnimationFrame(follow) : 0;
  };
  addEventListener('pointermove', event => {
    if (paused) return;
    const rect = jack.getBoundingClientRect();
    const dx = event.clientX - rect.right + 38, dy = event.clientY - rect.bottom + 48, d = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, d / 160);
    gaze.tx = dx / d * reach * 9; gaze.ty = dy / d * reach * 5;
    if (!gaze.frame) gaze.frame = requestAnimationFrame(follow);
  }, { passive: true });
  const LINES = {
    orchestration: ['Faites défiler : la mission avance avec vous.', 'Keep scrolling: the mission moves with you.'],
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

  document.addEventListener('portfolio-language', () => { syncMotion(); hush(); });
  syncMotion(); paint();
})();
