import * as THREE from "three";

const VERT = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}";
const BLUR = `varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){
vec4 c=texture2D(t,u)*.227;
c+=(texture2D(t,u+d*1.384)+texture2D(t,u-d*1.384))*.316;
c+=(texture2D(t,u+d*3.231)+texture2D(t,u-d*3.231))*.0703;
gl_FragColor=c;}`;
const MIX = `varying vec2 u;uniform sampler2D a,b,c;void main(){
vec3 g=texture2D(a,u).rgb*.5+texture2D(b,u).rgb*.8+texture2D(c,u).rgb*1.15;
gl_FragColor=vec4(pow(g,vec3(.62)),0.);}`;

/**
 * Bloom for a transparent canvas. Only unlit (MeshBasicMaterial) parts glow;
 * everything else is drawn black so it still hides the light behind it.
 */
export class Glow {
  private rt: THREE.WebGLRenderTarget[];
  private black = new THREE.MeshBasicMaterial({ color: "#000", side: THREE.DoubleSide });
  private blur = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: BLUR, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, depthTest: false });
  private mix = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: MIX, uniforms: { a: { value: null }, b: { value: null }, c: { value: null } }, depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  private quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.blur);
  private flat = new THREE.Scene();
  private cam = new THREE.Camera();
  private swapped: [THREE.Mesh, THREE.Material | THREE.Material[]][] = [];
  private hidden: THREE.Object3D[] = [];
  private clear = new THREE.Color();

  constructor(private r: THREE.WebGLRenderer) {
    // [source, then a ping/pong pair for each of three blur widths]
    this.rt = Array.from({ length: 7 }, (_, i) => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: i === 0, samples: 0 }));
    this.quad.frustumCulled = false;
    this.flat.add(this.quad);
  }

  size(w: number, h: number) {
    const set = (i: number, k: number) => this.rt[i].setSize(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k)));
    set(0, 0.36);
    [0.3, 0.15, 0.075].forEach((k, i) => { set(1 + i * 2, k); set(2 + i * 2, k); });
  }

  render(scene: THREE.Scene, cam: THREE.Camera) {
    const { r, rt } = this;
    scene.traverseVisible((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      if (m.userData.decal) this.hidden.push(m);
      else if ((m.material as THREE.Material).type !== "MeshBasicMaterial") {
        this.swapped.push([m, m.material]);
        m.material = this.black;
      }
    });
    for (const o of this.hidden) o.visible = false;
    const alpha = r.getClearAlpha();
    r.getClearColor(this.clear);
    r.setClearColor(0, 0);
    r.setRenderTarget(rt[0]);
    r.render(scene, cam);
    for (const o of this.hidden) o.visible = true;
    for (const [m, mat] of this.swapped) m.material = mat;
    this.hidden.length = this.swapped.length = 0;

    this.quad.material = this.blur;
    let src = rt[0];
    for (let i = 0; i < 3; i++) {
      const a = rt[1 + i * 2], b = rt[2 + i * 2];
      for (const [out, x, y] of [[a, 1, 0], [b, 0, 1]] as const) {
        this.blur.uniforms.t.value = src.texture;
        this.blur.uniforms.d.value.set((x * 1.6) / out.width, (y * 1.6) / out.height);
        r.setRenderTarget(out);
        r.render(this.flat, this.cam);
        src = out;
      }
    }
    this.quad.material = this.mix;
    this.mix.uniforms.a.value = rt[2].texture;
    this.mix.uniforms.b.value = rt[4].texture;
    this.mix.uniforms.c.value = rt[6].texture;
    r.setRenderTarget(null);
    r.autoClear = false;
    r.render(this.flat, this.cam);
    r.autoClear = true;
    r.setClearColor(this.clear, alpha);
  }

  dispose() {
    for (const t of this.rt) t.dispose();
    for (const m of [this.black, this.blur, this.mix]) m.dispose();
    this.quad.geometry.dispose();
  }
}
