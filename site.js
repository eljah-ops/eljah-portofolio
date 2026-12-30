/* Comportements du site : langue, thème, menu, projets, navigation rapide.
   Le français vit dans index.html ; seul l'anglais est listé ici. */
(() => {
  const EN = {
    "agent.cherif": "Orchestrator",
    "agent.ibrahima": "Development",
    "agent.me": "Assigns and approves",
    "agent.qa": "Verification",
    "agent.sofia": "Design",
    "ai.h1": "Useful automation",
    "ai.h2": "AI with direction",
    "ai.h3": "Controlled environments",
    "ai.intro": "I combine development, AI tools and automation to turn repetitive tasks into useful processes. My role: define the need, connect the tools and check the result.",
    "ai.p1": "Connect steps, coordinate tools and reduce repetitive manual work.",
    "ai.p2": "Break down a goal, give assistants context and review their outputs.",
    "ai.p3": "I use Docker for containerized services, alongside Git and Linux.",
    "ai.s1": "Design",
    "ai.s2": "Orchestrate",
    "ai.s3": "Run",
    "demo.title": "One mission, from Telegram to pull request",
    "demo.text": "A scripted example, true to how my team of agents really works.",
    "demo.skip": "Skip the demo",
    "demo.trigger": "Trigger",
    "demo.github": "GitHub",
    "demo.c1": "I send the mission from Telegram, in writing or by voice.",
    "demo.c2": "Cherif splits the mission and decides who does what.",
    "demo.c3": "Sofia designs while Ibrahima codes on an isolated branch.",
    "demo.c4": "Cherif QA tests independently and finds a defect.",
    "demo.c5": "The work goes back to Ibrahima, who fixes it.",
    "demo.c6": "Cherif QA tests again: this time it is approved.",
    "demo.c7": "A pull request opens, ready for review.",
    "demo.c8": "I review and decide. No agent ever merges for me.",
    "ai.title": "I don’t just use AI. I orchestrate it.",
    "cert.cybersecurity": "Introduction to Cybersecurity",
    "cert.learning": "Learn how to learn",
    "cert.linux": "Administer a Linux system",
    "cert.monitoring": "Set up an information monitoring system",
    "cert.windows": "Get started with Windows Server",
    "contact.call": "Call",
    "contact.city": "Dakar, Senegal",
    "contact.languages": "Wolof, French, English",
    "contact.lede": "Looking for a developer for your team or an application for your business? Based in <strong>Dakar</strong>, I am open to internships, apprenticeships and freelance work in Senegal or remotely. Let’s discuss your needs.",
    "contact.location": "Location",
    "contact.looking": "Looking for",
    "contact.opportunity": "Remote / Freelance / Internship",
    "contact.phone": "Phone",
    "contact.school": "School",
    "contact.title": "A project or an opportunity?",
    "contact.write": "Let’s talk by email",
    "copy.email": "Copy",
    "date.april6": "OpenClassrooms · April 6",
    "date.april8": "OpenClassrooms · April 8",
    "date.ciscoSeptember12": "Cisco Networking Academy · September 12",
    "date.september14": "OpenClassrooms · September 14",
    "date.september3": "OpenClassrooms · September 3",
    "faq.a1": "Showcase sites, simple web apps, setup and hardening of small networks (Cisco, Wi‑Fi, workstations), as well as troubleshooting and maintenance.",
    "faq.a2": "Web development can be done entirely remotely. For network administration (wiring, on-site setup, equipment), I prefer interventions in Dakar and its surroundings.",
    "faq.a3": "It depends on the size of the project: a simple showcase site can take 1 to 2 weeks, while a more complex project or network mission is estimated after analyzing the need.",
    "faq.a4": "Needs analysis, design (Figma mockups and technical architecture), development, testing, then deployment and follow-up.",
    "faq.a5": "They vary according to the type and size of the project. Contact me with a brief description of your need and I will send you a tailored quote.",
    "faq.q1": "What types of projects can you handle?",
    "faq.q2": "Do you work remotely or only in Dakar?",
    "faq.q3": "What are your usual timelines?",
    "faq.q4": "How does a project with you work?",
    "faq.q5": "What are your rates?",
    "faq.title": "Straight to the essentials",
    "filter.ai": "AI",
    "filter.all": "All projects",
    "filter.web": "Web development",
    "hero.cv": "Download the resume",
    "hero.lede": "I design web applications and teams of AI agents that take over repetitive tasks. I also run networks and keep them secure.",
    "hero.line": "I orchestrate AI, from code to network",
    "hero.role": "Full Stack developer and network administrator, in Dakar",
    "hero.tagline": "Open to internships, apprenticeships and freelance work, in Dakar or remotely.",
    "interactive.empty": "No results. Try “projects”, “contact” or “theme”.",
    "interactive.explore": "Explore my projects",
    "interactive.keys": "↑ ↓ to browse · Enter to open · Escape to close",
    "interactive.navigate": "Quick navigation",
    "interactive.next": "Next project",
    "interactive.previous": "Previous project",
    "interactive.reset": "Show all",
    "interactive.search": "Find a section, a project or an action",
    "language.english": "English",
    "language.french": "French",
    "languages.english": "Intermediate — B1",
    "languages.french": "Fluent",
    "languages.wolof": "Mother tongue",
    "life.anime.text": "I enjoy watching anime, including Naruto.",
    "life.anime.title": "Anime",
    "life.basketball.text": "Basketball is another of my interests.",
    "life.basketball.title": "Basketball",
    "life.football.text": "Football is one of the sports I enjoy.",
    "life.football.title": "Football",
    "life.gaming.text": "I also enjoy spending time playing video games.",
    "life.gaming.title": "Gaming",
    "life.title": "Life outside the terminal",
    "nav.contact": "Contact",
    "nav.cv": "View resume",
    "nav.menu": "Menu",
    "nav.path": "Background",
    "nav.profile": "About",
    "nav.projects": "Projects",
    "nav.skills": "Skills",
    "nav.skip": "Skip to content",
    "notes.role1": "Trainer — GoMyCode",
    "notes.role2": "Mentor & project lead — ESTM / Teranga-Dev",
    "notes.text1": "« He is a student with great potential and is highly motivated to learn and create quality projects. He is capable of working in a team and adapting to different situations. »",
    "notes.text2": "« He is a student with great potential and is highly motivated to learn and create quality projects. »",
    "journey.title": "My journey",
    "journey.techlab.when": "Since December 2026",
    "journey.techlab.role": "Head of the Workshops, Mentoring and Projects division",
    "journey.estm.when": "Since 2025",
    "journey.bt.when": "Previous training",
    "journey.bt.role": "Technician’s Diploma in Electrical Engineering",
    "journey.estm.role": "Student in Software Engineering and Network Administration",
    "office.title": "Explore my office",
    "office.profile": "Elijah → About",
    "office.projects": "Screens → Projects",
    "office.agents": "Board → Agent team",
    "office.skills": "Network rack → Skills",
    "office.path": "Certificates → Background",
    "office.contact": "Phone → Contact",
    "office.kira": "Kira → Ask a question",
    "parcours.credly": "View my Credly profile ↗",
    "parcours.label": "Certifications and training. Underlined titles open the certificate.",
    "parcours.title": "Keep learning",
    "preview.close": "Close",
    "profile.p1": "Student in <strong>Software Engineering and Network Administration at ESTM</strong>, I design modern, secure, and high-performing web applications while managing reliable network infrastructures.",
    "profile.p2": "Comfortable with <strong>Linux</strong> environments and <strong>Cisco</strong> architectures, I gladly integrate automation tools and SQL databases into my projects. I am open to remote collaborations, freelance work, internships and apprenticeships.",
    "profile.title": "I like understanding a system end to end.",
    "projects.adminSite": "Visit website · admin access ↗",
    "projects.badgeBuilding": "In progress",
    "projects.case": "Read the case study",
    "projects.code": "View the code ↗",
    "projects.demo": "See the demo",
    "projects.empty": "No featured project matches this filter.",
    "projects.follow": "Coming soon",
    "projects.lede": "AI agents, a smart contract, school management: for each project, what it does, my role and its real status.",
    "projects.online": "Online",
    "projects.p1": "Medical booking project: appointments, patient area, and administration.",
    "projects.p2": "Create and export a resume as a PDF, without signing up.",
    "projects.p3": "School voting with authentication and real-time results.",
    "projects.p4": "School management application: enrollment, cash payments, receipts, and outstanding balances.",
    "projects.p5": "Online calculator with calculation history and keyboard input.",
    "projects.pAgents": "Four AI agents that share a mission, from scoping to verification. I talk to them on Telegram, in writing or by voice, and follow them in a web cockpit.",
    "projects.pCercle": "A savings circle without a treasurer: a smart contract holds the funds, applies the rules and covers missed payments. Hackathon prototype on the Stellar test network, not audited.",
    "projects.pEcole": "The school’s public website: teaching, cycles, fees, gallery, enrolment and directions.",
    "projects.pFace": "Webcam face recognition that runs entirely locally: enrolment, training, then confirmation over several frames. A prototype, not an access control.",
    "projects.pMoyenne": "Average out of 20 with coefficients, online or offline. The maths runs on integers to avoid rounding errors.",
    "projects.private": "In use, private repository",
    "projects.prototype": "Prototype",
    "projects.role1": "Interface design",
    "projects.role2": "Web development · resume creation and PDF export",
    "projects.role3": "Web development · school elections",
    "projects.role4": "Full-stack development · single administrator account",
    "projects.role5": "Web development · interactive calculator",
    "projects.roleAgents": "Runtime development · agent profiles from a shared catalogue",
    "projects.roleCercle": "Soroban contract and installable web interface",
    "projects.roleEcole": "Web development · automated deployment",
    "projects.roleFace": "Computer vision · test bench",
    "projects.roleMoyenne": "Web development · tested function",
    "projects.site": "Visit website ↗",
    "projects.t1": "MediRDV",
    "projects.t2": "Sama CV",
    "projects.t3": "VoteNow — ISI",
    "projects.t5": "Calculator",
    "projects.tAgents": "Artist agent team",
    "projects.tEcole": "Al Hidaya school website",
    "projects.tMoyenne": "Weighted average calculator",
    "projects.testnet": "Live on testnet",
    "projects.title": "Real work, ready to explore",
    "scroll.aria": "Back to top",
    "section.languages": "Languages",
    "section.notes": "Recommendations",
    "skill.ai": "AI orchestration",
    "skill.algorithm": "Algorithms",
    "skill.automation": "Automation",
    "skill.model": "Data modeling",
    "skill.security": "Network security",
    "skills.adaptability": "Adaptability",
    "skills.curiosity": "Curiosity",
    "skills.g1": "Development",
    "skills.g2": "Data",
    "skills.g3": "Systems, networks and security",
    "skills.g4": "AI and design",
    "skills.learning": "Eagerness to learn",
    "skills.lede": "The number next to a logo is how many of my projects use it. Tap it to see them.",
    "skills.soft": "Soft skills",
    "skills.teamwork": "Teamwork",
    "skills.title": "What I bring"
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const english = () => root.lang === 'en';
  const tr = (fr, en) => english() ? en : fr;
  const scrollMode = () => reduced.matches ? 'instant' : 'smooth';
  const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch { /* stockage bloqué */ } };

  /* Thème */
  const themeToggle = $('#theme-toggle');
  const isDark = () => root.dataset.theme === 'dark';
  const refreshTheme = () => {
    $('meta[name="theme-color"]').content = isDark() ? '#0e1526' : '#f6f9ff';
    $('span', themeToggle).textContent = isDark() ? tr('Jour', 'Light') : tr('Nuit', 'Dark');
    themeToggle.setAttribute('aria-label', isDark() ? tr('Jour : activer le thème clair', 'Light: use light theme') : tr('Nuit : activer le thème sombre', 'Dark: use dark theme'));
  };
  themeToggle.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    save('portfolio-theme', root.dataset.theme);
    refreshTheme();
  });

  /* Langue */
  const texts = $$('[data-i18n]').map(el => ({ el, key: el.dataset.i18n, fr: el.innerHTML }));
  const labels = $$('[data-en-label]').map(el => ({ el, fr: el.getAttribute('aria-label') }));
  const images = $$('img[data-en-alt]').map(el => ({ el, fr: el.alt }));
  const metas = $$('meta[name="description"], meta[property="og:title"], meta[property="og:description"], meta[name="twitter:title"], meta[name="twitter:description"]').map(el => ({ el, fr: el.content }));
  const titleFr = document.title;
  const titleEn = 'Elijah Ismael Diallo — Full Stack & AI developer in Dakar';
  const descriptionEn = 'Full Stack developer and network administrator in Dakar. A team of AI agents, web applications, a smart contract: projects, code and background.';
  const setLanguage = lang => {
    root.lang = lang;
    texts.forEach(({ el, key, fr }) => { el.innerHTML = lang === 'en' ? EN[key] ?? fr : fr; });
    labels.forEach(({ el, fr }) => el.setAttribute('aria-label', lang === 'en' ? el.dataset.enLabel : fr));
    images.forEach(({ el, fr }) => { el.alt = lang === 'en' ? el.dataset.enAlt : fr; });
    document.title = lang === 'en' ? titleEn : titleFr;
    metas.forEach(({ el, fr }) => {
      const isTitle = (el.getAttribute('property') || el.name).endsWith('title');
      el.content = lang === 'en' ? (isTitle ? titleEn : descriptionEn) : fr;
    });
    $('meta[property="og:locale"]').content = lang === 'en' ? 'en_US' : 'fr_FR';
    $$('.lang-toggle button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
    refreshTheme();
    document.dispatchEvent(new Event('portfolio-language'));
  };
  $$('.lang-toggle button').forEach(button => button.addEventListener('click', () => {
    save('portfolio-language', button.dataset.lang);
    setLanguage(button.dataset.lang);
  }));

  /* Menu mobile et section courante */
  const menu = $('#side-nav');
  const menuToggle = $('#mobile-nav-toggle');
  menuToggle.hidden = false;
  root.classList.add('js');
  const setMenu = open => {
    menu.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  };
  menuToggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.classList.contains('open')) return;
    setMenu(false);
    menuToggle.focus();
  });
  document.addEventListener('pointerdown', event => { if (!event.target.closest('.topbar')) setMenu(false); });
  // Au clavier, quitter le menu et son bouton le referme ; un clic sans cible focalisable ne compte pas
  [menuToggle, menu].forEach(el => el.addEventListener('focusout', ({ relatedTarget: next }) => {
    if (next && next !== menuToggle && !menu.contains(next) && !next.closest('dialog')) setMenu(false);
  }));
  // Repère glissant : il suit la section lue, ou le lien survolé
  const ink = $('.nav-ink', menu);
  const moveInk = link => {
    const target = link || $('[aria-current]', menu);
    ink.classList.toggle('on', Boolean(target));
    if (!target) return;
    ink.style.width = `${target.offsetWidth}px`;
    ink.style.transform = `translateX(${target.offsetLeft}px)`;
  };
  $$('.nav-link').forEach(link => {
    link.addEventListener('pointerenter', () => moveInk(link));
    link.addEventListener('focus', () => moveInk(link));
    link.addEventListener('blur', () => moveInk());
  });
  menu.addEventListener('pointerleave', () => moveInk());
  new ResizeObserver(() => moveInk()).observe(menu);
  const spy = new IntersectionObserver(entries => entries.forEach(entry => {
    const link = $(`.nav-link[data-target="${entry.target.id}"]`);
    if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
    moveInk();
  }), { rootMargin: '-45% 0px -54% 0px' });
  $$('.nav-link').forEach(link => spy.observe(document.getElementById(link.dataset.target)));

  /* Filtres de projets */
  const cards = $$('.proj-card');
  const grid = $('.proj-grid');
  const canonical = value => value.trim().toLowerCase().replace(/^html5$/, 'html').replace(/^css3$/, 'css');
  const more = $('#project-more');
  let category = 'all', tech = null, expanded = false;
  const renderFilter = () => {
    cards.forEach(card => {
      const inCategory = category === 'all' || card.dataset.category.split(' ').includes(category);
      card.hidden = !inCategory || Boolean(tech) && !$$('.proj-tags span', card).some(tag => canonical(tag.textContent) === tech.dataset.projectTech);
    });
    const filtered = category !== 'all' || Boolean(tech);
    const total = cards.filter(card => !card.hidden).length;
    // Sans filtre, les projets secondaires restent repliés
    const extra = cards.filter(card => card.classList.contains('row'));
    if (!filtered && !expanded) extra.forEach(card => { card.hidden = true; });
    more.hidden = filtered;
    more.setAttribute('aria-expanded', String(expanded));
    more.textContent = expanded ? tr('Voir moins de projets', 'Show fewer projects') : tr(`Voir les ${extra.length} autres projets`, `Show the ${extra.length} other projects`);
    grid.classList.toggle('filtered', filtered);
    $$('[data-filter]').forEach(button => button.setAttribute('aria-pressed', String(!tech && button.dataset.filter === category)));
    $('#project-count').textContent = `${total} ${tr('projet', 'project')}${total > 1 ? 's' : ''}${tech ? ` · ${tech.textContent}` : ''}`;
    $('#project-reset').hidden = !filtered;
    $('#project-empty').hidden = total !== 0;
  };
  const setFilter = (nextCategory, nextTech = null) => { category = nextCategory; tech = nextTech; renderFilter(); };
  $$('[data-filter]').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
  $('#project-reset').addEventListener('click', () => { setFilter('all'); $('[data-filter="all"]').focus({ preventScroll: true }); });
  more.addEventListener('click', () => {
    expanded = !expanded;
    renderFilter();
    if (!expanded) return;
    const first = cards.find(card => card.classList.contains('row'));
    first.tabIndex = -1;
    first.focus({ preventScroll: true });
  });
  document.addEventListener('portfolio-show-project', () => { expanded = true; setFilter('all'); });
  const goTo = id => {
    const section = document.getElementById(id);
    const heading = $('h1, h2', section);
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    section.scrollIntoView({ behavior: scrollMode(), block: 'start' });
  };
  $$('[data-project-tech]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    setFilter('all', link);
    goTo('projets');
  }));

  /* Boîtes de dialogue */
  const preview = $('#project-preview');
  const quickNav = $('#quick-nav');
  const syncScroll = () => document.body.classList.toggle('dialog-open', preview.open || quickNav.open);
  [preview, quickNav].forEach(dialog => {
    dialog.addEventListener('close', syncScroll);
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });

  /* Galerie : reprend le contenu déjà traduit des fiches */
  let current, gallery = [], opener;
  const renderPreview = () => {
    const source = $('.proj-preview img', current);
    const image = $('#preview-image');
    image.src = source.dataset.full;
    image.alt = source.alt;
    image.width = source.getAttribute('width');
    image.height = source.getAttribute('height');
    $('#preview-title').textContent = $('h3', current).textContent;
    $('#preview-description').textContent = $('p:not(.project-role)', current).textContent;
    $('#preview-role').textContent = $('.project-role', current).textContent;
    const badge = $('.proj-badge', current);
    $('#preview-status').textContent = badge.textContent;
    $('#preview-status').className = badge.className;
    $('#preview-tags').replaceChildren(...$$('.proj-tags span', current).map(tag => tag.cloneNode(true)));
    const link = $('.project-link', current);
    const visit = $('#preview-visit');
    visit.hidden = !link;
    visit.textContent = link ? link.textContent : '';
    if (link) visit.href = link.href; else visit.removeAttribute('href');
    $('#preview-position').textContent = tr(`Projet ${gallery.indexOf(current) + 1} sur ${gallery.length}`, `Project ${gallery.indexOf(current) + 1} of ${gallery.length}`);
    $('#preview-prev').disabled = $('#preview-next').disabled = gallery.length < 2;
  };
  const openProject = (card, source) => {
    if (!$('.proj-preview', card)) { // projet sans capture : on montre sa fiche
      expanded = true;
      setFilter('all');
      card.tabIndex = -1;
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: 'center', behavior: scrollMode() });
      return;
    }
    gallery = cards.filter(item => $('.proj-preview', item) && (!item.hidden || card.hidden));
    current = card;
    opener = source;
    renderPreview();
    preview.showModal();
    syncScroll();
  };
  const step = direction => {
    if (gallery.length < 2) return;
    current = gallery[(gallery.indexOf(current) + direction + gallery.length) % gallery.length];
    renderPreview();
  };
  cards.forEach(card => { const button = $('.proj-preview', card); button?.addEventListener('click', () => openProject(card, button)); });
  $('#preview-close').addEventListener('click', () => preview.close());
  $('#preview-prev').addEventListener('click', () => step(-1));
  $('#preview-next').addEventListener('click', () => step(1));
  preview.addEventListener('close', () => opener?.focus({ preventScroll: true }));
  preview.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });
  let touch;
  const visual = $('.preview-visual');
  visual.addEventListener('touchstart', event => { touch = event.touches.length === 1 ? event.touches[0] : null; }, { passive: true });
  visual.addEventListener('touchend', event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX, dy = event.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* Navigation rapide (Ctrl / ⌘ K) */
  const search = $('#quick-nav-search');
  const results = $('#quick-nav-results');
  const launcher = $('#quick-nav-open');
  const plain = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').toLowerCase().trim();
  const commands = () => [
    ...$$('.nav-link').map(link => ({ label: link.textContent, kind: 'Section', words: link.dataset.target, run: () => goTo(link.dataset.target) })),
    ...cards.map(card => ({ label: $('h3', card).textContent, kind: tr('Projet', 'Project'), words: `${card.textContent} ${card.dataset.aliases || ''}`, run: () => openProject(card, launcher) })),
    { label: isDark() ? tr('Activer le thème clair', 'Use light theme') : tr('Activer le thème sombre', 'Use dark theme'), kind: 'Action', words: 'theme nuit jour dark light', run: () => themeToggle.click() },
    { label: tr('Switch to English', 'Passer en français'), kind: 'Action', words: 'langue language anglais francais english french', run: () => $(`[data-lang="${tr('en', 'fr')}"]`).click() }
  ];
  const renderCommands = () => {
    const query = plain(search.value);
    const matches = commands().filter(item => plain(`${item.label} ${item.kind} ${item.words}`).includes(query));
    results.replaceChildren(...matches.map(item => {
      const li = document.createElement('li'), button = document.createElement('button'), kind = document.createElement('small');
      button.type = 'button';
      kind.textContent = item.kind;
      button.append(item.label, kind);
      button.addEventListener('click', () => { quickNav.close(); requestAnimationFrame(item.run); });
      li.append(button);
      return li;
    }));
    $('#quick-nav-empty').hidden = matches.length > 0;
    $('#quick-nav-count').textContent = `${matches.length} ${tr('résultats', 'results')}`;
  };
  const openQuickNav = () => {
    if (document.querySelector('dialog[open]')) return;
    search.value = '';
    renderCommands();
    quickNav.showModal();
    syncScroll();
  };
  const apple = /Mac|iPhone|iPad/.test(navigator.platform);
  launcher.hidden = false;
  $('kbd', launcher).textContent = apple ? '⌘ K' : 'Ctrl K';
  launcher.setAttribute('aria-keyshortcuts', apple ? 'Meta+K' : 'Control+K');
  launcher.addEventListener('click', openQuickNav);
  $('#quick-nav-close').addEventListener('click', () => quickNav.close());
  search.addEventListener('input', renderCommands);
  quickNav.addEventListener('keydown', event => {
    if (event.isComposing) return;
    const buttons = $$('button', results);
    if (!buttons.length) return;
    const index = buttons.indexOf(document.activeElement);
    if (event.key === 'ArrowDown') { event.preventDefault(); buttons[(index + 1) % buttons.length].focus(); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); buttons[index <= 0 ? buttons.length - 1 : index - 1].focus(); }
    else if (event.key === 'Enter' && event.target === search) { event.preventDefault(); buttons[0].click(); }
  });
  document.addEventListener('keydown', event => {
    if (event.isComposing || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
    event.preventDefault();
    if (quickNav.open) quickNav.close(); else openQuickNav();
  });

  /* Copie de l'adresse */
  $$('.copy-email').forEach(button => {
    let timer;
    button.setAttribute('aria-live', 'polite');
    button.addEventListener('click', async () => {
      clearTimeout(timer);
      const address = button.previousElementSibling;
      try {
        await navigator.clipboard.writeText(address.textContent);
        button.textContent = tr('Copié ✓', 'Copied ✓');
      } catch {
        getSelection().selectAllChildren(address);
        button.textContent = tr('Sélectionné', 'Selected');
      }
      timer = setTimeout(() => { button.textContent = tr('Copier', 'Copy'); }, 2500);
    });
  });

  document.addEventListener('portfolio-language', () => {
    renderFilter();
    cards.forEach(card => $('.proj-preview', card)?.setAttribute('aria-label', `${tr('Agrandir', 'Enlarge')} ${$('h3', card).textContent}`));
    $$('[data-project-tech]').forEach(link => {
      const used = cards.filter(card => $$('.proj-tags span', card).some(tag => canonical(tag.textContent) === link.dataset.projectTech)).length;
      const count = `${used} ${tr('projet', 'project')}${used > 1 ? 's' : ''}`;
      link.dataset.count = count;
      link.setAttribute('aria-label', `${link.textContent} ${count}${tr(' : voir les projets', ': view projects')}`);
    });
    moveInk();
  });
  if (cards.some(card => card.classList.contains('row') && `#${card.id}` === location.hash)) expanded = true;
  setLanguage(read('portfolio-language') === 'en' ? 'en' : 'fr');
})();
