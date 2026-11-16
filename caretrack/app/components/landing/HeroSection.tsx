"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animate, random } from "animejs";
import Link from "next/link";
import { motion } from "framer-motion";
import TypingEffect from "@/app/components/landing/TypingEffect";
import AnimatedCounter from "@/app/components/landing/AnimatedCounter";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export default function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);

  // ── WebGL / GLSL background (subtle gradient) ──
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 7;

    const vertexShader = `
      varying vec2 vUv;
      varying vec3 vPosition;
      void main() {
        vUv = uv;
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      uniform float uTime;
      uniform vec2 uResolution;
      varying vec2 vUv;

      float random(vec2 st) {
        return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
      }

      float noise(vec2 st) {
        vec2 i = floor(st);
        vec2 f = fract(st);
        float a = random(i);
        float b = random(i + vec2(1.0, 0.0));
        float c = random(i + vec2(0.0, 1.0));
        float d = random(i + vec2(1.0, 1.0));
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
      }

      void main() {
        vec2 uv = vUv;
        float n = noise(uv * 1.5 + uTime * 0.08);
        float n2 = noise(uv * 3.0 - uTime * 0.05);
        vec3 color1 = vec3(0.97, 0.98, 1.0);
        vec3 color2 = vec3(0.92, 0.95, 1.0);
        vec3 color3 = vec3(0.88, 0.92, 0.98);
        float layer1 = smoothstep(0.45, 0.65, n);
        float layer2 = smoothstep(0.35, 0.55, n2);
        vec3 color = mix(color1, color2, layer1);
        color = mix(color, color3, layer2 * 0.25);
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const geometry = new THREE.PlaneGeometry(16, 16, 32, 32);
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      },
      transparent: true,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    let frameId: number;
    const tick = (time: number) => {
      material.uniforms.uTime.value = time * 0.001;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tick);
    };
    tick(0);

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    setIsReady(true);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", handleResize);
      renderer.dispose();
      material.dispose();
      geometry.dispose();
    };
  }, []);

  // ── Entrance animations ──
  useEffect(() => {
    if (!isReady) return undefined;
    let tl: gsap.core.Timeline | null = null;
    tl = gsap.timeline();
    tl.from(".hero-badge", {
      y: 20,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
    })
      .from(
        ".hero-title-char",
        {
          y: 40,
          opacity: 0,
          duration: 0.7,
          stagger: 0.04,
          ease: "back.out(1.4)",
        },
        "-=0.2"
      )
      .from(
        ".hero-subtitle",
        { y: 20, opacity: 0, duration: 0.7, ease: "power3.out" },
        "-=0.6"
      )
      .from(
        ".hero-cta-group",
        { y: 20, opacity: 0, duration: 0.7, ease: "power3.out" },
        "-=0.5"
      )
      .from(
        ".hero-stat",
        { y: 30, opacity: 0, duration: 0.7, stagger: 0.12, ease: "power3.out" },
        "-=0.7"
      )
      .from(".hero-scroll", { y: 20, opacity: 0, duration: 0.7, ease: "power3.out" }, "-=0.4");
    return () => {
      if (tl) tl.kill();
    };
  }, [isReady]);

  // ── Anime.js cursor particles (subtle) ──
  useEffect(() => {
    const particles: HTMLElement[] = [];

    const createParticle = (x: number, y: number) => {
      const p = document.createElement("div");
      p.className = "hero-particle";
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      document.body.appendChild(p);
      particles.push(p);

      animate(p, {
        translateX: () => random(-80, 80),
        translateY: () => random(-80, 80),
        opacity: [1, 0],
        scale: [0, 1, 0],
        duration: 1800,
        easing: "cubicBezier(0.19, 1, 0.22, 1)",
        complete: () => p.remove(),
      });
    };

    const handleMove = (e: MouseEvent) => {
      if (Math.random() > 0.9) createParticle(e.clientX, e.clientY);
    };

    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  const heroTitle = "CareTrack";
  const titleChars = heroTitle.split("").map((char, i) => (
    <span key={i} className="hero-title-char inline-block relative">
      {char}
    </span>
  ));

  const stats = [
    { label: "Watoto walihosajiliwa", target: 2847 },
    { label: "Mafanyakazi walihasirika", target: 156 },
    { label: "Mipango ya matibabu", target: 1240 },
    { label: "Vifurushi vya usalama", target: 89 },
  ];

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* WebGL Canvas background */}
      <div className="absolute inset-0 z-0">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Subtle glow */}
      <div className="absolute top-[-10%] left-[-5%] w-[500px] h-[500px] bg-blue-50/40 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-50/40 rounded-full blur-[120px] pointer-events-none" />

      {/* Content */}
      <div className="relative z-10 mx-auto px-6 max-w-5xl text-center">
        <div className="hero-badge inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white backdrop-blur border border-slate-200 text-blue-600 text-xs font-bold tracking-widest uppercase mb-12 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Premium Care Platform</span>
        </div>

        <h1 className="text-6xl md:text-8xl font-black text-slate-900 mb-10 tracking-tight leading-none">
          {titleChars}
        </h1>

        <div className="max-w-xl mx-auto mb-14">
          <TypingEffect
            text="Mfumo wa kisasa wa kuendesha vituo vya watoto na afisa wa afya — recordings za mtandao-chini, analytics za real-time, na usambazaji wa reports kwa wakati."
            speed={40}
            className="text-lg md:text-xl text-slate-600 font-light leading-relaxed"
            color="#374151"
          />
        </div>

        <div className="hero-cta-group flex flex-col sm:flex-row items-center justify-center gap-5">
          <Link href="/dashboard" className="px-10 py-5 bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-2xl transition-all shadow-xl shadow-blue-600/25 hover:shadow-blue-600/40 transform hover:-translate-y-0.5 group flex items-center gap-3">
            Onyesha Dashboard
            <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
          </Link>
          <Link href="#features" className="px-10 py-5 bg-white hover:bg-slate-50 text-slate-900 font-bold rounded-2xl transition-all border border-slate-200 shadow-sm transform hover:-translate-y-0.5">
            Tazama Features
          </Link>
        </div>

        {/* Animated counters row */}
        <div className="mt-24 flex flex-col sm:flex-row justify-center gap-10 items-start sm:items-center">
          {stats.map((stat, i) => (
            <AnimatedCounter key={i} target={stat.target} label={stat.label} className="hero-stat" duration={2600} />
          ))}
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10">
          <motion.div
            animate={{ y: [0, 12, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="hero-scroll text-slate-500 text-sm font-medium flex items-center gap-2"
          >
            Scroll kuangalia zaidi <span>↓</span>
          </motion.div>
        </div>
      </div>

      <style jsx>{`
        .hero-particle {
          position: fixed;
          border-radius: 50%;
          background: rgba(59, 130, 246, 0.35);
          pointer-events: none;
          z-index: 40;
        }
      `}</style>
    </section>
  );
}
