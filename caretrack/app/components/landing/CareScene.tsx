"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, ShieldCheck, FileText, Sparkles } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Original decorative 3D artwork. All essential content lives in the HTML. */
export default function CareScene({ reducedMotion }: { reducedMotion: boolean }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion || motion.matches) { setReady(false); return; }
    let disposed = false;
    let cleanupScene: (() => void) | undefined;
    let requested = false;
    let generation = 0;
    let inView = false;
    let setVisibility: ((visible: boolean) => void) | undefined;

    const load = async () => {
      if (requested || disposed || motion.matches) return;
      requested = true;
      const run = ++generation;
      // Create no WebGL context and download no 3D bundle until this panel is near view.
      const context = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "low-power" });
      if (!context) return;
      try {
        const [THREE, tween] = await Promise.all([import("three"), import("@tweenjs/tween.js")]);
        if (disposed || motion.matches || run !== generation) return;
        const renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: false });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(33, 1, .1, 100);
        camera.position.set(0, 0, 10.6);
        const group = new THREE.Group();
        scene.add(group);
        scene.add(new THREE.HemisphereLight(0xffffff, 0x9cbcff, 2.5));
        const light = new THREE.DirectionalLight(0xffffff, 2.2);
        light.position.set(-3, 5, 8);
        scene.add(light);
        const rimLight = new THREE.DirectionalLight(0x7da9ff, 1.1);
        rimLight.position.set(5, -2, 3);
        scene.add(rimLight);

        const blue = new THREE.MeshLambertMaterial({ color: 0x2563eb });
        const bright = new THREE.MeshLambertMaterial({ color: 0x78a9ff });
        const white = new THREE.MeshLambertMaterial({ color: 0xffffff });
        const pale = new THREE.MeshLambertMaterial({ color: 0xc9dfff });
        const geometries: import("three").BufferGeometry[] = [];
        const shape = (w: number, h: number, r: number) => {
          const x = -w / 2, y = -h / 2;
          const s = new THREE.Shape();
          s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
          s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
          s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
          s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
          return s;
        };
        const rounded = (w: number, h: number, depth: number, material: import("three").Material) => {
          const geometry = new THREE.ExtrudeGeometry(shape(w, h, Math.min(w, h) * .13), { depth, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 2, curveSegments: 8 });
          geometry.center(); geometries.push(geometry);
          return new THREE.Mesh(geometry, material);
        };
        // A dimensional care mark, orbit lines and small abstract record cards.
        const medallionGeometry = new THREE.CylinderGeometry(1.02, 1.02, .22, 64);
        geometries.push(medallionGeometry);
        const medallion = new THREE.Mesh(medallionGeometry, blue);
        medallion.rotation.x = Math.PI / 2;
        group.add(medallion);
        const heartShape = new THREE.Shape();
        heartShape.moveTo(0, -.48);
        heartShape.bezierCurveTo(-.2, -.3, -.63, -.02, -.63, .27);
        heartShape.bezierCurveTo(-.63, .58, -.23, .68, 0, .37);
        heartShape.bezierCurveTo(.23, .68, .63, .58, .63, .27);
        heartShape.bezierCurveTo(.63, -.02, .2, -.3, 0, -.48);
        const heartGeometry = new THREE.ExtrudeGeometry(heartShape, { depth: .1, bevelEnabled: true, bevelThickness: .03, bevelSize: .035, bevelSegments: 3, curveSegments: 18 });
        geometries.push(heartGeometry);
        const heart = new THREE.Mesh(heartGeometry, white);
        heart.position.z = .13;
        group.add(heart);
        [1.55, 1.95].forEach((radius, index) => {
          const geometry = new THREE.TorusGeometry(radius, index ? .012 : .018, 8, 100);
          geometries.push(geometry);
          const ring = new THREE.Mesh(geometry, index ? pale : bright);
          ring.rotation.x = index ? .35 : -.15;
          ring.rotation.y = index ? -.22 : .15;
          ring.position.z = -.12;
          group.add(ring);
        });
        const card = (x: number, y: number, z: number, rotation: number, kind: "profile" | "care" | "report") => {
          const panel = new THREE.Group();
          panel.add(rounded(1.08, .76, .08, white));
          const badge = rounded(.24, .24, .03, kind === "care" ? blue : bright);
          badge.position.set(-.31, .16, .075); panel.add(badge);
          for (let i = 0; i < 3; i++) {
            const line = rounded(i === 2 ? .42 : .66, .035, .02, i === 0 ? bright : pale);
            line.position.set(i === 2 ? -.1 : .02, -.02 - i * .13, .075); panel.add(line);
          }
          panel.position.set(x, y, z); panel.rotation.z = rotation;
          group.add(panel); return panel;
        };
        const cards = [card(-1.65, .83, .45, .17, "profile"), card(1.62, .68, .55, -.14, "care"), card(.88, -1.56, .36, .12, "report")];
        const sphereGeometry = new THREE.SphereGeometry(.085, 18, 12); geometries.push(sphereGeometry);
        [[-1.85, -.65, .3], [1.15, 1.7, .1], [-.85, -1.8, .2]].forEach(([x, y, z], index) => {
          const dot = new THREE.Mesh(sphereGeometry, index === 0 ? blue : bright);
          dot.position.set(x, y, z); group.add(dot);
        });
        let frame = 0;
        let visible = inView;
        let lost = false;
        const tilt = { x: 0, y: 0 };
        // GSAP owns the scroll scalar; tween.js owns only the pointer scalar.
        gsap.registerPlugin(ScrollTrigger);
        const scrollMotion = { phase: 0 };
        const scrollTween = gsap.to(scrollMotion, { phase: 1, ease: "none", scrollTrigger: { trigger: stage, start: "top bottom", end: "bottom top", scrub: 1 } });
        let tiltTween: InstanceType<typeof tween.Tween<typeof tilt>> | undefined;
        const resize = () => {
          const width = stage.clientWidth, height = stage.clientHeight;
          if (!width || !height) return;
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.position.z = width < 430 ? 12.7 : 10.6;
          camera.updateProjectionMatrix();
        };
        const draw = (time: number) => {
          if (!visible || document.hidden || motion.matches || lost) { frame = 0; return; }
          tiltTween?.update(time);
          const t = time * .001;
          group.rotation.y = .20 + tilt.x + (scrollMotion.phase - .5) * .28 + Math.sin(t * .35) * .10;
          group.rotation.x = -.10 + tilt.y + Math.cos(t * .28) * .055;
          cards.forEach((item, i) => { item.position.y = [ .83, .68, -1.56 ][i] + Math.sin(t * .8 + i) * .08; });
          renderer.render(scene, camera);
          frame = requestAnimationFrame(draw);
        };
        const start = () => { if (!frame && visible && !document.hidden && !motion.matches && !lost) frame = requestAnimationFrame(draw); };
        setVisibility = next => { visible = next; if (next) start(); else { cancelAnimationFrame(frame); frame = 0; } };
        const onPointer = (event: PointerEvent) => {
          if (event.pointerType !== "mouse" || motion.matches) return;
          const rect = stage.getBoundingClientRect();
          tiltTween?.stop();
          tiltTween = new tween.Tween(tilt).to({ x: ((event.clientX - rect.left) / rect.width - .5) * .35, y: -((event.clientY - rect.top) / rect.height - .5) * .2 }, 650).easing(tween.Easing.Quadratic.Out).start();
        };
        const onLeave = () => { tiltTween?.stop(); tiltTween = new tween.Tween(tilt).to({ x: 0, y: 0 }, 700).easing(tween.Easing.Quadratic.Out).start(); };
        const onVisibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else start(); };
        const onLost = (event: Event) => { event.preventDefault(); lost = true; cancelAnimationFrame(frame); frame = 0; setReady(false); };
        const resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(stage);
        stage.addEventListener("pointermove", onPointer);
        stage.addEventListener("pointerleave", onLeave);
        document.addEventListener("visibilitychange", onVisibility);
        canvas.addEventListener("webglcontextlost", onLost);
        resize(); renderer.render(scene, camera); setReady(true); start();
        cleanupScene = () => {
          cancelAnimationFrame(frame); tiltTween?.stop(); scrollTween.scrollTrigger?.kill(); scrollTween.kill(); resizeObserver.disconnect();
          stage.removeEventListener("pointermove", onPointer); stage.removeEventListener("pointerleave", onLeave);
          document.removeEventListener("visibilitychange", onVisibility); canvas.removeEventListener("webglcontextlost", onLost);
          geometries.forEach(geometry => geometry.dispose()); [blue, bright, white, pale].forEach(material => material.dispose());
          renderer.dispose(); setVisibility = undefined;
        };
      } catch {
        // The CSS illustration is the intended fallback, not an error screen.
        if (!disposed && run === generation) setReady(false);
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) void load();
      setVisibility?.(inView);
    }, { rootMargin: "150px" });
    observer.observe(stage);
    return () => { disposed = true; observer.disconnect(); cleanupScene?.(); };
  }, [reducedMotion]);

  return <div className="ct-care-stage" ref={stageRef} data-scene-ready={ready ? "true" : "false"}>
    <div className="ct-care-stage-top"><span>THE CARE CONNECTION</span><Sparkles size={16}/></div>
    <div className="ct-care-fallback" aria-hidden="true"><div className="ct-care-fallback-ring"><span><Heart fill="currentColor" size={42}/></span></div><div className="ct-care-fallback-card ct-care-fallback-card-one"><ShieldCheck size={19}/><i/><i/></div><div className="ct-care-fallback-card ct-care-fallback-card-two"><FileText size={19}/><i/><i/></div></div>
    <canvas ref={canvasRef} className="ct-care-canvas" aria-hidden="true" />
    <div className="ct-care-stage-bottom"><span>PEOPLE · PROGRESS · POSSIBILITY</span><span className="ct-care-interaction">MOVE TO EXPLORE ↗</span></div>
  </div>;
}
