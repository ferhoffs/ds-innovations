"use client";
import { useEffect, useRef } from "react";
import { readLevel } from "@/lib/bass";

const VERT = "attribute vec2 p;varying vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
const FRAG = `precision highp float;varying vec2 u;uniform float t,l,n,gain,shape;uniform vec2 m;
float h1(float x){return fract(sin(x*91.7)*4373.5);}
void main(){
  float x=u.x*n;float f=fract(x);float i=floor(x);float c=(i+.5)/n;
  float ramp=shape<.5?pow(c,1.7):pow(abs(c-.5)*2.,1.5);
  float beat=l*(.35+.65*h1(i))*(.5+.5*sin(i*1.7+t*2.));
  float near=exp(-pow((c-m.x)*7.,2.))*.16*m.y;
  float top=.07+ramp*.6+beat*.42+near+.035*sin(i*.9+t*.7)
    +shape*(.09*sin(c*11.-t*1.1)+.05*sin(c*23.+t*.8));
  // The waves can push a bar below the floor. Unclamped, the fade flips and the whole column lights up
  top=max(top,.01);
  float v=1.-smoothstep(top*.1,top,u.y);
  float saw=pow(f,2.2)*(1.-smoothstep(.985,1.,f));
  float e=saw*v*(.35+ramp*.95+l*.5+near*2.);
  vec3 q=mix(vec3(.42,.015,0.),vec3(1.,.17,.01),smoothstep(0.,.45,e));
  q=mix(q,vec3(1.,.56,.08),smoothstep(.4,.85,e));
  q=mix(q,vec3(1.,.93,.66),smoothstep(.85,1.35,e));
  float a=clamp(e*1.5,0.,1.)*gain;
  gl_FragColor=vec4(q*a,a);
}`;

/** Bank of vertical light bars driven by the shared bass level and the pointer. */
export function LightBars({ className, count = 34, gain = 1, shape = "rise" }: { className?: string; count?: number; gain?: number; shape?: "rise" | "valley" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!;
    const gl = c.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const pr = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (k: string) => gl.getUniformLocation(pr, k);
    const [ut, ul, un, ug, us, um] = ["t", "l", "n", "gain", "shape", "m"].map(U);
    gl.uniform1f(ug, gain);
    gl.uniform1f(us, shape === "rise" ? 0 : 1);

    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let mx = 0.5, my = 0, tx = 0.5, ty = 0;
    const draw = (now: number) => {
      mx += (tx - mx) * 0.08;
      my += (ty - my) * 0.05;
      gl.uniform1f(ut, calm ? 0 : now / 1000);
      gl.uniform1f(ul, readLevel(now));
      gl.uniform2f(um, mx, my);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (!calm) raf = requestAnimationFrame(draw);
    };
    const size = () => {
      const d = Math.min(devicePixelRatio, 1.5);
      const w = Math.max(1, Math.round(c.clientWidth * d));
      const h = Math.max(1, Math.round(c.clientHeight * d));
      // Setting the size clears the canvas, so do it only when it changed and repaint at once
      if (c.width === w && c.height === h) return;
      c.width = w;
      c.height = h;
      gl.viewport(0, 0, c.width, c.height);
      gl.uniform1f(un, c.clientWidth < 700 ? Math.round(count * 0.5) : count);
      cancelAnimationFrame(raf);
      draw(calm ? 0 : performance.now());
    };
    const ro = new ResizeObserver(size);
    ro.observe(c);
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !calm) raf = requestAnimationFrame(draw);
    });
    io.observe(c);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX / innerWidth;
      ty = 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, [count, gain, shape]);
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none block h-full w-full ${className ?? ""}`} />;
}
