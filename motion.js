/* Le vivant : bureau 3D de l'accueil, démonstration des agents, Kira le compagnon, bouton de pause.
   Rien ici n'est indispensable : sans script ou en mouvement réduit, la page reste complète. */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tr = (fr, en) => root.lang === 'en' ? en : fr;
  const stored = key => { try { return sessionStorage.getItem(key); } catch { return null; } };
  const store = (key, value) => { try { sessionStorage.setItem(key, value); } catch { /* stockage bloqué */ } };
  // Les scripts lourds (bureau et Kira en 3D) arrivent après la page, au repos
  const whenIdle = work => window.requestIdleCallback ? requestIdleCallback(work, { timeout: 3000 }) : setTimeout(work, 600);
  const loadScript = src => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    Object.assign(script, { src, onload: resolve, onerror: reject });
    document.head.append(script);
  });
  const saveData = () => navigator.connection?.saveData || matchMedia('(prefers-reduced-data: reduce)').matches;
  let paused = reduced.matches || stored('motion') === 'off';

  const ease = t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };

  /* ---------- Pause des animations ---------- */
  const toggle = $('[data-motion-toggle]');
  const syncMotion = () => {
    root.classList.toggle('still', paused);
    toggle.hidden = false;
    toggle.textContent = paused ? tr('Animer le fond', 'Play motion') : tr('Mettre en pause', 'Pause motion');
    syncFlow();
    syncRoom();
    syncSolid();
  };
  toggle.addEventListener('click', () => { paused = !paused; store('motion', paused ? 'off' : 'on'); syncMotion(); });
  reduced.addEventListener('change', () => { paused = reduced.matches; syncMotion(); });

  /* ---------- Mon bureau : l'image fixe d'abord, la pièce en 3D ensuite ----------
     Sans WebGL, en économie de données ou après une erreur, l'image reste et la fenêtre garde ses liens. */
  const card = $('.office');
  const stage = $('.office-stage', card);
  const roomCanvas = $('canvas', stage);
  const tip = $('.office-tip', stage);
  const officeButton = $('.office-open', card);
  const office = $('#bureau');
  const spots = $$('[data-spot]', office);
  let room = null, named = null, leaving = false; // commandes de bureau.js, objet désigné, départ vers une section

  const syncTip = () => {
    tip.textContent = named ? named.textContent
      : !office.open ? tr('Touchez pour explorer', 'Tap to explore')
      : !room ? tr('Choisissez une section', 'Choose a section')
      : matchMedia('(pointer: fine)').matches ? tr('Glissez ou ← → pour tourner, touchez un objet', 'Drag or ← → to turn, tap an object')
      : tr('Glissez pour tourner, touchez un objet', 'Drag to turn, tap an object');
  };
  const nameSpot = spot => { named = spot; room?.light(spot ? spot.dataset.spot : null); syncTip(); };
  function syncRoom() {
    room?.set({ still: paused, wide: office.open, shown: office.open || !$('dialog[open]') });
    syncTip();
  }
  const openOffice = () => {
    if ($('dialog[open]')) return;
    $('.bureau-stage', office).prepend(stage);
    office.showModal();
    document.body.classList.add('dialog-open');
    syncRoom();
  };
  officeButton.addEventListener('click', openOffice);
  stage.addEventListener('click', () => { if (!office.open) openOffice(); });
  $('.bureau-close', office).addEventListener('click', () => office.close());
  office.addEventListener('close', () => {
    card.append(stage);
    document.body.classList.toggle('dialog-open', Boolean($('dialog[open]'))); // le guide de Kira a pu prendre la suite
    if (!leaving) officeButton.focus({ preventScroll: true });
    leaving = false; named = null;
    syncRoom();
  });
  spots.forEach(spot => {
    ['pointerenter', 'focus'].forEach(type => spot.addEventListener(type, () => nameSpot(spot)));
    ['pointerleave', 'blur'].forEach(type => spot.addEventListener(type, () => nameSpot(null)));
    spot.addEventListener('click', event => {
      leaving = true;
      office.close();
      if (!spot.hash) return; // Kira : chatbot.js ouvre le guide
      event.preventDefault();
      const section = $(spot.hash), heading = $('h1, h2', section);
      document.body.classList.remove('dialog-open');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      section.scrollIntoView({ behavior: paused ? 'instant' : 'smooth' });
    });
  });
  // Tourner et zoomer sans la souris
  const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1], '+': 1, '=': 1, '-': -1 };
  office.addEventListener('keydown', event => {
    const move = KEYS[event.key];
    if (!room || !move || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    if (Array.isArray(move)) room.turn(...move); else room.zoom(move);
  });
  $$('[data-zoom]', office).forEach(button => button.addEventListener('click', () => room?.zoom(Number(button.dataset.zoom))));
  $('.bureau-stage', office).addEventListener('wheel', event => {
    if (!room || event.ctrlKey) return;
    event.preventDefault();
    room.wheel(event);
  }, { passive: false });
  officeButton.hidden = false;
  addEventListener('load', () => {
    if (saveData()) return;
    whenIdle(async () => {
      if (!roomCanvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'low-power' })) return;
      try {
        await Promise.all([loadScript('o3d.js?v=nuit-1'), loadScript('bureau.js?v=nuit-1')]);
      } catch { return; } // script non reçu : l'image reste
      window.bureau3d(roomCanvas, {
        ready(api) { room = api; stage.classList.add('ready'); syncRoom(); },
        // Erreur ou contexte perdu : retour à l'image
        fail() { room = null; stage.classList.remove('ready'); syncTip(); },
        point(id) { named = spots.find(spot => spot.dataset.spot === id) || null; syncTip(); },
        choose(id) { spots.find(spot => spot.dataset.spot === id).click(); }
      });
    });
  });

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
  function syncSolid() {
    if (inSolid) solid.play(!calm() && !$('dialog[open]'));
    else if (solid) showSolid();
    else askSolid();
  }
  function askSolid() {
    if (asked || calm() || saveData() || document.readyState !== 'complete') return;
    asked = true;
    whenIdle(() => {
      if (calm()) { asked = false; return; } // redemandée à la reprise
      const canvas = document.createElement('canvas');
      canvas.className = 'kira-canvas'; canvas.setAttribute('aria-hidden', 'true');
      if (!canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' })) return;
      loadScript('kira3d.js?v=nuit-1').then(() => {
        body.append(canvas);
        window.kira3d(canvas, {
          ready(api) { solid = api; showSolid(); },
          // Contexte perdu, erreur ou appareil trop lent : retour au dessin
          fail() { solid = null; inSolid = false; kira.classList.remove('solid'); canvas.remove(); }
        });
      }, () => { /* script non reçu : le dessin reste */ });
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
  new MutationObserver(() => { if ($('dialog[open]')) endSpeech(); syncRoom(); syncSolid(); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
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
  syncMotion();
})();
