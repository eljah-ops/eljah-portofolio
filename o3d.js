/* Petit moteur 3D pour le bureau (WebGL 1, sans bibliothèque) : maillages fusionnés, ombre portée,
   une image pour les écrans et les tableaux, une autre pour le personnage. Chargé par motion.js, avant bureau.js. */
window.O3D = (() => {
  /* ---------- Vecteurs, matrices (en colonnes), couleurs ---------- */
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const unit = a => { const length = Math.hypot(...a) || 1; return a.map(v => v / length); };
  const channels = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  const linear = hex => channels(hex).map(v => Math.pow(v, 2.2));

  const Mat = {
    identity: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
    mul(a, b) {
      const out = new Float32Array(16);
      for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
        out[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
      }
      return out;
    },
    // lens : tangente du demi-angle vertical
    perspective(lens, aspect, near, far) {
      return new Float32Array([1 / lens / aspect, 0, 0, 0, 0, 1 / lens, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, 2 * far * near / (near - far), 0]);
    },
    ortho(half, near, far) {
      return new Float32Array([1 / half, 0, 0, 0, 0, 1 / half, 0, 0, 0, 0, 2 / (near - far), 0, 0, 0, (far + near) / (near - far), 1]);
    },
    look(eye, target) {
      const z = unit(eye.map((v, i) => v - target[i])), x = unit(cross([0, 1, 0], z)), y = cross(z, x);
      return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]);
    },
    // Rotations X, puis Y, puis Z autour d'un pivot
    turn([px, py, pz], rx, ry, rz) {
      const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
      const m = [cy * cz, cy * sz, -sy, 0, sx * sy * cz - cx * sz, sx * sy * sz + cx * cz, sx * cy, 0, cx * sy * cz + sx * sz, cx * sy * sz - sx * cz, cx * cy, 0, 0, 0, 0, 1];
      m[12] = px - m[0] * px - m[4] * py - m[8] * pz;
      m[13] = py - m[1] * px - m[5] * py - m[9] * pz;
      m[14] = pz - m[2] * px - m[6] * py - m[10] * pz;
      return new Float32Array(m);
    }
  };

  /* ---------- Lot : plusieurs formes fusionnées en un seul dessin ---------- */
  const STRIDE = 12; // position 3, normale 3, couleur 3, rugosité, lueur, clignotement
  class Batch {
    constructor() { this.vertices = []; this.indices = []; this.uvs = []; this.count = 0; }
    /* at, rx, ry, rz, scale : placement · color, rough : matière · glow : lueur propre
       blink : numéro de voyant clignotant, 0 pour fixe · uv : zone de l'image des écrans */
    add(shape, { at = [0, 0, 0], rx = 0, ry = 0, rz = 0, scale = [1, 1, 1], color = '#ffffff', rough = .7, glow = 0, blink = 0, uv = null } = {}) {
      const m = Mat.turn([0, 0, 0], rx, ry, rz), [r, g, b] = linear(color), first = this.count, { p, n } = shape;
      // Des milliers de points : calcul écrit en clair, sans tableau intermédiaire
      for (let j = 0; j < p.length; j += 3) {
        const x = p[j] * scale[0], y = p[j + 1] * scale[1], z = p[j + 2] * scale[2];
        const u = n[j] / scale[0], v = n[j + 1] / scale[1], w = n[j + 2] / scale[2], size = Math.hypot(u, v, w) || 1;
        this.vertices.push(
          m[0] * x + m[4] * y + m[8] * z + at[0], m[1] * x + m[5] * y + m[9] * z + at[1], m[2] * x + m[6] * y + m[10] * z + at[2],
          (m[0] * u + m[4] * v + m[8] * w) / size, (m[1] * u + m[5] * v + m[9] * w) / size, (m[2] * u + m[6] * v + m[10] * w) / size,
          r, g, b, rough, glow, blink);
        const q = j / 3 * 2;
        if (uv) this.uvs.push(uv[0] + shape.uv[q] * uv[2], uv[1] + shape.uv[q + 1] * uv[3]);
        else this.uvs.push(-1, -1);
        this.count++;
      }
      for (const index of shape.i) this.indices.push(index + first);
      return this;
    }
  }

  /* ---------- Formes : p positions, n normales, i triangles ---------- */
  // Une forme déjà calculée est réutilisée : touches, prises et voyants sont tous pareils
  const keep = make => { const known = new Map(); return (...size) => { const key = size.join(); if (!known.has(key)) known.set(key, make(...size)); return known.get(key); }; };
  const box = keep((x, y, z, radius = .01) => { // pavé aux arêtes adoucies
    const p = [], n = [], i = [], half = [x / 2, y / 2, z / 2], r = Math.min(radius, ...half);
    let first = 0;
    for (let axis = 0; axis < 3; axis++) for (const side of [1, -1]) {
      const u = (axis + 1) % 3, w = (axis + 2) % 3;
      const steps = k => [-half[k], -half[k] + r, half[k] - r, half[k]];
      for (const pu of steps(u)) for (const pw of steps(w)) {
        const q = [0, 0, 0];
        q[axis] = side * half[axis]; q[u] = pu; q[w] = pw;
        const core = q.map((v, k) => Math.max(-half[k] + r, Math.min(half[k] - r, v)));
        const d = unit(q.map((v, k) => v - core[k]));
        p.push(...core.map((v, k) => v + d[k] * r)); n.push(...d);
      }
      for (let s = 0; s < 3; s++) for (let t = 0; t < 3; t++) {
        const a = first + s * 4 + t, b = a + 4;
        if (side > 0) i.push(a, b, b + 1, a, b + 1, a + 1); else i.push(a, b + 1, b, a, a + 1, b + 1);
      }
      first += 16;
    }
    return { p, n, i };
  });
  const lathe = (profile, segments = 32) => { // profil [rayon, hauteur] tourné autour de l'axe vertical
    const p = [], n = [], i = [], rows = profile.length;
    profile.forEach(([r, y], k) => {
      const a = profile[Math.max(0, k - 1)], b = profile[Math.min(rows - 1, k + 1)], d = unit([b[1] - a[1], a[0] - b[0], 0]);
      for (let s = 0; s <= segments; s++) {
        const t = s / segments * 2 * Math.PI, c = Math.cos(t), q = Math.sin(t);
        p.push(r * c, y, r * q); n.push(d[0] * c, d[1], d[0] * q);
      }
    });
    for (let k = 0; k < rows - 1; k++) for (let s = 0; s < segments; s++) {
      const a = k * (segments + 1) + s, b = a + segments + 1;
      i.push(a, b, a + 1, a + 1, b, b + 1);
    }
    return { p, n, i };
  };
  const cylinder = (r, h, bevel = .006, segments = 32, top = r) => lathe([
    [0, -h / 2], [r - bevel, -h / 2], [r - bevel, -h / 2], [r, -h / 2 + bevel], [r, -h / 2 + bevel],
    [top, h / 2 - bevel], [top, h / 2 - bevel], [top - bevel, h / 2], [top - bevel, h / 2], [0, h / 2]
  ], segments);
  // Arc de sphère entre deux latitudes, tourné : une boule, ou une calotte posée sur une boule
  const arc = (r, from, to, steps, segments) => lathe(Array.from({ length: steps + 1 }, (_, k) => {
    const t = from + (to - from) * k / steps;
    return [r * Math.cos(t), r * Math.sin(t)];
  }), segments);
  const ball = keep((r, segments = 28) => arc(r, -Math.PI / 2, Math.PI / 2, segments / 2, segments));
  const cap = (r, angle) => arc(r, Math.PI / 2 - angle, Math.PI / 2, 4, 20);
  const torus = (radius, r, segments = 40, sides = 10) => {
    const p = [], n = [], i = [];
    for (let a = 0; a <= segments; a++) for (let b = 0; b <= sides; b++) {
      const t = a / segments * 2 * Math.PI, f = b / sides * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), out = radius + r * Math.cos(f);
      p.push(out * c, r * Math.sin(f), out * s); n.push(Math.cos(f) * c, Math.sin(f), Math.cos(f) * s);
    }
    for (let a = 0; a < segments; a++) for (let b = 0; b < sides; b++) {
      const k = a * (sides + 1) + b, next = k + sides + 1;
      i.push(k, k + 1, next, next, k + 1, next + 1);
    }
    return { p, n, i };
  };
  const quad = (w, h) => ({
    p: [-w / 2, -h / 2, 0, w / 2, -h / 2, 0, w / 2, h / 2, 0, -w / 2, h / 2, 0],
    n: [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], i: [0, 1, 2, 0, 2, 3], uv: [0, 1, 1, 1, 1, 0, 0, 0]
  });

  /* ---------- Shaders ----------
     Attributs : p position, n normale, c couleur, m matière (rugosité, lueur, clignotement), uv.
     Matrices : V caméra, L lumière, W placement de l'objet. */
  const SHADOW = 1024; // côté de la carte d'ombre
  const PACK = 'vec4 e=fract(z*vec4(1.,255.,65025.,16581375.));gl_FragColor=e-e.yzww*vec4(1./255.,1./255.,1./255.,0.);'; // profondeur rangée dans une couleur

  const ROOM_VERTEX = `attribute vec3 p,n,c,m;attribute vec2 uv;uniform mat4 V,L,W;
varying vec3 P,N,C,K;varying vec2 T;varying vec4 S;
void main(){vec4 w=W*vec4(p,1.);P=w.xyz;N=mat3(W)*n;C=c;K=m;T=uv;S=L*w;gl_Position=V*w;}`;
  // E œil · Lk direction de la lumière · D ombre · A image des écrans · t temps · H objet désigné
  const ROOM_FRAGMENT = `precision highp float;
varying vec3 P,N,C,K;varying vec2 T;varying vec4 S;
uniform vec3 E,Lk,Fog;uniform sampler2D D,A;uniform float t,H;
float unpack(vec4 c){return dot(c,vec4(1.,1./255.,1./65025.,1./16581375.));}
float shadow(float nl){
  vec3 s=S.xyz*.5+.5;if(s.x<.0||s.x>1.||s.y<0.||s.y>1.)return 1.;
  float b=.0055+.012*(1.-nl),r=0.;
  for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)r+=step(s.z-b,unpack(texture2D(D,s.xy+vec2(x,y)*1.7/${SHADOW}.)));
  return r/9.;}
// Lampe d'appoint : position, couleur, atténuation, matière, brillance
vec3 lamp(vec3 n,vec3 v,vec3 l,vec3 col,float r,vec3 al,float g){
  vec3 d=l-P;float q=dot(d,d);d/=sqrt(q);float a=1./(1.+r*q);vec3 h=normalize(d+v);
  return col*a*(al*max(dot(n,d)*.8+.2,0.)+g*pow(max(dot(n,h),0.),40.));}
void main(){
  vec3 n=normalize(N),v=normalize(E-P),al=C;if(!gl_FrontFacing)n=-n;
  float em=K.y;
  if(T.x>=0.){vec3 x=texture2D(A,T).rgb;al*=x*x;}
  if(K.z>0.){float f=fract(sin(K.z*91.7+floor(t*(1.5+3.*fract(K.z*7.3))+K.z*13.))*4375.5);em*=.15+.85*step(.35,f);}
  // Lumière principale et ambiance
  float r=K.x,nl=max(dot(n,Lk),0.),s=shadow(nl);
  vec3 h=normalize(Lk+v);float gl=(1.-r)*(1.-r),f=pow(1.-max(dot(n,v),0.),4.);
  vec3 c=al*(vec3(1.22,1.15,1.06)*nl*s+mix(vec3(.075,.085,.14),vec3(.3,.38,.56),n.y*.5+.5));
  c+=s*nl*vec3(1.2)*gl*pow(max(dot(n,h),0.),mix(90.,8.,r));
  // Néon, écrans, lampe chaude, puis liseré bleu
  c+=lamp(n,v,vec3(-1.9,2.35,-1.2),vec3(.10,.45,.85),.55,al,gl*.8);
  c+=lamp(n,v,vec3(.1,1.25,-.95),vec3(.12,.34,.55),2.4,al,gl*.6);
  c+=lamp(n,v,vec3(2.2,1.7,1.6),vec3(.55,.32,.2),.5,al,gl*.5);
  c+=f*vec3(.06,.2,.34)*(1.-.5*r);
  c=mix(c,al,clamp(em,0.,1.))*(1.+max(em-1.,0.));
  if(H>0.)c+=vec3(.05,.22,.36)*H*(.35+f);
  c=mix(c,Fog,smoothstep(7.5,13.,length(E-P))*.8);
  c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14)*1.12;
  gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
  const DEPTH_VERTEX = 'attribute vec3 p;uniform mat4 V,W;varying float z;void main(){gl_Position=V*(W*vec4(p,1.));z=gl_Position.z*.5+.5;}';
  const DEPTH_FRAGMENT = `precision highp float;varying float z;void main(){${PACK}}`;

  /* Personnage : une photo détourée sur un plan, 720 x 1280. L'avant-bras est un second calque, rangé dans
     un coin vide de l'image (SLOT). Il tourne d'un bloc autour du coude, sans rien étirer, et se pose sur le corps. */
  const PATCH = { x: 88, y: 92, w: 204, h: 276 }, SLOT = { x: 4, y: 760 }, ELBOW = [130, 348];
  const vec = (...v) => `vec2(${v.map(n => n.toFixed(1)).join()})`;
  const PERSON_VERTEX = 'attribute vec3 p;attribute vec2 uv;uniform mat4 V,W;varying vec2 T;varying float z;void main(){T=uv;gl_Position=V*(W*vec4(p,1.));z=gl_Position.z*.5+.5;}';
  const PERSON = `precision highp float;uniform sampler2D A;uniform float a;varying vec2 T;varying float z;
float within(vec2 p,vec2 from){vec2 s=step(from,p)*step(p,from+${vec(PATCH.w, PATCH.h)});return s.x*s.y;}
vec4 person(){
  vec2 size=vec2(720.,1280.),q=T*size,e=${vec(...ELBOW)},p=e+mat2(cos(a),-sin(a),sin(a),cos(a))*(q-e);
  vec4 body=texture2D(A,T,-.8)*(1.-within(q,${vec(SLOT.x, SLOT.y)}));
  vec4 arm=texture2D(A,(p+${vec(SLOT.x - PATCH.x, SLOT.y - PATCH.y)})/size,-.8)*within(p,${vec(PATCH.x, PATCH.y)});
  return arm+body*(1.-arm.a);}`;
  const PERSON_FRAGMENT = `${PERSON}uniform float H;
void main(){
  vec4 c=person();if(c.a<.02)discard;
  vec3 k=c.rgb/max(c.a,.01);k*=mix(vec3(.80,.86,1.),vec3(1.05),smoothstep(1.,.15,T.y));k+=vec3(.03,.13,.2)*H;
  gl_FragColor=vec4(min(k,1.)*c.a,c.a);}`;
  const PERSON_DEPTH = `${PERSON}void main(){if(person().a<.5)discard;${PACK}}`;

  /* photo : l'image entière, jamais retouchée · layers : à gauche la zone du bras sans le bras, à droite le bras seul.
     Le résultat a des côtés en puissances de deux, comme WebGL 1 le demande pour des versions réduites nettes. */
  const assemble = (photo, layers) => {
    const sheet = (width, height) => Object.assign(document.createElement('canvas'), { width, height }).getContext('2d');
    const { x, y, w, h } = PATCH, flat = sheet(720, 1280), out = sheet(1024, 2048);
    flat.drawImage(photo, 0, 0);
    flat.clearRect(x, y, w, h);
    flat.drawImage(layers, 0, 0, w, h, x, y, w, h);
    flat.drawImage(layers, w, 0, w, h, SLOT.x, SLOT.y, w, h);
    out.imageSmoothingQuality = 'high';
    out.drawImage(flat.canvas, 0, 0, 1024, 2048);
    return out.canvas;
  };

  /* ---------- Rendu ---------- */
  const SUN = [-1.6, 3.4, 3], FOCUS = [.1, .8, -.4]; // lumière principale, centre de la zone d'ombre

  // Le contexte est ouvert par motion.js, avec ses réglages. Une erreur de shader est levée.
  function start(gl) {
    const canvas = gl.canvas;
    const program = (vertex, fragment) => {
      const p = gl.createProgram(), at = {};
      [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]].forEach(([type, source]) => {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(p, shader);
      });
      ['p', 'n', 'c', 'm', 'uv'].forEach((name, i) => gl.bindAttribLocation(p, i, name));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error('Shader du bureau refusé');
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const { name } = gl.getActiveUniform(p, i);
        at[name] = gl.getUniformLocation(p, name);
      }
      return { p, at };
    };
    const room = program(ROOM_VERTEX, ROOM_FRAGMENT), roomDepth = program(DEPTH_VERTEX, DEPTH_FRAGMENT);
    const person = program(PERSON_VERTEX, PERSON_FRAGMENT), personDepth = program(PERSON_VERTEX, PERSON_DEPTH);
    const longIndices = gl.getExtension('OES_element_index_uint');

    /* Textures : ombre (0), écrans (1), personnage (2) */
    const clamp = () => [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(key => gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE));
    const use = (texture, slot, uniform) => { gl.activeTexture(gl.TEXTURE0 + slot); gl.bindTexture(gl.TEXTURE_2D, texture); if (uniform) gl.uniform1i(uniform, slot); };
    const shadowMap = gl.createTexture(), shadowBuffer = gl.createFramebuffer(), shadowDepth = gl.createRenderbuffer();
    use(shadowMap, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, SHADOW, SHADOW, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach(key => gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST));
    clamp();
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowBuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, shadowMap, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, shadowDepth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, SHADOW, SHADOW);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, shadowDepth);

    const screens = gl.createTexture(), portrait = gl.createTexture();
    const smooth = () => { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.generateMipmap(gl.TEXTURE_2D); };
    const setScreens = image => { use(screens, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image); smooth(); };
    const setPortrait = image => {
      use(portrait, 2);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      clamp(); smooth();
    };

    /* Objets */
    const buffer = (type, data) => { const b = gl.createBuffer(); gl.bindBuffer(type, b); gl.bufferData(type, data, gl.STATIC_DRAW); return b; };
    const upload = batch => {
      const long = batch.count > 65535;
      if (long && !longIndices) throw Error('Maillage trop grand pour cet appareil');
      return {
        vertices: buffer(gl.ARRAY_BUFFER, new Float32Array(batch.vertices)),
        uvs: buffer(gl.ARRAY_BUFFER, new Float32Array(batch.uvs)),
        indices: buffer(gl.ELEMENT_ARRAY_BUFFER, long ? new Uint32Array(batch.indices) : new Uint16Array(batch.indices)),
        type: long ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, size: batch.indices.length,
        place: Mat.identity(), hot: 0
      };
    };
    const draw = (item, positionOnly) => {
      const bytes = STRIDE * 4;
      gl.bindBuffer(gl.ARRAY_BUFFER, item.vertices);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, bytes, 0);
      for (let k = 1; k < 5; k++) if (positionOnly) gl.disableVertexAttribArray(k); else gl.enableVertexAttribArray(k);
      if (!positionOnly) {
        for (let k = 1; k < 4; k++) gl.vertexAttribPointer(k, 3, gl.FLOAT, false, bytes, k * 12);
        gl.bindBuffer(gl.ARRAY_BUFFER, item.uvs);
        gl.vertexAttribPointer(4, 2, gl.FLOAT, false, 0, 0);
      }
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, item.indices);
      gl.drawElements(gl.TRIANGLES, item.size, item.type, 0);
    };
    const drawPerson = ({ p, at }, item, view, place) => {
      gl.useProgram(p);
      gl.uniformMatrix4fv(at.V, false, view);
      gl.uniformMatrix4fv(at.W, false, place);
      use(portrait, 2, at.A);
      gl.uniform1f(at.a, item.angle);
      if (at.H) gl.uniform1f(at.H, item.hot);
      draw(item);
    };

    /* items : objets de upload ; celui qui porte person: true est la photo, avec angle et shade (placement pour l'ombre) */
    function render(items, eye, target, { lens, time, background }) {
      const solids = items.filter(item => !item.person), people = items.filter(item => item.person);
      const light = Mat.mul(Mat.ortho(3.1, .1, 12), Mat.look(SUN.map((v, i) => v * 1.6 + FOCUS[i]), FOCUS));
      gl.enable(gl.DEPTH_TEST);

      // 1. La pièce vue depuis la lumière, pour l'ombre
      gl.bindFramebuffer(gl.FRAMEBUFFER, shadowBuffer);
      gl.viewport(0, 0, SHADOW, SHADOW);
      gl.clearColor(1, 1, 1, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(roomDepth.p);
      gl.uniformMatrix4fv(roomDepth.at.V, false, light);
      solids.forEach(item => { gl.uniformMatrix4fv(roomDepth.at.W, false, item.place); draw(item, true); });
      people.forEach(item => drawPerson(personDepth, item, light, item.shade));

      // 2. La pièce vue par le visiteur
      const { p, at } = room, view = Mat.mul(Mat.perspective(lens, canvas.width / canvas.height, .5, 40), Mat.look(eye, target));
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(...channels(background), 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(p);
      gl.uniformMatrix4fv(at.V, false, view);
      gl.uniformMatrix4fv(at.L, false, light);
      gl.uniform3fv(at.E, eye);
      gl.uniform3fv(at.Lk, unit(SUN));
      gl.uniform3fv(at.Fog, linear(background));
      gl.uniform1f(at.t, time);
      use(shadowMap, 0, at.D); use(screens, 1, at.A);
      solids.forEach(item => { gl.uniformMatrix4fv(at.W, false, item.place); gl.uniform1f(at.H, item.hot); draw(item); });

      // 3. Le personnage, transparent sur les bords, en dernier
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      people.forEach(item => drawPerson(person, item, view, item.place));
      gl.disable(gl.BLEND);
    }
    return { upload, render, setScreens, setPortrait };
  }

  return { Mat, Batch, start, assemble, unit, cross, box, cylinder, ball, cap, torus, quad };
})();
