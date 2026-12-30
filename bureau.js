/* Mon bureau en 3D : la pièce, les écrans, le personnage et l'exploration. S'appuie sur o3d.js.
   Chargé par motion.js une fois la page au repos ; l'image fixe reste la version de secours.
   La fenêtre, les liens vers les sections et les boutons sont dans index.html et motion.js. */
window.bureau3d = async (canvas, { ready, fail, point, choose }) => {
  const { Mat, Batch, unit, cross, assemble, box, cylinder, ball, cap, torus, quad } = window.O3D;
  const NIGHT = '#0e1526', SKY = '#38bdf8', ICE = '#7dd3fc', NEON = '#4fc9ff', INK = '#e2e8f0', GREY = '#94a3b8', GREEN = '#34d399', ORANGE = '#fb923c';

  /* ---------- Écrans, fenêtre et tableaux : dessinés une fois, dans une seule image ---------- */
  const SHEET = 1024;
  const zone = (x, y, w, h) => [x / SHEET, y / SHEET, w / SHEET, h / SHEET];
  const CODE = zone(0, 0, 512, 288), NETWORK = zone(512, 0, 512, 288), VIEW = zone(256, 288, 384, 288), MISSION = zone(0, 576, 640, 384);
  const certificate = i => zone(640 + i * 128, 288, 128, 176);

  function drawScreens() {
    const sheet = document.createElement('canvas');
    sheet.width = sheet.height = SHEET;
    const pen = sheet.getContext('2d');
    const font = (size, weight = 400) => { pen.font = `${weight} ${size}px "IBM Plex Mono",monospace`; };
    const fill = (color, x, y, w, h) => { pen.fillStyle = color; pen.fillRect(x, y, w, h); };
    const text = (words, color, x, y, align = 'left') => { pen.textAlign = align; pen.fillStyle = color; pen.fillText(words, x, y); };
    const disc = (color, x, y, r) => { pen.fillStyle = color; pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fill(); };
    const pill = (color, x, y, w, h, r) => { pen.fillStyle = color; pen.beginPath(); pen.roundRect(x, y, w, h, r); pen.fill(); };
    const line = (color, width, x1, y1, x2, y2) => { pen.strokeStyle = color; pen.lineWidth = width; pen.beginPath(); pen.moveTo(x1, y1); pen.lineTo(x2, y2); pen.stroke(); };
    const curve = (width, x1, y1, cx, cy, x2, y2) => { pen.lineWidth = width; pen.beginPath(); pen.moveTo(x1, y1); pen.quadraticCurveTo(cx, cy, x2, y2); pen.stroke(); };
    fill('#0b1326', 0, 0, SHEET, SHEET);

    // Écran de gauche : le code des agents
    fill('#101b34', 0, 0, 512, 288);
    fill('#17264a', 0, 0, 512, 30);
    ['#f87171', '#fbbf24', GREEN].forEach((color, i) => disc(color, 18 + i * 18, 15, 5));
    font(17);
    [['agents.py', ICE, 90, 21], ['async def', '#c4b5fd', 24, 62], ['mission(texte):', INK, 124, 62],
      ['plan = await cherif.decoupe(texte)', INK, 52, 90], ['page = await sofia.dessine(plan)', INK, 52, 118],
      ['code = await ibrahima.code(page)', INK, 52, 146], ['while not', '#c4b5fd', 52, 174], ['await qa.valide(code):', INK, 152, 174],
      ['code = await ibrahima.corrige()', INK, 80, 202], ['return', '#c4b5fd', 52, 230], ['pull_request(code)', SKY, 124, 230],
      ['# Elijah relit et décide', '#64748b', 52, 262]].forEach(words => text(...words));

    // Écran de droite : le plan du réseau
    fill('#0d1a33', 512, 0, 512, 288);
    const hosts = [[768, 60], [660, 140], [876, 140], [590, 225], [700, 225], [836, 225], [950, 225]];
    [[0, 1], [0, 2], [1, 2], [1, 3], [1, 4], [2, 5], [2, 6]].forEach(([a, b]) => line('#2f6ea8', 4, ...hosts[a], ...hosts[b]));
    hosts.forEach(([x, y], i) => pill(i === 0 ? ORANGE : i < 3 ? SKY : GREEN, x - 26, y - 17, 52, 34, 8));
    font(15, 600);
    [['FW', 768, 65], ['SW1', 660, 145], ['SW2', 876, 145]].forEach(([name, x, y]) => text(name, '#04121f', x, y, 'center'));
    text('VLAN 10 · 20 · 30', GREY, 528, 28);

    // Fenêtre : la nuit sur la corniche, avec le phare et un palmier
    const sky = pen.createLinearGradient(0, 288, 0, 576);
    [[0, '#0b1f4d'], [.62, '#2b5fa3'], [.63, '#12386e'], [1, '#0c2550']].forEach(([at, color]) => sky.addColorStop(at, color));
    fill(sky, 256, 288, 384, 288);
    for (let i = 0; i < 40; i++) fill('#fff', 256 + (i * 97) % 384, 292 + (i * 53) % 130, 2, 2);
    disc('#fff', 560, 345, 22);
    for (let i = 0; i < 9; i++) fill('#ffffff55', 536 + (i % 3) * 7, 474 + i * 9, 48 - (i % 4) * 9, 3);
    pen.fillStyle = '#07142c'; pen.beginPath(); pen.moveTo(256, 470); pen.quadraticCurveTo(330, 435, 440, 470); pen.fill();
    fill('#f1f5f9', 338, 428, 9, 26);
    fill('#fde68a', 339, 422, 7, 7);
    pen.strokeStyle = '#040c1c';
    curve(8, 300, 576, 306, 470, 288, 400);
    for (let k = 0; k < 7; k++) {
      const a = -2.9 + k * .45;
      curve(5, 288, 400, 288 + Math.cos(a) * 40, 392 + Math.sin(a) * 40, 288 + Math.cos(a) * 66, 412 + Math.sin(a) * 34);
    }

    // Attestations
    ['Linux', 'Cisco', 'Sécurité'].forEach((name, i) => {
      const x = 640 + i * 128;
      fill('#e8eef8', x, 288, 128, 176);
      pen.strokeStyle = '#2f6ea8'; pen.lineWidth = 3; pen.strokeRect(x + 9, 297, 110, 158);
      font(18, 600); text(name, NIGHT, x + 64, 350, 'center');
      [370, 382, 394].forEach((y, k) => fill(GREY, x + 28 + k * 6, y, 72 - k * 12, 3));
      disc(i ? SKY : ORANGE, x + 64, 424, 13);
    });

    // Tableau : le trajet d'une mission entre les agents
    fill('#e9f0fb', 0, 576, 640, 384);
    [[150, 742, 188, 742], [292, 725, 338, 665], [292, 755, 330, 815], [430, 660, 498, 715], [472, 815, 510, 765]].forEach(ends => line(NIGHT, 4, ...ends));
    font(24, 600);
    [['Telegram', SKY, 24, 730], ['Cherif', SKY, 190, 730], ['Sofia', '#f472b6', 340, 640], ['Ibrahima', '#818cf8', 330, 820], ['QA', '#fbbf24', 500, 730]].forEach(([name, color, x, y]) => {
      pill(color, x, y - 12, pen.measureText(name).width + 22, 48, 10);
      text(name, '#06121f', x + 11, y + 20);
    });
    font(26, 600);
    text('Une mission, du message à la PR', NIGHT, 24, 612);
    text('PR prête ✓', '#16a34a', 440, 925);
    return sheet;
  }

  /* ---------- La pièce, en mètres : x vers la droite, y vers le haut, z vers le visiteur ---------- */
  const SIDE = 2.75, BACK = -2.15, FRONT = 2.1; // mur de gauche à -SIDE, mur du fond, bord avant
  const WOOD = '#8a5d3b', METAL = '#26324d', LEGS = Math.PI * 2 / 5;
  const ME = { x: 1.02, z: -.05, width: 1.03, ratio: 1280 / 720 }; // place et taille du personnage

  // Rend la main au navigateur entre deux étapes : la page reste fluide pendant la préparation
  const breathe = () => new Promise(resolve => setTimeout(resolve));

  async function build(engine) {
    const items = {};
    // Un lot par objet cliquable : même nom que data-spot dans index.html
    const lot = async (name, fill) => {
      await breathe();
      const batch = new Batch();
      fill(batch);
      items[name] = Object.assign(engine.upload(batch), { name });
    };
    const deep = (BACK + FRONT) / 2, depth = FRONT - BACK;

    await lot('piece', b => {
      // Sol, murs, quadrillage et néons
      b.add(box(SIDE * 2, .08, depth, .02), { at: [0, -.04, deep], color: '#222b47', rough: .5 });
      b.add(box(SIDE * 2, 2.85, .08), { at: [0, 1.42, BACK - .04], color: '#263050', rough: .9 });
      b.add(box(.08, 2.85, depth), { at: [-SIDE - .04, 1.42, deep], color: '#232c4a', rough: .9 });
      const grid = { color: '#2a4776', glow: .6 }, neon = { color: NEON, glow: 1.5 };
      for (let i = -5; i <= 5; i++) b.add(box(.007, .004, depth, .001), { at: [i * .5, .002, deep], ...grid });
      for (let i = 0; i < 9; i++) b.add(box(SIDE * 2, .004, .007, .001), { at: [0, .002, BACK + .15 + i * .5], ...grid });
      b.add(box(SIDE * 2, .022, .022), { at: [0, .02, BACK + .02], ...neon }).add(box(.022, .022, depth), { at: [-SIDE + .02, .02, deep], ...neon });
      b.add(box(SIDE * 2, .02, .02), { at: [0, 2.72, BACK + .02], ...neon }).add(box(.02, .02, depth), { at: [-SIDE + .02, 2.72, deep], ...neon });
      // Tapis cerclé de lumière, sous le personnage
      b.add(cylinder(.62, .014, .004, 48), { at: [ME.x, .008, ME.z], color: '#2a3a63', rough: .95 });
      b.add(torus(.62, .011, 56, 8), { at: [ME.x, .018, ME.z], ...neon });
      // Plante
      b.add(cylinder(.13, .26, .01, 28, .17), { at: [2.3, .13, -1.72], color: '#d7dfec', rough: .5 });
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4, lean = .35 + (i % 4) * .2, reach = .13 * (1 + lean);
        b.add(ball(.5, 12), { at: [2.3 + Math.cos(a) * reach, .42 + (i % 5) * .11, -1.72 + Math.sin(a) * reach], scale: [.13, .34, .045], ry: -a, rz: -lean, color: i % 3 ? '#1f7a54' : '#2a9a68' });
      }
      // Chaise tournée : place(x, y, z) part de son centre
      const ry = .7, c = Math.cos(ry), s = Math.sin(ry), place = (x, y, z) => [-.62 + x * c + z * s, y, -.52 - x * s + z * c];
      b.add(box(.5, .09, .48, .04), { at: place(0, .48, 0), ry, color: '#38425f', rough: .8 });
      b.add(box(.46, .62, .07, .035), { at: place(0, .9, .24), ry, rx: .12, color: '#38425f', rough: .8 });
      b.add(box(.2, .05, .02), { at: place(0, 1.1, .285), ry, color: SKY, glow: 1 });
      b.add(cylinder(.028, .38), { at: place(0, .27, 0), color: METAL, rough: .3 });
      for (let k = 0; k < 5; k++) {
        const a = k * LEGS;
        b.add(box(.3, .03, .045, .012), { at: place(Math.cos(a) * .15, .075, -Math.sin(a) * .15), ry: ry + a, color: METAL, rough: .3 });
        b.add(ball(.03, 12), { at: place(Math.cos(a) * .29, .032, -Math.sin(a) * .29), color: '#0c1428' });
      }
      for (const side of [-.28, .28]) {
        b.add(box(.05, .03, .28, .014), { at: place(side, .68, .03), ry, color: METAL });
        b.add(box(.03, .2, .04), { at: place(side, .58, .06), ry, color: METAL });
      }
      // Ballon de football : une boule et cinq taches qui suivent sa courbe
      b.add(ball(.115), { at: [-1.75, .115, .75], color: '#e8edf6', rough: .5 });
      for (const [a, up] of [[0, .9], [1.25, .3], [2.5, .3], [3.77, .3], [5.03, .3]]) {
        b.add(cap(.1156, .34), { at: [-1.75, .115, .75], rx: Math.PI / 2 - up, ry: Math.PI / 2 - a, color: '#101b34' });
      }
    });

    await lot('projets', b => { // la table et ses deux écrans
      const top = .74;
      b.add(box(2, .045, .76, .012), { at: [-.35, top, -1.68], color: WOOD, rough: .6 });
      for (const x of [-1.28, .58]) b.add(box(.05, top - .03, .66, .012), { at: [x, top / 2 - .015, -1.68], color: METAL, rough: .4 });
      b.add(box(1.8, .3, .03), { at: [-.35, .5, -1.98], color: METAL, rough: .5 });
      b.add(box(1.9, .012, .012), { at: [-.35, top - .03, -1.31], color: NEON, glow: 1.4 });
      const screen = (x, z, ry, uv) => {
        const c = Math.cos(ry), s = Math.sin(ry), place = (y, front) => [x + front * s, y, z + front * c], metal = { ry, color: METAL, rough: .3 };
        b.add(box(.76, .45, .03, .012), { at: place(1.14, 0), ry, color: '#0b1222', rough: .35 });
        b.add(quad(.725, .41), { at: place(1.142, .0165), ry, uv, glow: 1.12 });
        b.add(box(.05, .22, .03), { at: place(.86, -.03), ...metal }).add(box(.24, .014, .16, .006), { at: place(.772, -.01), ...metal });
      };
      screen(-.82, -1.82, .2, CODE);
      screen(-.02, -1.83, -.16, NETWORK);
      // Clavier, quelques touches allumées
      b.add(box(.44, .018, .14, .007), { at: [-.62, .772, -1.5], color: '#1d2a4a', rough: .5 });
      for (let i = 0; i < 52; i++) {
        const lit = i % 17 === 0;
        b.add(box(.026, .009, .024, .004), { at: [-.815 + i % 13 * .0325, .784, -1.548 + Math.floor(i / 13) * .031], color: lit ? SKY : '#40557f', glow: lit ? .8 : 0 });
      }
      // Souris et tasse
      b.add(ball(.5, 16), { at: [-.3, .776, -1.49], scale: [.06, .034, .1], color: '#d5deee', rough: .4 });
      b.add(cylinder(.038, .09, .004, 24), { at: [.24, .81, -1.5], color: SKY, rough: .4 });
      b.add(torus(.026, .006, 18, 8), { at: [.284, .81, -1.5], rx: Math.PI / 2, color: SKY, rough: .4 });
    });

    await lot('competences', b => { // la baie réseau : huit serveurs, trois commutateurs
      const x = -2.2, z = -1.72;
      let led = 1;
      b.add(box(.7, 2, .74, .02), { at: [x, 1, z], color: '#0d1528', rough: .4 });
      b.add(box(.6, 1.88, .02, .004), { at: [x, 1, z + .365], color: '#060b17' });
      for (let unitIndex = 0; unitIndex < 11; unitIndex++) {
        const y = .17 + unitIndex * .165, isSwitch = unitIndex > 7;
        b.add(box(.57, .14, .03, .006), { at: [x, y, z + .378], color: isSwitch ? '#3a4868' : '#27314b', rough: .35 });
        if (isSwitch) {
          for (let k = 0; k < 12; k++) {
            b.add(box(.026, .022, .012, .002), { at: [x - .2 + k * .036, y - .018, z + .393], color: '#050912' });
            b.add(box(.014, .008, .01, .001), { at: [x - .2 + k * .036, y + .014, z + .394], color: k % 4 ? '#34e08a' : '#ffb454', glow: 1.6, blink: led++ });
          }
          continue;
        }
        for (let k = 0; k < 5; k++) b.add(box(.05, .075, .008, .002), { at: [x - .06 + k * .062, y, z + .394], color: '#0b1326' });
        for (let k = 0; k < 3; k++) b.add(ball(.0085, 8), { at: [x - .235 + k * .036, y, z + .396], color: k ? SKY : '#34e08a', glow: 1.7, blink: k ? led++ : 0 });
      }
    });

    await lot('parcours', b => { // les attestations
      for (let i = 0; i < 3; i++) {
        const x = .62 + i * .43, y = 1.86 - (i % 2) * .05;
        b.add(box(.36, .48, .03, .008), { at: [x, y, BACK + .02], color: '#b98a4a', rough: .35 });
        b.add(quad(.31, .426), { at: [x, y, BACK + .037], uv: certificate(i), glow: .32 });
      }
    });

    await lot('fenetre', b => {
      b.add(box(1.36, 1.02, .05, .012), { at: [-.42, 1.95, BACK + .015], color: '#dbe4f3', rough: .5 });
      b.add(quad(1.25, .92), { at: [-.42, 1.95, BACK + .042], uv: VIEW, glow: .95 });
      b.add(box(.03, .92, .03, .006), { at: [-.42, 1.95, BACK + .05], color: '#dbe4f3' });
    });

    await lot('agents', b => { // le tableau, sur le mur de gauche
      b.add(box(.04, 1.02, 1.62, .012), { at: [-SIDE + .02, 1.62, -.05], color: '#cfd9ea', rough: .5 });
      b.add(quad(1.54, .93), { at: [-SIDE + .042, 1.62, -.05], ry: Math.PI / 2, uv: MISSION, glow: .4 });
    });

    await lot('livres', b => {
      const x = 1.86, wide = 1, wood = { color: WOOD, rough: .6 };
      for (const y of [.03, .5, .97]) b.add(box(wide, .03, .3, .006), { at: [x, y, -1.98], ...wood });
      for (const side of [-1, 1]) b.add(box(.03, .97, .3, .006), { at: [x + side * (wide / 2 - .015), .5, -1.98], ...wood });
      const covers = [SKY, INK, '#1d4ed8', ORANGE, ICE, '#334b80', '#f472b6', GREY];
      for (const [y, first, gap] of [[.045, 0, .08], [.515, 3, .32]]) { // en haut, une place reste libre pour le ballon
        for (let left = x - wide / 2 + .05, k = first; left < x + wide / 2 - gap; k++) {
          const thick = .026 + (k * 7 % 5) * .007, high = .26 + (k * 5 % 6) * .022;
          b.add(box(thick, high, .2, .004), { at: [left + thick / 2, y + high / 2, -1.96], color: covers[k % 8], rough: .75 });
          left += thick + .003;
        }
      }
      // Ballon de basket
      b.add(ball(.12), { at: [x + .3, .635, -1.96], color: '#d9742e' });
      for (const [rx, rz] of [[0, 0], [Math.PI / 2, 0], [0, Math.PI / 2]]) b.add(torus(.12, .0035, 36, 6), { at: [x + .3, .635, -1.96], rx, rz, color: '#17110d' });
      // Manette
      b.add(box(.13, .03, .07, .014), { at: [x - .22, 1.005, -1.94], color: INK, rough: .4 });
      for (const side of [-1, 1]) {
        b.add(ball(.5, 14), { at: [x - .22 + side * .062, 1, -1.91], scale: [.05, .036, .1], ry: side * .3, color: INK, rough: .4 });
        b.add(cylinder(.012, .016, .003, 14), { at: [x - .22 + side * .028, 1.026, -1.93], color: '#1d2a4a' });
      }
    });

    await lot('contact', b => { // le téléphone sur son support
      const tilt = { rx: -.28, ry: -.3 };
      b.add(box(.082, .165, .011, .005), { at: [.42, .85, -1.52], ...tilt, color: '#0a1020', rough: .25 });
      b.add(box(.072, .15, .002, .001), { at: [.4215, .8505, -1.5135], ...tilt, color: '#34e08a', glow: 1.05 });
      b.add(box(.09, .02, .07, .006), { at: [.42, .775, -1.52], ry: -.3, color: METAL, rough: .3 });
    });

    await lot('kira', b => { // petite, elle flotte au-dessus de la table
      const shell = '#dbe1ec', eyes = { color: '#5eeaff', glow: 1.5 };
      b.add(box(.155, .108, .125, .048), { at: [0, .175, 0], color: shell, rough: .3 });
      b.add(box(.128, .078, .02, .0099), { at: [0, .175, .0585], color: '#06121f', rough: .12 });
      for (const side of [-1, 1]) {
        b.add(ball(.012, 14), { at: [side * .03, .181, .068], scale: [1, 1.1, .35], ...eyes });
        b.add(box(.022, .04, .045), { at: [side * .083, .173, 0], color: '#aab4c8', rough: .4 });
        b.add(ball(.5, 14), { at: [side * .068, .058, 0], scale: [.034, .088, .036], rz: side * .4, color: shell, rough: .35 });
      }
      b.add(box(.026, .007, .004, .003), { at: [0, .158, .069], ...eyes });
      b.add(ball(.5, 24), { at: [0, .055, 0], scale: [.118, .13, .108], color: shell, rough: .3 });
    });

    await lot('profil', b => b.add(quad(ME.width, ME.width * ME.ratio), { uv: [0, 0, 1, 1] })); // Elijah, photo détourée
    items.profil.person = true;
    return items;
  }

  /* Zones sensibles, un peu plus larges que les objets : deux coins opposés */
  const SPOTS = {
    profil: [[.66, 0, -.3], [1.4, 1.8, .2]],
    projets: [[-1.35, .3, -2.1], [.36, 1.4, -1.28]],
    agents: [[-2.76, 1.1, -.9], [-2.66, 2.15, .8]],
    competences: [[-2.56, 0, -2.1], [-1.84, 2.02, -1.3]],
    parcours: [[.4, 1.55, -2.15], [1.72, 2.15, -2.05]],
    contact: [[.35, .74, -1.6], [.5, .98, -1.44]],
    kira: [[.2, 1.28, -.5], [.62, 1.68, -.2]]
  };

  /* ---------- Caméra ---------- */
  const LENS = Math.tan(.31), CARD = 1 / 1.06; // demi-hauteur vue à un mètre ; proportions de l'image fixe
  const HOME = { turn: .1, tilt: .13, far: 4.1, x: 0, y: 0 }, FAR = 5.4; // carte d'accueil ; recul de la grande vue
  const now = { ...HOME }, want = { ...HOME }; // position actuelle, position visée
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  let engine, items, wide = false, still = true, shown = true, seen = true, dead = false;
  let frame = 0, last = 0, clock = 0, sway = 1, hello = 1.2, hover = null, drag = null, slow = 0, quality = 1;

  const aspect = () => canvas.clientWidth / canvas.clientHeight;
  // Écran étroit : on recule pour garder la pièce entière
  const fit = () => wide ? clamp(1.12 / aspect(), 1, 1.9) : 1.12 / CARD;
  // Dans la carte, la largeur vue ne change pas : la 3D se superpose à l'image fixe, recadrée comme elle
  const lens = () => wide ? LENS : LENS * CARD / aspect();
  const camera = () => {
    const a = now.turn + sway * Math.sin(clock * .35) * .05, d = now.far * fit(), base = wide ? [0, 1.12] : [.5, 1];
    const target = [base[0] + now.x * Math.cos(a), base[1] + now.y, -.75 - now.x * Math.sin(a)];
    const eye = [target[0] + d * Math.sin(a) * Math.cos(now.tilt), target[1] + d * Math.sin(now.tilt), target[2] + d * Math.cos(a) * Math.cos(now.tilt)];
    return { eye, target };
  };
  const rotate = (turn, tilt) => {
    want.turn = clamp(turn, -.35, 1.05);
    if (wide) want.tilt = clamp(tilt, .02, .75);
    need();
  };
  const slide = (x, y) => { // plus on est près, plus on peut s'écarter du centre
    const free = Math.max(0, FAR - want.far) / 2;
    want.x = clamp(x, -free, free); want.y = clamp(y, -free / 2, free / 2);
  };
  // fx, fy : point de l'écran qui reste en place, de -1 à 1
  const zoom = (far, fx = 0, fy = 0) => {
    const before = want.far;
    want.far = clamp(far, 3.4 / fit(), Math.min(8, 12 / fit()));
    const gain = (before - want.far) * fit() * LENS;
    slide(want.x + fx * gain * aspect(), want.y + fy * gain);
    need();
  };

  /* ---------- Image par image ---------- */
  function draw(dt) {
    const scale = Math.min(devicePixelRatio || 1, 2) * quality, w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
    if (!w || !h || dead) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    const ease = still ? 1 : 1 - Math.pow(.0015, dt), time = still ? 0 : clock + dt;
    clock += dt;
    Object.keys(now).forEach(key => { now[key] += (want[key] - now[key]) * ease; });
    sway += ((still || drag ? 0 : 1) - sway) * ease;
    Object.values(items).forEach(item => { item.hot += ((hover === item.name ? .9 : 0) - item.hot) * (still ? 1 : Math.min(1, dt * 10)); });

    // Le personnage reste tourné vers le visiteur ; son ombre, elle, ne bouge pas
    const { eye, target } = camera(), me = items.profil, half = ME.width * ME.ratio / 2;
    const stand = a => new Float32Array([Math.cos(a), 0, -Math.sin(a), 0, 0, 1, 0, 0, Math.sin(a), 0, Math.cos(a), 0, ME.x, half - .004, ME.z, 1]);
    me.place = stand(Math.atan2(eye[0] - ME.x, eye[2] - ME.z));
    me.shade = stand(-.45);
    hello = Math.max(0, hello - dt * .22); // la main salue quelques secondes, puis bouge à peine
    me.angle = still ? 0 : Math.sin(clock * 6.2) * .075 * Math.min(1, hello * 3) + Math.sin(clock * 1.1) * .012;
    const float = new Float32Array([1.35, 0, 0, 0, 0, 1.35, 0, 0, 0, 0, 1.35, 0, wide ? .42 : .36, 1.3 + Math.sin(time * 1.9) * .03, -.35, 1]);
    items.kira.place = Mat.mul(float, Mat.turn([0, .17, 0], 0, Math.sin(time * .7) * .3, 0));
    engine.render(Object.values(items), eye, target, { lens: lens(), time, background: NIGHT });
  }
  function need() { if (!frame && shown && seen && !dead && !document.hidden) frame = requestAnimationFrame(tick); }
  function tick(time) {
    frame = 0;
    const gap = time - last;
    if (!shown) return;
    if (!still && !wide && !drag && gap < 30) { need(); return; } // 30 images par seconde suffisent dans la carte
    last = time;
    // Appareil lent : on baisse la finesse au lieu de saccader
    slow = !still && gap > 45 && gap < 250 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 25 && quality > .55) { quality *= .8; slow = 0; }
    draw(Math.min(.06, gap / 1000));
    if (!still) need(); // en pause, une image par action
  }

  /* ---------- Souris, doigts ---------- */
  const touches = new Map();
  const locate = event => { // position sur l'image, de -1 à 1
    const r = canvas.getBoundingClientRect();
    return [(event.clientX - r.left) / r.width * 2 - 1, 1 - (event.clientY - r.top) / r.height * 2];
  };
  const spotAt = event => { // objet le plus proche sous le pointeur
    const { eye, target } = camera(), [x, y] = locate(event);
    const forward = unit(target.map((v, i) => v - eye[i])), right = unit(cross(forward, [0, 1, 0])), up = cross(right, forward);
    const ray = forward.map((v, i) => v + right[i] * x * lens() * aspect() + up[i] * y * lens());
    let best = null, nearest = Infinity;
    for (const [name, [from, to]] of Object.entries(SPOTS)) {
      let enter = 0, leave = Infinity;
      ray.forEach((v, i) => {
        const a = (from[i] - .02 - eye[i]) / v, b = (to[i] + .02 - eye[i]) / v;
        enter = Math.max(enter, Math.min(a, b)); leave = Math.min(leave, Math.max(a, b));
      });
      if (enter < leave && enter < nearest) { nearest = enter; best = name; }
    }
    return best;
  };
  const light = name => { if (hover !== name) { hover = name; need(); } };
  const pinch = () => { // écart et milieu des deux doigts
    const [a, b] = [...touches.values()], r = canvas.getBoundingClientRect(), [x, y] = locate({ clientX: (a.x + b.x) / 2, clientY: (a.y + b.y) / 2 });
    return { gap: Math.hypot(a.x - b.x, a.y - b.y) / r.width || .01, x, y };
  };
  let grip = null, moved = false;
  const grab = event => { drag = { x: event.clientX, y: event.clientY, turn: want.turn, tilt: want.tilt }; };
  canvas.addEventListener('pointerdown', event => {
    if (!touches.size) moved = false;
    touches.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
    grab(event);
    if (wide && touches.size === 2) { grip = pinch(); moved = true; }
  });
  canvas.addEventListener('pointermove', event => {
    const touch = touches.get(event.pointerId);
    if (touch) { touch.x = event.clientX; touch.y = event.clientY; }
    if (grip) {
      const next = pinch(), half = want.far * fit() * LENS;
      slide(want.x - (next.x - grip.x) * half * aspect(), want.y - (next.y - grip.y) * half); // deux doigts : déplacer…
      zoom(want.far * grip.gap / next.gap, next.x, next.y); // … et zoomer
      grip = next;
    } else if (drag && touch) {
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      moved = moved || Math.hypot(dx, dy) >= 7;
      rotate(drag.turn - dx * .0052, drag.tilt + dy * .004);
    } else if (wide && event.pointerType === 'mouse') {
      const name = spotAt(event);
      if (name !== hover) { light(name); point(name); }
      canvas.style.cursor = name ? 'pointer' : '';
    }
  });
  canvas.addEventListener('pointerleave', () => { if (hover) { light(null); point(null); } });
  const release = event => {
    if (!touches.delete(event.pointerId)) return;
    grip = null;
    const [rest] = touches.values(); // un doigt reste posé : il reprend la rotation d'où elle en est
    if (rest) grab({ clientX: rest.x, clientY: rest.y }); else drag = null;
    need();
  };
  ['pointerup', 'pointercancel'].forEach(type => canvas.addEventListener(type, release));
  // Un clic simple dans la carte remonte jusqu'à motion.js, qui ouvre la grande vue
  canvas.addEventListener('click', event => {
    if (wide || moved) event.stopPropagation();
    const name = wide && !moved && spotAt(event);
    if (name) choose(name);
  });

  /* ---------- Commandes pour motion.js ---------- */
  const api = {
    // still : pause ou mouvement réduit · shown : rien ne la cache · wide : grande vue ouverte
    set(state) {
      if (state.wide !== wide) {
        ({ wide } = state);
        Object.assign(want, HOME, wide ? { far: FAR } : null);
        touches.clear(); drag = grip = null;
        hover = null; canvas.style.cursor = '';
        if (wide) hello = 1.2;
      }
      ({ still, shown } = state);
      need();
    },
    turn(x, y) { rotate(want.turn + x * .15, want.tilt + y * .08); },
    // Boutons et clavier : sur un écran étroit, on s'approche du personnage
    zoom(step) { zoom(want.far * Math.pow(.8, step), aspect() < 1 && step > 0 ? clamp(ME.x - want.x, 0, .55) : 0); },
    wheel(event) { zoom(want.far + event.deltaY * .004, ...locate(event)); },
    light
  };

  const watchers = [];
  function stop() {
    if (dead) return;
    dead = true;
    cancelAnimationFrame(frame);
    watchers.forEach(watcher => watcher.disconnect());
    document.removeEventListener('visibilitychange', need);
    fail();
  }
  canvas.addEventListener('webglcontextlost', stop);
  try {
    const gl = canvas.getContext('webgl'); // contexte déjà ouvert par motion.js
    engine = window.O3D.start(gl);
    const [photo, layers] = ['elijah', 'bras'].map(name => Object.assign(new Image(), { src: `assets/bureau/${name}.webp` }));
    const fonts = [400, 600].map(weight => document.fonts.load(`${weight} 20px "IBM Plex Mono"`));
    await Promise.all([photo.decode(), layers.decode(), Promise.allSettled(fonts)]); // une police absente ne bloque pas la pièce
    const portrait = assemble(photo, layers);
    await breathe();
    engine.setPortrait(portrait);
    await breathe();
    engine.setScreens(drawScreens());
    items = await build(engine);
    await breathe();
    if (dead) return;
    draw(0);
    if (gl.getError()) throw Error('Erreur WebGL');
    watchers.push(new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; need(); }), new ResizeObserver(() => draw(0)));
    watchers.forEach(watcher => watcher.observe(canvas));
    document.addEventListener('visibilitychange', need);
    ready(api);
  } catch { stop(); }
};
