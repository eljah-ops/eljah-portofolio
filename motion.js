/* Le vivant : réseau protégé de l'accueil, démonstration des agents, Kira le compagnon.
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

  /* ---------- Accueil : un poste protégé par trois couches de défense ---------- */
  const hero = $('.hero');
  const canvas = $('.field-canvas');
  const photo = $('.hero-photo');
  const shieldNote = $('.shield-note p');
  const attack = $('.shield-note button');
  const MINT = '#9df5e3', CORAL = '#ff7f61', INK = '#06282e';
  // Services autorisés et refusés, avec leurs vrais ports
  const ALLOWED = ['HTTPS 443', 'DNS 53', 'SSH 22'];
  const DENIED = ['Telnet 23', 'RDP 3389', 'SMB 445', 'FTP 21'];
  const aim = { on: 0, want: 0, angle: 0, to: 0 };
  let traffic = [], flashes = [], routes = [], size = {}, visible = true, frame = 0, tint = '', last = 0, clock = 0, nextPacket = .5, raid = null, noteTimer;

  const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
  const measure = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const h = hero.getBoundingClientRect(), f = photo.getBoundingClientRect();
    canvas.width = Math.round(h.width * ratio); canvas.height = Math.round(h.height * ratio);
    const narrow = innerWidth <= 800;
    const r = f.width / 2, x = f.left - h.left + r, y = f.top - h.top + r;
    const gap = narrow ? 21 : Math.min(38, r * .23);
    size = { ratio, w: h.width, h: h.height, x, y, r, narrow, rings: [r + gap * .8, r + gap * 1.75, r + gap * 2.7] };
    // Chaque route : bord de l'écran, équipement réseau, puis la photo
    const far = size.rings[2] + (narrow ? 20 : 34);
    routes = (narrow ? [-150, -115, -65, -30, 28, 152] : [-128, -96, -58, -24, 14, 48, 152, 200]).map(degrees => {
      const a = degrees * Math.PI / 180, cx = Math.cos(a), cy = Math.sin(a);
      const node = [x + cx * far, y + cy * far], sideways = narrow || Math.abs(cx) > .8;
      const short = !narrow && cx < -.8 ? node[0] - 34 : cx < 0 ? -12 : size.w + 12;
      const start = sideways ? [short, node[1]] : [node[0], cy < 0 ? -12 : size.h + 12];
      const outside = Math.hypot(node[0] - start[0], node[1] - start[1]);
      return { a, cx, cy, node, start, outside, inside: far - r };
    });
    tint = getComputedStyle(root).getPropertyValue('--on-hero').trim();
  };
  const place = (route, d) => {
    if (d < route.outside) { const k = d / route.outside; return [route.start[0] + (route.node[0] - route.start[0]) * k, route.start[1] + (route.node[1] - route.start[1]) * k]; }
    const k = d - route.outside;
    return [route.node[0] - route.cx * k, route.node[1] - route.cy * k];
  };
  const turn = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const drawHero = t => {
    const g = canvas.getContext('2d');
    const { x, y, r, rings, narrow } = size;
    g.setTransform(size.ratio, 0, 0, size.ratio, 0, 0);
    g.clearRect(0, 0, size.w, size.h);
    g.lineCap = 'round';
    // Routes et équipements
    g.strokeStyle = tint; g.lineWidth = 1.25; g.globalAlpha = .26;
    g.beginPath();
    routes.forEach(({ start, node, cx, cy }) => { g.moveTo(...start); g.lineTo(...node); g.lineTo(x + cx * rings[2], y + cy * rings[2]); });
    g.stroke();
    g.globalAlpha = 1;
    routes.forEach(({ node }) => { g.beginPath(); g.roundRect(node[0] - 5, node[1] - 5, 10, 10, 3); g.fillStyle = '#0a434c'; g.fill(); g.strokeStyle = tint; g.globalAlpha = .7; g.lineWidth = 1.5; g.stroke(); g.globalAlpha = 1; });
    // Couche 1, côté photo : accès
    g.strokeStyle = MINT; g.globalAlpha = .75; g.lineWidth = 2;
    g.beginPath(); g.arc(x, y, rings[0], 0, 7); g.stroke();
    // Couche 2 : chiffrement, en tirets qui tournent
    g.strokeStyle = tint; g.globalAlpha = .5; g.lineWidth = 3; g.setLineDash([2, 9]); g.lineDashOffset = -t * 9;
    g.beginPath(); g.arc(x, y, rings[1], 0, 7); g.stroke(); g.setLineDash([]);
    // Couche 3 : pare-feu, ouvert seulement en face des routes
    const gate = (narrow ? 8 : 11) / rings[2], cuts = routes.map(route => (route.a + Math.PI * 2) % (Math.PI * 2)).sort((a, b) => a - b);
    g.globalAlpha = .9; g.lineWidth = narrow ? 3 : 4; g.strokeStyle = tint;
    cuts.forEach((from, i) => { const to = i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + Math.PI * 2; g.beginPath(); g.arc(x, y, rings[2], from + gate, to - gate); g.stroke(); });
    // Le pare-feu se renforce du côté du curseur
    if (aim.on > .02) { g.globalAlpha = aim.on; g.strokeStyle = CORAL; g.lineWidth = narrow ? 5 : 7; g.beginPath(); g.arc(x, y, rings[2], aim.angle - .32, aim.angle + .32); g.stroke(); }
    // Intrusions bloquées
    flashes.forEach(({ route, label, t: at }) => {
      const k = (t - at) / 1.5, fade = 1 - ease(k), px = x + route.cx * rings[2], py = y + route.cy * rings[2];
      g.strokeStyle = CORAL; g.globalAlpha = fade; g.lineWidth = narrow ? 5 : 7;
      g.beginPath(); g.arc(x, y, rings[2], route.a - .2, route.a + .2); g.stroke();
      g.lineWidth = 2; g.globalAlpha = fade * .7; g.beginPath(); g.arc(px, py, 8 + 24 * k, 0, 7); g.stroke();
      if (!label || (!narrow && route.cx < 0 && route.cy > -.7)) return; // jamais sur le texte
      g.font = `600 ${narrow ? 13 : 14.5}px "IBM Plex Mono", monospace`;
      const text = `${label} ${tr('bloqué', 'blocked')}`, w = g.measureText(text).width + 18;
      const lx = Math.max(6, Math.min(size.w - w - 6, route.node[0] + (route.cx < 0 ? -w - 12 : 12))), ly = Math.max(4, route.node[1] - 13);
      g.globalAlpha = Math.min(1, fade * 1.6); g.fillStyle = CORAL; g.beginPath(); g.roundRect(lx, ly, w, 26, 8); g.fill();
      g.fillStyle = INK; g.textBaseline = 'middle'; g.fillText(text, lx + 9, ly + 13.5);
    });
    g.globalAlpha = 1;
    // Trafic : blanc à l'arrivée, vert d'eau une fois chiffré, corail s'il est hostile
    traffic.forEach(({ route, d, bad }) => {
      const [px, py] = place(route, d), encrypted = d > route.outside + route.inside - (rings[1] - r);
      g.fillStyle = bad ? CORAL : encrypted ? MINT : '#fff';
      g.beginPath();
      if (bad) { g.moveTo(px, py - 7); g.lineTo(px + 6.5, py + 5); g.lineTo(px - 6.5, py + 5); g.closePath(); } else g.arc(px, py, narrow ? 4 : 5, 0, 7);
      g.fill();
    });
  };
  const sendPacket = (route, bad, label) => traffic.push({ route, bad, label, d: 0 });
  const tellShield = text => {
    shieldNote.textContent = text;
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { shieldNote.textContent = tr('Le trafic sain passe. Le reste est bloqué.', 'Healthy traffic gets through. The rest is blocked.'); }, 5000);
  };
  const runTraffic = dt => {
    nextPacket -= dt;
    if (nextPacket <= 0 && !raid && routes.length) {
      const route = routes[Math.floor(Math.random() * routes.length)], bad = Math.random() < .3, names = bad ? DENIED : ALLOWED;
      if (!traffic.some(p => p.route === route)) sendPacket(route, bad, names[Math.floor(Math.random() * names.length)]);
      nextPacket = .55 + Math.random() * .6;
    }
    traffic = traffic.filter(p => {
      p.d += dt * (size.narrow ? 120 : 175) * (p.raid ? 1.7 : 1);
      const { route } = p;
      if (p.bad && p.d >= route.outside + route.inside - (size.rings[2] - size.r) - 6) {
        flashes.push({ route, label: p.label, t: clock });
        if (p.raid && raid && ++raid.done === raid.total) { tellShield(tr(`${raid.total} tentatives, ${raid.total} bloquées. Bien essayé.`, `${raid.total} attempts, ${raid.total} blocked. Nice try.`)); raid = null; attack.disabled = false; }
        return false;
      }
      return p.d < route.outside + route.inside;
    });
    flashes = flashes.filter(f => clock - f.t < 1.5);
    aim.on += (aim.want - aim.on) * .12; aim.angle += turn(aim.to, aim.angle) * .16;
  };
  const tick = now => {
    frame = 0;
    const dt = Math.min(.05, (now - last) / 1000 || 0);
    last = now; clock += dt;
    runTraffic(dt); drawHero(clock);
    schedule();
  };
  const schedule = () => { if (!frame && visible && !paused) frame = requestAnimationFrame(tick); };
  const paint = () => { measure(); traffic = []; flashes = []; if (raid) { raid = null; attack.disabled = false; } drawHero(clock); schedule(); };

  hero.addEventListener('pointermove', event => {
    const rect = hero.getBoundingClientRect();
    const dx = event.clientX - rect.left - size.x, dy = event.clientY - rect.top - size.y;
    aim.to = Math.atan2(dy, dx); aim.want = Math.hypot(dx, dy) < size.rings[2] * 1.9 ? .95 : 0;
    if (aim.on < .05) aim.angle = aim.to;
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { aim.want = 0; });
  attack.hidden = false;
  attack.addEventListener('click', () => {
    const total = routes.length;
    if (paused) { tellShield(tr(`${total} tentatives, ${total} bloquées. Bien essayé.`, `${total} attempts, ${total} blocked. Nice try.`)); return; }
    attack.disabled = true;
    raid = { total, done: 0 }; traffic = [];
    tellShield(tr('Intrusion en cours…', 'Intrusion under way…'));
    routes.forEach((route, i) => { sendPacket(route, true, i % 2 ? '' : DENIED[(i / 2) % DENIED.length]); Object.assign(traffic.at(-1), { raid: true, d: Math.max(0, route.outside - 90 - i * 26) }); });
  });
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; schedule(); }).observe(hero);
  new ResizeObserver(paint).observe(hero);
  new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  /* ---------- Pause des animations ---------- */
  const toggle = $('[data-motion-toggle]');
  const syncMotion = () => {
    root.classList.toggle('still', paused);
    if (paused && size.r) { traffic = []; flashes = []; raid = null; attack.disabled = false; aim.on = aim.want = 0; drawHero(clock); }
    toggle.hidden = false;
    toggle.textContent = paused ? tr('Animer le fond', 'Play motion') : tr('Mettre en pause', 'Pause motion');
    last = 0; schedule();
    syncFlow();
    syncSolid();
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

  /* ---------- Kira, le compagnon ---------- */
  const kira = $('.kira');
  const bubble = $('.kira-says');
  const body = $('.kira-body');
  const look = $('.look', body);
  const gaze = { x: 0, y: 0, tx: 0, ty: 0, frame: 0 };
  let bubbleTimer, quiet = stored('kira') === 'quiet';
  let solid = null, inSolid = false, asked = false, greeted = false; // version 3D, voir plus bas

  /* Voix de l'appareil, seulement si le visiteur la demande. Ni fichier audio, ni voix en ligne. */
  const listen = $('.kira-listen', bubble);
  const speaker = window.SpeechSynthesisUtterance ? window.speechSynthesis : null;
  // Espaces insécables et tiret soudé à l'affichage, retirés avant la lecture
  const HELLO = ['Salut, bienvenue\u00a0! Moi, c’est Kira. Une question sur Elijah\u00a0? Touchez-\u2060moi.', 'Hi, welcome! I’m Kira. A question about Elijah? Tap\u00a0me.'];
  let welcome = false, speech = null, speechLimit;
  const pickVoice = () => {
    const voices = (speaker?.getVoices() || []).filter(voice => voice.localService && voice.lang.toLowerCase().startsWith(tr('fr', 'en')));
    // Sur Mac, les premières voix de la liste sont des voix fantaisie : on vise d'abord les voix courantes
    return voices.find(voice => voice.default) || voices.find(voice => /samantha|thomas|audrey|amélie/i.test(voice.name)) || voices.find(voice => /^(fr.fr|en.us)/i.test(voice.lang)) || voices[0];
  };
  const syncListen = () => {
    listen.hidden = !welcome || !(speech || pickVoice());
    listen.classList.toggle('on', !!speech);
    $('span', listen).textContent = speech ? tr('Couper', 'Stop') : tr('Écouter', 'Listen');
    listen.setAttribute('aria-label', speech ? tr('Couper la voix de Kira', 'Stop Kira’s voice') : tr('Écouter le message de Kira', 'Listen to Kira’s message'));
  };
  // Fin de lecture, quelle qu'en soit la cause
  const endSpeech = () => {
    if (!speech) return;
    speech = null; clearTimeout(speechLimit);
    speaker.cancel(); solid?.talk(false);
    syncListen(); closeLater(3000);
  };
  const speak = () => {
    const voice = pickVoice();
    if (!voice) { syncListen(); return; }
    const words = new SpeechSynthesisUtterance(tr(...HELLO).replace(/\u00a0/g, ' ').replace(/\u2060/g, ''));
    Object.assign(words, { voice, lang: voice.lang, pitch: 1.35 });
    words.onstart = () => { if (speech === words) { words.started = true; solid?.talk(true); if (inSolid) solid.wave(); } };
    words.onend = words.onerror = () => { if (speech === words) endSpeech(); };
    speech = words; syncListen();
    speechLimit = setTimeout(endSpeech, 20000); // certains navigateurs n'annoncent jamais la fin
    speaker.speak(words);
  };
  listen.addEventListener('click', () => { if (speech) endSpeech(); else speak(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) endSpeech(); });
  addEventListener('pagehide', endSpeech);
  if (speaker) { speaker.onvoiceschanged = syncListen; speaker.getVoices(); }

  // La bulle attend la fin de la lecture et le départ du focus clavier
  const held = () => speech || $(':focus-visible', bubble);
  function closeLater(delay) {
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => { if (held()) closeLater(1500); else hush(); }, delay);
  }
  const hush = () => { endSpeech(); bubble.hidden = true; clearTimeout(bubbleTimer); };
  function say(text, hello = false) {
    if (quiet || held() || $('dialog[open]')) return;
    welcome = hello; syncListen();
    $('.kira-talk', bubble).textContent = text;
    bubble.hidden = false;
    kira.classList.remove('hop'); void kira.offsetWidth; kira.classList.add('hop');
    if (inSolid) solid[greeted ? 'hop' : 'wave'](); // en 3D, elle salue à la première bulle puis saute aux suivantes
    greeted = greeted || inSolid;
    closeLater(6500);
  }
  $('.kira-hush', kira).addEventListener('click', () => { quiet = true; store('kira', 'quiet'); hush(); body.focus(); });
  $$('[data-open-guide]', kira).forEach(button => button.addEventListener('click', hush));
  // Le regard glisse vers le curseur au lieu de sauter
  const follow = () => {
    gaze.x += (gaze.tx - gaze.x) * .14; gaze.y += (gaze.ty - gaze.y) * .14;
    look.setAttribute('transform', `translate(${gaze.x.toFixed(2)} ${gaze.y.toFixed(2)})`);
    gaze.frame = Math.abs(gaze.tx - gaze.x) + Math.abs(gaze.ty - gaze.y) > .05 ? requestAnimationFrame(follow) : 0;
  };
  addEventListener('pointermove', event => {
    if (paused) return;
    const rect = body.getBoundingClientRect(); // centre du visage : 29 % de la hauteur
    const dx = event.clientX - rect.left - rect.width / 2, dy = event.clientY - rect.top - rect.height * .29, d = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, d / 160);
    gaze.tx = dx / d * reach * 9; gaze.ty = dy / d * reach * 5;
    solid?.look(dx / d * reach, dy / d * reach);
    if (!inSolid && !gaze.frame) gaze.frame = requestAnimationFrame(follow);
  }, { passive: true });

  /* Version 3D : chargée quand la page est au repos, montrée quand sa première image est prête.
     Sans WebGL, en pause, en mouvement réduit ou en économie de données, le dessin SVG reste. */
  const calm = () => paused || reduced.matches;
  const whenIdle = work => window.requestIdleCallback ? requestIdleCallback(work, { timeout: 3000 }) : setTimeout(work, 600);
  function syncSolid() {
    if (inSolid) solid.play(!calm() && !$('dialog[open]'));
    else if (solid) showSolid();
    else askSolid();
  }
  function askSolid() {
    if (asked || calm() || navigator.connection?.saveData || document.readyState !== 'complete') return;
    asked = true;
    whenIdle(() => {
      if (calm()) { asked = false; return; } // redemandée à la reprise
      const canvas = document.createElement('canvas');
      canvas.className = 'kira-canvas'; canvas.setAttribute('aria-hidden', 'true');
      if (!canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' })) return;
      const script = document.createElement('script');
      script.src = 'kira3d.js?v=kira3d-2';
      script.onload = () => {
        body.append(canvas);
        window.kira3d(canvas, {
          ready(api) { solid = api; showSolid(); },
          // Contexte perdu, erreur ou appareil trop lent : retour au dessin
          fail() { solid = null; inSolid = false; kira.classList.remove('solid'); canvas.remove(); }
        });
      };
      document.head.append(script);
    });
  }
  async function showSolid() {
    await Promise.allSettled($('.kira-art', body).getAnimations().map(hop => hop.finished)); // jamais au milieu d'un saut
    if (!solid || inSolid || calm()) return;
    solid.draw(true);
    kira.classList.add('solid'); inSolid = true;
    solid.smile(body.matches(':hover'));
    solid.talk(!!speech?.started);
    syncSolid();
    if (!bubble.hidden && !greeted) { greeted = true; solid.wave(); }
  }
  body.addEventListener('pointerenter', () => solid?.smile(true));
  body.addEventListener('pointerleave', () => solid?.smile(false));
  new MutationObserver(() => { if ($('dialog[open]')) endSpeech(); syncSolid(); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  addEventListener('load', askSolid);

  const LINES = {
    orchestration: ['Faites défiler\u00a0: la mission avance avec vous.', 'Keep scrolling: the mission moves with you.'],
    projets: ['Un projet vous intrigue\u00a0? Je peux vous en dire plus.', 'Curious about a project? I can tell you more.'],
    'savoir-faire': ['Touchez un logo pour voir les projets où il sert.', 'Tap a logo to see the projects that use it.'],
    contact: ['Elijah répond par email ou par téléphone.', 'You can reach Elijah by email or phone.']
  };
  const told = new Set();
  const watch = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting || told.has(target.id) || innerWidth < 800) return; // sur téléphone, Kira ne coupe pas la lecture
    told.add(target.id);
    say(tr(...LINES[target.id]));
  }), { rootMargin: '-45% 0px -50% 0px' });
  kira.hidden = false;
  Object.keys(LINES).forEach(id => watch.observe(document.getElementById(id)));
  setTimeout(() => { if (scrollY < 200) say(tr(...HELLO), true); }, 2200);
  // Sur téléphone, Kira se baisse pendant la lecture et revient quand on remonte
  let lastY = scrollY;
  addEventListener('scroll', () => {
    if (Math.abs(scrollY - lastY) < 12) return;
    const down = scrollY > lastY && scrollY > 300 && !(held() && innerWidth < 800); // la bulle reste entière pendant la lecture
    kira.classList.toggle('duck', down);
    if (down && innerWidth < 800) hush();
    lastY = scrollY;
  }, { passive: true });

  document.addEventListener('portfolio-language', () => { syncMotion(); hush(); });
  syncMotion(); paint();
})();
