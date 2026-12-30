/* Kira en 3D : volumes calculés dans un seul shader WebGL, sans bibliothèque ni image.
   Chargé par motion.js une fois la page au repos. Le dessin SVG reste la version de secours. */
window.kira3d = (canvas, { ready, fail }) => {
  const gl = canvas.getContext('webgl'); // contexte déjà ouvert par motion.js, avec ses réglages
  const VERTEX = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAGMENT = `precision highp float;
uniform vec2 R;uniform vec4 H;uniform vec4 B;uniform vec4 E;
// H : tête (lacet, tangage, roulis, hauteur) · B : corps (lacet, bras g, bras d, écrasement) · E : regard x, y, paupière, sourire
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/b;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h)-mix(r1,r2,h);}
vec3 head(vec3 p){p.y-=.1+H.w;p.xz*=rot(H.x);p.yz*=rot(H.y);p.xy*=rot(H.z);p.y-=.82;return p;}
vec3 body(vec3 p){p.xz*=rot(B.x);return p;}
float mask(vec2 q){q=abs(q)/vec2(.965,.6);return pow(pow(q.x,3.4)+pow(q.y,3.4),1./3.4)-1.;}
float dHead(vec3 q){
  float d=-smin(-box(q,vec3(1.13,.8,.92),.56),-ell(q,vec3(1.42,.86,1.12)),.16);
  float g=q.z>0.?smoothstep(.035,-.01,abs(mask(q.xy)-.02)):0.;
  return d+.018*g;}
float dEar(vec3 q){return box(vec3(abs(q.x)-1.13,q.y+.03,q.z),vec3(.2,.3,.34),.17);}
float dCap(vec3 q){return ell(q-vec3(0.,.8,0.),vec3(.42,.2,.4));}
float dBody(vec3 q){q.y+=.76;float k=1.+.11*(q.y-sqrt(q.y*q.y+.06));return ell(q/vec3(k,1.,k),vec3(.99,.9,.84))*.86;}
float dArm(vec3 q,float s,float a){q.x*=s;q-=vec3(.7,-.3,0.);q.z-=max(0.,-a-.7)*.75*smoothstep(0.,1.,length(q));q.xy*=rot(a);vec3 m=vec3(.29,-.42,.03);
  return smin(cone(q,vec3(0.,.02,0.),m,.17,.235),cone(q,m,vec3(.42,-.9,.08),.235,.2),.3);}
vec2 map(vec3 p){
  p.y=p.y*(1.+B.w)+B.w*1.4;
  vec3 h=head(p),b=body(p);vec2 r=vec2(dHead(h)*.9,1.);
  float d=min(dEar(h),dCap(h));if(d<r.x)r=vec2(d,2.);
  d=box(b-vec3(0.,.0,0.),vec3(.36,.3,.34),.3);if(d<r.x)r=vec2(d,3.);
  d=dBody(b);if(d<r.x)r=vec2(d,4.);
  d=min(dArm(b,1.,B.z),dArm(b,-1.,B.y));if(d<r.x)r=vec2(d,2.);
  return r;}
vec3 nor(vec3 p){vec2 e=vec2(.002,-.002);return normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);}
float shade(vec3 p,vec3 l){float r=1.,t=.06;for(int i=0;i<12;i++){float h=map(p+l*t).x;r=min(r,7.*h/t);t+=clamp(h,.05,.3);if(r<.02||t>3.)break;}return clamp(r,0.,1.);}
float ao(vec3 p,vec3 n){float o=0.,s=1.;for(int i=1;i<5;i++){float h=.09*float(i);o+=(h-map(p+n*h).x)*s;s*=.7;}return clamp(1.-1.1*o,0.,1.);}
// Studio imaginaire : ciel clair, sol froid, deux boîtes à lumière
vec3 env(vec3 d){vec3 c=mix(vec3(.16,.26,.32),vec3(.8,.88,.96),smoothstep(-.5,.8,d.y));
  c+=vec3(1.2)*smoothstep(.12,.0,abs(d.x+.55)-.16)*smoothstep(.1,.0,abs(d.y-.55)-.2);
  c+=vec3(.5,.75,.8)*smoothstep(.1,.0,abs(d.x-.8)-.05)*smoothstep(.2,.0,abs(d.y-.1)-.4);return c;}
float eye(vec2 q){q.y=(q.y+.02)/max(E.z,.08);float d=length(q*vec2(1.,.94))-.165;return max(d,-(q.y+.1-.32*(.035-q.x*q.x)*1.6));}
float smile(vec2 q){q/=E.w;return max(length(q*vec2(1.,1.05))-.155,q.y+.0);}
void main(){
  vec2 u=(gl_FragCoord.xy*2.-R)/R.y;u.y+=.035;
  vec3 ro=vec3(0.,.55,9.5),rd=normalize(vec3(u*2.18,-9.5)+vec3(0.,-.62,0.)*.95);
  float t=7.6,m=0.,near=1e3,px=4./R.y;vec2 r;
  for(int i=0;i<72;i++){r=map(ro+rd*t);if(r.x<.0012){m=r.y;break;}near=min(near,r.x);t+=r.x*.92;if(t>11.6)break;}
  // Ombre au sol
  vec2 s=(u-vec2(0.,-.785))/vec2(.3-.08*H.w,.034);float sh=.36*exp(-dot(s,s)*1.1);
  vec4 bg=vec4(vec3(.02,.05,.12)*sh,sh);
  float cover=1.;
  if(m<.5){if(near>px){gl_FragColor=bg;return;}cover=1.-near/px;t=7.6;for(int i=0;i<72;i++){r=map(ro+rd*t);if(r.x<px*1.05)break;t+=r.x*.92;if(t>11.6)break;}m=r.y;}
  vec3 p=ro+rd*t,n=nor(p),l=normalize(vec3(-.5,.85,.75)),v=-rd;
  float nl=max(dot(n,l),0.),sd=shade(p+n*.01,l),o=ao(p,n),fr=pow(1.-max(dot(n,v),0.),4.);
  vec3 al=vec3(.95,.96,.99);if(m>1.5&&m<2.5)al=vec3(.88,.905,.96);if(m>2.5&&m<3.5)al=vec3(.56,.6,.69);
  vec3 q=head(vec3(p.x,p.y*(1.+B.w)+B.w*1.4,p.z));float glass=0.;vec3 glow=vec3(0.);
  if(m>.5&&m<1.5&&q.z>0.){
    float k=mask(q.xy),w=1.6*px;glass=smoothstep(w,-w,k);
    al=mix(al,vec3(.42,.46,.55),smoothstep(.055,.0,abs(k-.02))*.7);
    vec2 g=q.xy-E.xy;float e=min(eye(vec2(abs(g.x)-.47,g.y-.06)),smile(g+vec2(0.,.24)));
    glow=vec3(.27,.88,.97)*(smoothstep(w,-w,e)*(1.02+.25*smoothstep(0.,-.12,e))+.2*exp(-max(e,0.)*9.));
  }
  if(m>3.5){vec3 b=body(p);float y=b.y+.93-.1*b.x*b.x*1.2;float x=abs(b.x);float st=x<.42?-.12:0.;
    float ln=min(abs(y-st),b.z>0.?max(abs(x-.42),abs(y+.06)-.06):9.);al=mix(al,vec3(.42,.46,.55),smoothstep(.026,.01,ln));}
  // Beaucoup de lumière ambiante : en petit sur fond blanc, elle reste aussi claire que le dessin
  vec3 c=al*(nl*sd*vec3(1.02,.98,.93)*.3+mix(vec3(.68,.71,.79),vec3(.84,.86,.9),n.y*.5+.5)*(.55+.45*o)*.95);
  vec3 rf=reflect(rd,n);c+=env(rf)*(.05+.5*fr)*o;c+=pow(max(dot(rf,l),0.),48.)*.55*sd;
  vec3 gl=mix(vec3(.05,.17,.25),vec3(.008,.035,.055),smoothstep(0.,.95,length(q.xy*vec2(.9,1.35))))*.9+env(rf)*(.035+.55*fr)+glow;
  c=mix(c,gl,glass);
  c=c/(1.+.12*c);c=pow(clamp(c,0.,1.),vec3(.92));
  gl_FragColor=mix(bg,vec4(c,1.),cover);
}`;

  /* ---------- Programme ---------- */
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
  });
  gl.bindAttribLocation(program, 0, 'a');
  gl.linkProgram(program);
  const parallel = gl.getExtension('KHR_parallel_shader_compile');
  const uniforms = {};

  /* ---------- Gestes et rythme ---------- */
  const NEVER = -9; // geste terminé depuis longtemps
  const gaze = { x: 0, y: 0, tx: 0, ty: 0 };
  const smile = { now: 0, want: 0 };
  let clock = 0, hopAt = NEVER, waveAt = NEVER, frame = 0, last = 0, playing = false, talking = false, dead = false, quality = 1, slow = 0;
  const bump = (t, length) => t < 0 || t > length ? 0 : Math.sin(Math.PI * t / length);
  const busy = () => smile.want || smile.now > .02 || clock - hopAt < 1 || clock - waveAt < 2 || Math.abs(gaze.tx - gaze.x) + Math.abs(gaze.ty - gaze.y) > .02;

  const draw = still => {
    // Un peu plus fin que l'écran simple, jamais plus de deux points par pixel
    const scale = Math.min(2, Math.max(1.5, devicePixelRatio || 1)) * quality;
    const w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
    const hop = clock - hopAt, wave = clock - waveAt;
    const up = bump(hop - .12, .5), squash = .07 * bump(hop, .16) + .08 * bump(hop - .6, .22);
    const waving = Math.min(1, bump(wave, 1.9) * 2.2), breath = still ? 0 : Math.sin(clock * 1.4);
    const lid = still ? 1 : 1 - .94 * bump((clock + 1.2) % 4.7, .17);
    // Bouche qui parle : deux rythmes mêlés, pour éviter le métronome
    const mouth = talking && !still ? .12 + .3 * Math.sin(clock * 21) * Math.sin(clock * 8.3) : 0;
    canvas.style.transform = up ? `translateY(${(-9 * up).toFixed(2)}%)` : '';
    gl.uniform2f(uniforms.R, w, h);
    gl.uniform4f(uniforms.H, gaze.x * .62, gaze.y * .34, (still ? 0 : Math.sin(clock * .9) * .025) + waving * .1, breath * .025);
    gl.uniform4f(uniforms.B, gaze.x * .26, -.06 * breath - up * .5, -.06 * breath - up * .5 - waving * (1.95 + .26 * Math.sin(wave * 13)), squash);
    gl.uniform4f(uniforms.E, gaze.x * .13, -gaze.y * .07, lid, 1 + .3 * smile.now + .15 * waving + mouth);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  // Appareil lent : on baisse la finesse au lieu de saccader, puis on rend la main au dessin SVG
  const pace = (gap, step) => {
    slow = Math.max(0, slow + (gap > step + 24 ? 1 : -1));
    if (slow < 18) return true;
    slow = 0;
    if (quality <= .5) { stop(); return false; }
    quality = Math.max(.5, quality * .75);
    return true;
  };
  const tick = now => {
    frame = requestAnimationFrame(tick);
    const step = busy() ? 16 : 33, gap = now - last; // 60 images par seconde en interaction, 30 au repos
    if (last && gap < step - 4) return;
    if (last && !pace(gap, step)) return;
    const dt = last ? Math.min(.1, gap / 1000) : 0, ease = 1 - Math.exp(-7 * dt);
    last = now; clock += dt;
    gaze.x += (gaze.tx - gaze.x) * ease; gaze.y += (gaze.ty - gaze.y) * ease;
    smile.now += (smile.want - smile.now) * Math.min(1, ease * 1.5);
    draw();
  };
  const run = () => {
    cancelAnimationFrame(frame); frame = last = 0;
    if (playing && !dead && !document.hidden) frame = requestAnimationFrame(tick);
  };
  const resized = new ResizeObserver(() => { if (uniforms.R && !frame && !dead) draw(true); });
  function stop() {
    if (dead) return;
    dead = true; run();
    resized.disconnect(); document.removeEventListener('visibilitychange', run);
    gl.getExtension('WEBGL_lose_context')?.loseContext(); // libère la carte graphique
    fail();
  }
  canvas.addEventListener('webglcontextlost', stop);
  document.addEventListener('visibilitychange', run);
  resized.observe(canvas);

  const api = {
    draw,
    // Arrêt : une dernière image au repos, yeux ouverts
    play(on) {
      if (on === playing || dead) return;
      playing = on; run();
      if (!on) { hopAt = waveAt = NEVER; smile.now = smile.want; draw(true); }
    },
    look(x, y) { gaze.tx = x; gaze.ty = y; },
    smile(on) { smile.want = on ? 1 : 0; },
    talk(on) { talking = on; },
    hop() { if (playing) hopAt = clock; },
    wave() { if (playing) waveAt = clock; }
  };

  /* ---------- Première image, contrôlée avant de remplacer le dessin ---------- */
  const start = () => {
    if (dead) return;
    // La compilation se fait à côté quand le navigateur le permet : la page reste fluide
    if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) { setTimeout(start, 60); return; }
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { stop(); return; }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    ['R', 'H', 'B', 'E'].forEach(name => { uniforms[name] = gl.getUniformLocation(program, name); });
    gl.viewport(0, 0, canvas.width, canvas.height);
    draw(true);
    if (gl.getError()) stop(); else requestAnimationFrame(() => { if (!dead) ready(api); });
  };
  start();
};
