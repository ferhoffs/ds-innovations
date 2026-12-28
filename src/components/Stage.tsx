"use client";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { bass, readLevel } from "@/lib/bass";
import type { StageState } from "@/three/state";
import { Glow } from "@/three/glow";
import { addLights, buildLightRig, buildSteering, buildSub, buildWheel, explode, makeMaterials } from "@/three/models";

export default function Stage({ state }: { state: RefObject<StageState> }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    let r: THREE.WebGLRenderer;
    try {
      r = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    } catch {
      window.dispatchEvent(new Event("stage:ready"));
      return; // No WebGL: the page still reads without the object
    }
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    el.append(r.domElement);
    r.domElement.className = "block h-full w-full";

    const scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r);
    const env = pm.fromScene(buildLightRig(), 0.01);
    scene.environment = env.texture;
    addLights(scene);
    const mats = makeMaterials();
    // Only the subwoofer is needed for the first screen. The rest follows once the intro is out of the way.
    const objs: THREE.Group[] = [buildSub(mats)];
    const pivot = new THREE.Group();
    pivot.add(objs[0]);
    let brakes: THREE.Object3D | undefined;
    let rest = 0;
    const buildRest = () => {
      rest = window.setTimeout(() => {
        objs.push(buildSteering(mats), buildWheel(mats, "split"));
        objs[1].getObjectByName("leds")!.children.forEach((l) => leds.push((l as THREE.Mesh).material as THREE.MeshBasicMaterial));
        brakes = objs[2].getObjectByName("brakes");
        objs[1].visible = objs[2].visible = false;
        pivot.add(objs[1], objs[2]);
        const warm = new THREE.Group();
        warm.add(objs[1].clone(), objs[2].clone());
        warm.traverse((o) => { o.visible = true; });
        void r.compileAsync(warm, cam, scene);
      }, 250);
    };
    scene.add(pivot);
    const cone = objs[0].getObjectByName("cone")!;
    const cam = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    cam.position.z = 6;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const glow = new Glow(r);
    const leds: THREE.MeshBasicMaterial[] = [];

    // Pressure waves that leave the subwoofer on the beat
    const waves = Array.from({ length: 4 }, () => {
      const w = new THREE.Mesh(new THREE.TorusGeometry(1, 0.006, 8, 160), new THREE.MeshBasicMaterial({ color: "#ff4a12", transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
      w.position.z = -0.16;
      w.userData.age = 1;
      pivot.add(w);
      return w;
    });
    let lastWave = 0, prevLv = 0, then = 0;

    let vw = 1, vh = 1;
    const size = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      r.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 2 : 1.5));
      r.setSize(w, h, false);
      glow.size(r.domElement.width, r.domElement.height);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      vh = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      vw = vh * cam.aspect;
    };
    const ro = new ResizeObserver(size);
    ro.observe(el);
    size();

    let px = 0, py = 0, tx = 0, ty = 0, raf = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const s = state.current;
      const t = calm ? 0 : now / 1000;
      px += (tx - px) * 0.06;
      py += (ty - py) * 0.06;
      const k = Math.min(objs.length - 1, Math.max(0, Math.round(s.side)));
      objs.forEach((o, i) => (o.visible = i === k));
      pivot.position.set(s.x * vw, s.y * vh + Math.sin(t * 0.8) * 0.018, 0);
      pivot.scale.setScalar(Math.max(0.001, s.scale * (0.55 + 0.45 * s.enter)));
      pivot.rotation.set(-0.08 + py * 0.12, (s.side - k) * Math.PI + s.turn - 0.32 + px * 0.28 + Math.sin(t * 0.5) * 0.06 - (1 - s.enter) * 2.6, 0);
      const lv = readLevel(now);
      cone.position.z = calm ? 0 : (lv - 0.2) * (bass.playing ? 0.13 : 0.06);
      if (objs.length > 1) {
        objs[1].rotation.z = -px * 0.45 + Math.sin(t * 0.6) * 0.04;
        objs[2].rotation.z = s.roll - t * 0.25;
        brakes!.rotation.z = -objs[2].rotation.z;
      }
      if (k !== 1) explode(objs[k], s.explode);

      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      const beat = bass.playing ? lv > 0.42 && lv - prevLv > 0.05 && now - lastWave > 260 : now - lastWave > 2600;
      prevLv = lv;
      const calmNow = calm || k !== 0 || s.explode > 0.05;
      if (beat && !calmNow) {
        const free = waves.find((w) => w.userData.age >= 1);
        if (free) free.userData.age = 0;
        lastWave = now;
      }
      for (const w of waves) {
        w.userData.age = calmNow ? 1 : Math.min(1, w.userData.age + dt / 1.5);
        const a = w.userData.age;
        w.visible = a < 1;
        w.scale.setScalar(0.98 + 0.85 * (1 - (1 - a) ** 2));
        w.material.opacity = (1 - a) ** 2 * (bass.playing ? 0.95 : 0.5);
      }

      // Shift lights sweep up from both ends
      const lit = calm ? 11 : 12.5 * (0.5 + 0.5 * Math.sin(t * 2.4));
      leds.forEach((m, i) => m.color.set(i < lit ? (i > 8 ? "#fff0c0" : i > 5 ? "#ff8a1f" : "#ff3b0a") : "#1c0803"));

      r.render(scene, cam);
      glow.render(scene, cam);
    };
    const cl = document.documentElement.classList;
    if (cl.contains("no-intro") || cl.contains("intro-done")) buildRest();
    else window.addEventListener("scroll:unlock", buildRest, { once: true });
    // First draw compiles the shaders, so nothing hitches when the intro lifts
    r.render(scene, cam);
    glow.render(scene, cam);
    window.dispatchEvent(new Event("stage:ready"));

    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) raf = requestAnimationFrame(frame);
    });
    io.observe(el);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(rest);
      window.removeEventListener("scroll:unlock", buildRest);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        const mat = m.material as THREE.MeshPhysicalMaterial;
        mat.map?.dispose();
        mat.bumpMap?.dispose();
        mat.emissiveMap?.dispose();
        mat.dispose();
      });
      glow.dispose();
      env.dispose();
      pm.dispose();
      r.dispose();
      r.domElement.remove();
    };
  }, [state]);

  return <div ref={host} aria-hidden="true" className="h-full w-full" />;
}
