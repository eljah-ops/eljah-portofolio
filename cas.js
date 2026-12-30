/* Étude de cas : langue, thème et cycle pas à pas. Le français vit dans la page, l'anglais dans data-en. */
(() => {
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch { /* stockage bloqué */ } };
  const tr = (fr, en) => root.lang === 'en' ? en : fr;
  root.classList.add('js');
  $('.prefs').hidden = false;

  const theme = $('#theme-toggle');
  const dark = () => root.dataset.theme === 'dark';
  const refreshTheme = () => {
    $('meta[name="theme-color"]').content = dark() ? '#0e1526' : '#f6f9ff';
    $('#theme-toggle span').textContent = dark() ? tr('Jour', 'Light') : tr('Nuit', 'Dark');
    theme.setAttribute('aria-label', dark() ? tr('Jour : activer le thème clair', 'Light: use light theme') : tr('Nuit : activer le thème sombre', 'Dark: use dark theme'));
  };
  theme.addEventListener('click', () => { root.dataset.theme = dark() ? 'light' : 'dark'; save('portfolio-theme', root.dataset.theme); refreshTheme(); });

  /* Pause du fond animé : même réglage que sur l'accueil, gardé pour la visite */
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motion = $('[data-motion-toggle]');
  let paused = reduced.matches;
  try { paused = paused || sessionStorage.getItem('motion') === 'off'; } catch { /* stockage bloqué */ }
  const syncMotion = () => {
    root.classList.toggle('still', paused);
    motion.textContent = paused ? tr('Animer le fond', 'Play motion') : tr('Mettre en pause', 'Pause motion');
  };
  motion.addEventListener('click', () => {
    paused = !paused;
    try { sessionStorage.setItem('motion', paused ? 'off' : 'on'); } catch { /* stockage bloqué */ }
    syncMotion();
  });
  reduced.addEventListener('change', () => { paused = reduced.matches; syncMotion(); });
  motion.hidden = false;

  /* Cycle pas à pas */
  const ring = $('#ring'), steps = $$('.play-steps li'), previous = $('#play-prev'), next = $('#play-next');
  const STATES = [['a b c', ''], ['a b', 'late'], ['a b c', 'covered'], ['a b c', ''], ['', '']];
  let step = 0;
  const show = announce => {
    const [pay, fault] = STATES[step];
    ring.dataset.pay = pay; ring.dataset.fault = fault;
    steps.forEach((item, i) => item.classList.toggle('now', i === step));
    const sum = steps[step].dataset.sum;
    $('#ring-sum').textContent = tr(sum, sum.replace(',', '.'));
    $('#play-count').textContent = `${step + 1}/${steps.length}`;
    previous.disabled = step === 0;
    next.firstElementChild.textContent = step === steps.length - 1 ? tr('Recommencer', 'Start again') : tr('Étape suivante', 'Next step');
    if (announce) $('#play-live').textContent = [...steps[step].querySelectorAll('b, span')].map(el => el.textContent).join('. ');
  };
  next.addEventListener('click', () => { step = (step + 1) % steps.length; show(true); });
  previous.addEventListener('click', () => { step = Math.max(0, step - 1); if (step === 0) next.focus(); show(true); });
  $('.case-play').classList.add('playing');
  $('.play-nav').hidden = false;

  const texts = $$('[data-en]').map(el => ({ el, fr: el.innerHTML }));
  const labels = $$('[data-en-label]').map(el => ({ el, fr: el.getAttribute('aria-label') }));
  const titleFr = document.title;
  const setLanguage = lang => {
    root.lang = lang;
    texts.forEach(({ el, fr }) => { el.innerHTML = lang === 'en' ? el.dataset.en : fr; });
    labels.forEach(({ el, fr }) => el.setAttribute('aria-label', lang === 'en' ? el.dataset.enLabel : fr));
    document.title = lang === 'en' ? 'Cercle, a case study — Elijah Ismael Diallo' : titleFr;
    $$('.lang-toggle button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
    refreshTheme();
    syncMotion();
    show(false);
  };
  $$('.lang-toggle button').forEach(button => button.addEventListener('click', () => { save('portfolio-language', button.dataset.lang); setLanguage(button.dataset.lang); }));
  setLanguage(read('portfolio-language') === 'en' ? 'en' : 'fr');
})();
