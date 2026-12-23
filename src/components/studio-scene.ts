import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { gsap } from "./motion";

export type View = "front" | "side" | "rear" | "wheel" | "cabin";
/** angle around the car, height, distance, and the point the camera looks at */
const VIEWS: Record<View, { a: number; h: number; d: number; t: [number, number, number] }> = {
  front: { a: 0.62, h: 0.16, d: 6.6, t: [0, 0.78, 0] },
  side: { a: Math.PI / 2, h: 0.1, d: 6.9, t: [0, 0.78, 0] },
  rear: { a: 2.5, h: 0.2, d: 6.6, t: [0, 0.78, 0] },
  wheel: { a: 1.12, h: 0.06, d: 3.1, t: [0.55, 0.5, 1.35] },
  cabin: { a: 1.25, h: 0.42, d: 3.5, t: [0.1, 0.72, 0] },
};

/** Long softboxes, like a real car studio. They are what makes paint look like paint. */
function studioLight(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x0a0204);
  const box = (w: number, h: number, x: number, y: number, z: number, color: number, power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(2.2, 13, 0, 7, 0, 0xffffff, 9);
  box(1, 13, -4.5, 5.5, 0, 0xe6f4f2, 5);
  box(1, 13, 4.5, 5.5, 0, 0xe6f4f2, 5);
  box(12, 1.5, 0, 2, 9, 0xdcebe8, 3.4);
  box(12, 1.5, 0, 2.4, -9, 0xff2a3d, 4.5);
  box(16, 5, 11, 1.5, 0, 0x7a0012, 1.6);
  box(16, 5, -11, 1.5, 0, 0x7a0012, 1.6);
  const pm = new THREE.PMREMGenerator(renderer);
  const t = pm.fromScene(s, 0.025).texture;
  pm.dispose();
  s.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); } });
  return t;
}
function glow(inner: string, outer: string) {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d")!, r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, inner); r.addColorStop(0.45, inner.replace(/[\d.]+\)$/, "0.55)")); r.addColorStop(1, outer);
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export async function startStudio(canvas: HTMLCanvasElement, opts: { onProgress: (n: number) => void; calm: boolean }) {
  const phone = innerWidth < 801;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.75 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  const scene = new THREE.Scene();
  scene.environment = studioLight(renderer);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);

  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync("/model/car.glb", (e) => opts.onProgress(Math.min(1, e.loaded / (e.total || 3363348))));
  const car = gltf.scene;
  const body = new THREE.MeshPhysicalMaterial({ color: 0xb00018, metalness: 0.55, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.03 });
  const trim = new THREE.MeshPhysicalMaterial({ color: 0x08080a, metalness: 0.4, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
  const rim = new THREE.MeshStandardMaterial({ color: 0x2a2c31, metalness: 1, roughness: 0.3 });
  const heads: THREE.MeshStandardMaterial[] = [], tails: THREE.MeshStandardMaterial[] = [];
  const swap: Record<string, THREE.Material> = { "Paint 1 Carmine": body, "Paint 2 Carmine": trim, Rim1: rim };
  car.traverse((o) => {
    if (/Emblem|License/.test(o.name)) o.visible = false; // the model's logos are not covered by its licence
    if (!(o instanceof THREE.Mesh)) return;
    const m = o.material as THREE.MeshStandardMaterial;
    if (swap[m.name]) o.material = swap[m.name];
    if (m.name === "Headlight" && !heads.includes(m)) heads.push(m);
    if (m.name === "Brakelight" && !tails.includes(m)) tails.push(m);
    if (m.name === "Tireside") { m.map = null; m.normalMap = null; m.color.set(0x0c0c0d); m.roughness = 0.85; m.needsUpdate = true; }
    if (m.name === "Glass") o.material = new THREE.MeshPhysicalMaterial({ color: 0x0b0d10, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });
  });
  const pivot = new THREE.Group();
  const size = new THREE.Box3().setFromObject(car);
  const mid = size.getCenter(new THREE.Vector3());
  const k = 4.6 / Math.max(size.max.x - size.min.x, size.max.z - size.min.z);
  car.scale.setScalar(k);
  car.position.set(-mid.x * k, -size.min.y * k, -mid.z * k);
  pivot.add(car);
  scene.add(pivot);

  // Polished floor: a mirrored copy under a dark, half-clear sheet.
  let mirror: THREE.Group | null = null;
  if (!phone) {
    mirror = pivot.clone(true) as THREE.Group;
    mirror.scale.y = -1;
    scene.add(mirror);
  }
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.MeshBasicMaterial({ map: glow("rgba(38,2,8,0.9)", "rgba(38,2,8,0)"), transparent: true, depthWrite: false, opacity: phone ? 1 : 0.955 }));
  floor.rotation.x = -Math.PI / 2; floor.renderOrder = 1; scene.add(floor);
  const shade = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 6), new THREE.MeshBasicMaterial({ map: glow("rgba(0,0,0,0.95)", "rgba(0,0,0,0)"), transparent: true, depthWrite: false }));
  shade.rotation.x = -Math.PI / 2; shade.position.y = 0.004; shade.renderOrder = 2; scene.add(shade);

  const all = mirror ? [car, mirror.children[0]] : [car];
  const doors = all.flatMap((c) => [["BodyDoorLColor1", 1], ["BodyDoorRColor1", -1]].map(([n, s]) => ({ o: c.getObjectByName(n as string)!, s: s as number })).filter((d) => d.o).map((d) => ({ ...d, q: d.o.quaternion.clone() })));
  const headPower = heads.map((m) => m.emissiveIntensity), tailPower = tails.map((m) => m.emissiveIntensity);

  const at = { a: VIEWS.front.a - 0.9, h: 0.3, d: 9, x: 0, y: 0.78, z: 0, door: 0, light: 0 };
  let auto = !opts.calm, dirty = true, on = false, dragging = false, vx = 0;
  const euler = new THREE.Quaternion(), axis = new THREE.Vector3(1, 0, 0), out = new THREE.Vector3(0, 0, 1);
  const pose = () => {
    const wide = Math.max(1, (phone ? 1.3 : 1.52) / camera.aspect);
    const d = at.d * wide;
    camera.position.set(at.x + Math.sin(at.a) * Math.cos(at.h) * d, Math.max(0.12, at.y + Math.sin(at.h) * d), at.z + Math.cos(at.a) * Math.cos(at.h) * d);
    camera.lookAt(at.x, at.y, at.z);
    for (const dr of doors) {
      dr.o.quaternion.copy(dr.q).multiply(euler.setFromAxisAngle(out, dr.s * at.door * 0.16)).multiply(euler.setFromAxisAngle(axis, at.door * 0.95));
    }
    heads.forEach((m, i) => (m.emissiveIntensity = headPower[i] * at.light));
    tails.forEach((m, i) => (m.emissiveIntensity = tailPower[i] * (0.25 + at.light)));
  };
  const resize = () => {
    const r = canvas.parentElement!.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); dirty = true;
  };
  resize();
  const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement!);
  const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; dirty = true; }); io.observe(canvas);
  const frame = (_: number, ms: number) => {
    if (!on || document.hidden) return;
    if (auto && !dragging) { at.a += Math.min(ms, 50) * 0.00016; dirty = true; }
    if (!dragging && Math.abs(vx) > 0.0002) { at.a -= vx; vx *= 0.94; dirty = true; }
    if (!dirty) return;
    dirty = false; pose(); renderer.render(scene, camera);
  };
  gsap.ticker.add(frame);
  const go = (to: Partial<typeof at>, duration = 1.4, ease = "power3.inOut") => gsap.to(at, { ...to, duration: opts.calm ? 0 : duration, ease, overwrite: "auto", onUpdate: () => { dirty = true; }, onComplete: () => { dirty = true; } });

  let px = 0, py = 0;
  const down = (e: PointerEvent) => { dragging = true; auto = false; gsap.killTweensOf(at, "a,h"); px = e.clientX; py = e.clientY; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => {
    if (!dragging) return;
    vx = (e.clientX - px) * 0.006; at.a -= vx;
    if (e.pointerType === "mouse") at.h = Math.min(0.95, Math.max(-0.02, at.h + (e.clientY - py) * 0.004));
    px = e.clientX; py = e.clientY; dirty = true;
  };
  const up = () => (dragging = false);
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);

  const near = (a: number) => { const t = Math.PI * 2; return at.a + ((((a - at.a) % t) + t * 1.5) % t) - Math.PI; };
  go({ a: VIEWS.front.a, h: VIEWS.front.h, d: VIEWS.front.d }, 2.4, "expo.out");
  go({ light: 1 }, 0.9, "steps(5)");
  return {
    view(v: View) { auto = false; vx = 0; const s = VIEWS[v]; go({ a: near(s.a), h: s.h, d: s.d, x: s.t[0], y: s.t[1], z: s.t[2] }); },
    turn(by: number) { auto = false; go({ a: at.a + by }, 0.7, "power2.out"); },
    paint(hex: string, matte: boolean) {
      const c = new THREE.Color(hex);
      gsap.to(body.color, { r: c.r, g: c.g, b: c.b, duration: opts.calm ? 0 : 0.7, onUpdate: () => { dirty = true; } });
      gsap.to(body, { roughness: matte ? 0.55 : 0.34, clearcoat: matte ? 0 : 1, duration: opts.calm ? 0 : 0.7, onUpdate: () => { dirty = true; } });
    },
    rims(hex: string) { rim.color.set(hex); dirty = true; },
    doors(open: boolean) { go({ door: open ? 1 : 0 }, 1.5, "power2.inOut"); },
    lights(lit: boolean) { go({ light: lit ? 1 : 0 }, 0.5, lit ? "steps(4)" : "power2.out"); },
    stop() {
      gsap.ticker.remove(frame); gsap.killTweensOf(at); ro.disconnect(); io.disconnect();
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); for (const m of [o.material].flat()) m.dispose(); } });
      scene.environment?.dispose(); renderer.dispose();
    },
  };
}
export type StudioApi = Awaited<ReturnType<typeof startStudio>>;
