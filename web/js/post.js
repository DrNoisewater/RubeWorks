// The camera: contact shade in every corner, glow around bright things, a gentle lens and a colour grade.
// It works from the depth picture alone, so the scene is only drawn once and phones can afford it.
import * as THREE from 'three';
import { BEAM } from './shading.js';
const VS = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }';
const DEP = `uniform sampler2D tD; uniform vec4 lens; // x,y: half-view tangents, z: near, w: far
float lin(vec2 q){ float d=texture2D(tD,q).x; return lens.z*lens.w/(lens.w-(lens.w-lens.z)*d); }
vec3 at(vec2 q){ float z=lin(q); return vec3((q*2.-1.)*lens.xy*z,-z); }`;
const mat = (fs, un, def = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: 'varying vec2 u;\n' + fs, uniforms: Object.fromEntries(Object.entries(un).map(([k, v]) => [k, { value: v }])), defines: def, depthTest: false, depthWrite: false, toneMapped: false });
const V2 = () => new THREE.Vector2(), HF = { type: THREE.HalfFloatType, depthBuffer: false };

export class Post {
  constructor(r) {
    this.r = r; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), null); this.q.frustumCulled = false; this.scene.add(this.q); this.lens = new THREE.Vector4(); this.level = 1;
    this.ao = mat(`${DEP} uniform vec2 px; uniform float proj;
      void main(){ vec3 p=at(u); float z=-p.z; if(z>lens.w*.9){gl_FragColor=vec4(1.);return;}
        vec3 l=at(u-vec2(px.x,0.)),r=at(u+vec2(px.x,0.)),d=at(u-vec2(0.,px.y)),t=at(u+vec2(0.,px.y));
        vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p, dy=abs(d.z-p.z)<abs(t.z-p.z)?p-d:t-p, n=normalize(cross(dx,dy));
        float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831853, s=0.;
        for(int i=0;i<NS;i++){ float k=(float(i)+.5)/float(NS), R=mix(.12,1.25,k), g=a+float(i)*2.39996323; vec2 o=vec2(cos(g),sin(g))*R*proj/z; o.x*=px.x/px.y;
          vec3 v=at(u+o)-p; float vv=dot(v,v), f=max(0.,1.-vv/(R*R*1.7)); s+=f*max(0.,dot(v,n)-.012-.0009*z)/(sqrt(vv)+.02); }
        float o=clamp(1.-s*2.1/float(NS),0.,1.); float e=z/lens.w; gl_FragColor=vec4(o*o,floor(e*255.)/255.,fract(e*255.),1.); }`, { tD: null, lens: this.lens, px: V2(), proj: 1 }, { NS: 10 });
    this.blur = mat(`uniform sampler2D t; uniform vec2 dir; float zz(vec4 c){return c.g+c.b/255.;}
      void main(){ vec4 c=texture2D(t,u); float z=zz(c),s=c.r*.3,w=.3; for(int i=-3;i<=3;i++){ if(i==0)continue; vec4 q=texture2D(t,u+dir*float(i)); float k=exp(-float(i*i)*.16)*.3*max(0.,1.-abs(zz(q)-z)*900.); s+=q.r*k; w+=k; } gl_FragColor=vec4(s/w,c.gb,1.); }`, { t: null, dir: V2() });
    // light that bounces from one thing to the next, and the sunbeams between the lens and the board, at a quarter of the size
    this.air = mat(`${DEP} ${BEAM} uniform sampler2D tC; uniform vec2 px; uniform float proj,shaft; uniform mat4 view; uniform vec3 sun;
      void main(){ vec3 p=at(u); float z=-p.z; if(z>lens.w*.9){gl_FragColor=vec4(0.,0.,0.,z);return;}
        vec3 l=at(u-vec2(px.x,0.)),r=at(u+vec2(px.x,0.)),d=at(u-vec2(0.,px.y)),t=at(u+vec2(0.,px.y));
        vec3 dx=abs(l.z-p.z)<abs(r.z-p.z)?p-l:r-p, dy=abs(d.z-p.z)<abs(t.z-p.z)?p-d:t-p, n=normalize(cross(dx,dy)), g=vec3(0.);
        float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))), a=j*6.2831853;
        for(int i=0;i<NS;i++){ float k=(float(i)+j)/float(NS), R=mix(.2,3.,k*k), h=a+float(i)*2.39996323; vec2 q=u+vec2(cos(h),sin(h))*R*proj/z*vec2(px.x/px.y,1.); if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)continue;
          vec3 v=at(q)-p; float vv=dot(v,v); vec3 e=min(texture2D(tC,q).rgb,vec3(5.)); g+=e*e/(e+.35)*max(0.,dot(v,n)/(sqrt(vv)+.05)-.06)*R/(R*R*.55+.35+max(0.,vv-R*R)*1.5); }
        g*=1./float(NS); float s=0.; if(shaft>0.){ vec3 o=view[3].xyz, w=(view*vec4(p,1.)).xyz, y=w-o; float t0=clamp((13.-o.z)/min(y.z,-.01),0.,1.); for(int i=0;i<8;i++) s+=beam(o+y*mix(t0,1.,(float(i)+j)/8.)); s*=shaft*(1.-t0)*length(y)/8./24.; }
        gl_FragColor=vec4(g+sun*s,z); }`, { tD: null, tC: null, lens: this.lens, px: V2(), proj: 1, shaft: 0, view: new THREE.Matrix4(), sun: new THREE.Color('#ffe9c4') }, { NS: 9 });
    this.soft = mat(`uniform sampler2D t; uniform vec2 dir; void main(){ vec4 c=texture2D(t,u); vec3 s=c.rgb; float w=1.; for(int i=-3;i<=3;i++){ if(i==0)continue; vec4 q=texture2D(t,u+dir*float(i)); float k=exp(-float(i*i)*.12)*max(0.,1.-abs(q.a-c.a)*1.1/(1.+c.a*.012)); s+=q.rgb*k; w+=k; } gl_FragColor=vec4(s/w,c.a); }`, { t: null, dir: V2() });
    this.down = mat(`uniform sampler2D t; uniform vec2 px; uniform float cut; vec3 f(vec2 o){ vec3 c=min(texture2D(t,u+o*px).rgb,vec3(12.)); if(cut>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(cut,cut*2.1,l); } return c; }
      void main(){ gl_FragColor=vec4((f(vec2(0.))*4.+f(vec2(1.,1.))+f(vec2(-1.,1.))+f(vec2(1.,-1.))+f(vec2(-1.,-1.)))/8.,1.); }`, { t: null, px: V2(), cut: 0 });
    this.upm = mat(`uniform sampler2D t,b; uniform vec2 px; void main(){ vec3 s=vec3(0.); s+=texture2D(t,u+vec2(-1.,0.)*px*2.).rgb+texture2D(t,u+vec2(1.,0.)*px*2.).rgb+texture2D(t,u+vec2(0.,1.)*px*2.).rgb+texture2D(t,u+vec2(0.,-1.)*px*2.).rgb; s+=2.*(texture2D(t,u+px).rgb+texture2D(t,u-px).rgb+texture2D(t,u+vec2(px.x,-px.y)).rgb+texture2D(t,u+vec2(-px.x,px.y)).rgb); gl_FragColor=vec4(s/12.*.92+texture2D(b,u).rgb,1.); }`, { t: null, b: null, px: V2() });
    this.fin = mat(`${DEP} uniform sampler2D tC,tA,tB,tG; uniform vec2 px,apx,gpx; uniform float bounce; uniform float expo,glow,dof,focus,vig,time; uniform vec3 warm,cool;
      vec3 tone(vec3 c){ float x=min(c.r,min(c.g,c.b)), o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<.76)return c; float d=.24, n=1.-d*d/(p+d-.76); c*=n/p; float g=1.-1./(.15*(p-n)+1.); return mix(c,vec3(n),g); }
      float shade(float z){ vec4 a=texture2D(tA,u+apx*vec2(-.5,-.5)),b=texture2D(tA,u+apx*vec2(.5,-.5)),c=texture2D(tA,u+apx*vec2(-.5,.5)),d=texture2D(tA,u+apx*vec2(.5,.5)); vec4 e=vec4(a.g+a.b/255.,b.g+b.b/255.,c.g+c.b/255.,d.g+d.b/255.)*lens.w, w=1./(.02+abs(e-z)); return dot(vec4(a.r,b.r,c.r,d.r),w)/dot(w,vec4(1.)); }
      vec3 airy(float z){ vec4 a=texture2D(tG,u+gpx*vec2(-.5,-.5)),b=texture2D(tG,u+gpx*vec2(.5,-.5)),c=texture2D(tG,u+gpx*vec2(-.5,.5)),d=texture2D(tG,u+gpx*vec2(.5,.5)); vec4 w=1./(.04+abs(vec4(a.a,b.a,c.a,d.a)-z)); return (a.rgb*w.x+b.rgb*w.y+c.rgb*w.z+d.rgb*w.w)/dot(w,vec4(1.)); }
      void main(){ float z=lin(u); vec3 c=min(texture2D(tC,u).rgb,vec3(24.)), first=c;
        #ifdef LENS
        float k=clamp(abs(z-focus)/z*dof,0.,1.)*14.; if(k>.6){ vec3 s=c; float w=1., a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.067,.0058))))*6.28; for(int i=0;i<20;i++){ float r=sqrt((float(i)+.5)/20.)*k, g=a+float(i)*2.39996; vec2 q=u+vec2(cos(g),sin(g))*r*px; float zz=lin(q), kk=clamp(abs(zz-focus)/zz*dof,0.,1.)*14.; float m=zz<z-.4&&kk<r?0.:1.; s+=min(texture2D(tC,q).rgb,vec3(5.))*m; w+=m; } c=s/w; }
        #endif
        float lum=dot(c,vec3(.2126,.7152,.0722)), ao=mix(shade(z),1.,smoothstep(1.4,3.,lum)); c*=mix(vec3(ao),vec3(1.),vec3(.1,.04,.03)*(1.-ao)); { vec3 g=airy(z); c+=g*bounce*(first/(max(first.r,max(first.g,first.b))+.22)*.8+.2); } c+=texture2D(tB,u).rgb*glow; c*=expo;
        float l2=dot(c,vec3(.2126,.7152,.0722)); c*=mix(cool,warm,smoothstep(.02,.75,l2)); c=tone(c); c=mix(c,c*c*(3.-2.*c),.24); vec2 q=u-.5; c*=1.-vig*smoothstep(.22,.95,dot(q,q)*2.1);
        c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); c+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)/200.; gl_FragColor=vec4(c,1.); }`,
      { tD: null, lens: this.lens, tC: null, tA: null, tB: null, tG: null, px: V2(), apx: V2(), gpx: V2(), bounce: 0.6, expo: 1, glow: 0.1, dof: 0, focus: 10, vig: 0.35, time: 0, warm: new THREE.Vector3(1.035, 1.005, 0.955), cool: new THREE.Vector3(0.95, 1, 1.06) });
  }
  size(w, h, pr, level) {
    this.free(); this.level = level; const W = Math.max(2, Math.floor(w * pr)), H = Math.max(2, Math.floor(h * pr)), a = level > 1 && pr < 1.6 ? 1 : 0.5; this.W = W; this.H = H;
    this.main = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }); const d = this.main.depthTexture = new THREE.DepthTexture(W, H, THREE.UnsignedIntType); d.minFilter = d.magFilter = THREE.NearestFilter;
    const aw = Math.ceil(W * a), ah = Math.ceil(H * a); this.a1 = new THREE.WebGLRenderTarget(aw, ah, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.a2 = this.a1.clone(); this.aw = aw; this.ah = ah; const n = level > 1 ? 18 : 10; if (this.ao.defines.NS !== n) { this.ao.defines.NS = n; this.ao.needsUpdate = true; }
    const gw = Math.ceil(W / 4), gh = Math.ceil(H / 4), gf = { ...HF, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; this.g1 = new THREE.WebGLRenderTarget(gw, gh, gf); this.g2 = this.g1.clone(); this.gw = gw; this.gh = gh; const gn = level > 1 ? 16 : 9; if (this.air.defines.NS !== gn) { this.air.defines.NS = gn; this.air.needsUpdate = true; }
    this.ch = []; this.cu = []; let x = W, y = H; for (let i = 0; i < 6 && x > 24 && y > 24; i++) { x = Math.ceil(x / 2); y = Math.ceil(y / 2); this.ch.push(new THREE.WebGLRenderTarget(x, y, HF)); this.cu.push(new THREE.WebGLRenderTarget(x, y, HF)); }
  }
  free() { for (const t of [this.main, this.a1, this.a2, this.g1, this.g2, ...(this.ch || []), ...(this.cu || [])]) if (t) t.dispose(); if (this.main && this.main.depthTexture) this.main.depthTexture.dispose(); this.main = null; }
  pass(m, to) { this.q.material = m; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }
  render(scene, cam, o) {
    const r = this.r, M = this.main, auto = r.shadowMap.autoUpdate; r.setRenderTarget(M); r.clear(); r.render(scene, cam); r.shadowMap.autoUpdate = false; const ac = r.autoClear; r.autoClear = false;
    const t = Math.tan(cam.fov * Math.PI / 360); this.lens.set(t * cam.aspect, t, cam.near, cam.far); const D = M.depthTexture;
    let U = this.ao.uniforms; U.tD.value = D; U.px.value.set(1 / this.aw, 1 / this.ah); U.proj.value = 1 / (2 * t); this.pass(this.ao, this.a1);
    U = this.blur.uniforms; U.t.value = this.a1.texture; U.dir.value.set(1 / this.aw, 0); this.pass(this.blur, this.a2); U.t.value = this.a2.texture; U.dir.value.set(0, 1 / this.ah); this.pass(this.blur, this.a1);
    U = this.air.uniforms; U.tD.value = D; U.tC.value = M.texture; U.px.value.set(1 / this.gw, 1 / this.gh); U.proj.value = 1 / (2 * t); U.shaft.value = o.shaft || 0; U.view.value.copy(cam.matrixWorld); if (o.sun) U.sun.value.set(o.sun); this.pass(this.air, this.g1);
    U = this.soft.uniforms; for (const k of [1, 2]) { U.t.value = this.g1.texture; U.dir.value.set(k / this.gw, 0); this.pass(this.soft, this.g2); U.t.value = this.g2.texture; U.dir.value.set(0, k / this.gh); this.pass(this.soft, this.g1); }
    U = this.down.uniforms; let src = M; for (let i = 0; i < this.ch.length; i++) { U.t.value = src.texture; U.px.value.set(1 / src.width, 1 / src.height); U.cut.value = i ? 0 : o.cut || 1.1; this.pass(this.down, this.ch[i]); src = this.ch[i]; }
    U = this.upm.uniforms; for (let i = this.ch.length - 2; i >= 0; i--) { U.t.value = src.texture; U.b.value = this.ch[i].texture; U.px.value.set(1 / src.width, 1 / src.height); this.pass(this.upm, this.cu[i]); src = this.cu[i]; }
    U = this.fin.uniforms; const L = o.dof > 0; if (!!this.fin.defines.LENS !== L) { if (L) this.fin.defines.LENS = 1; else delete this.fin.defines.LENS; this.fin.needsUpdate = true; }
    U.tD.value = D; U.tC.value = M.texture; U.tA.value = this.a1.texture; U.tB.value = src.texture; U.tG.value = this.g1.texture; U.gpx.value.set(1 / this.gw, 1 / this.gh); U.bounce.value = o.bounce ?? 0.6; U.px.value.set(1 / this.W, 1 / this.H); U.apx.value.set(1 / this.aw, 1 / this.ah); U.expo.value = r.toneMappingExposure; U.glow.value = o.glow ?? 0.09; U.dof.value = o.dof || 0; U.focus.value = o.focus || 10; U.vig.value = o.vig ?? 0.34; U.time.value = o.still ? 0 : (performance.now() % 1000) / 10; if (o.warm) { U.warm.value.set(...o.warm); U.cool.value.set(...o.cool); }
    this.pass(this.fin, null); r.autoClear = ac; r.shadowMap.autoUpdate = auto;
  }
}
