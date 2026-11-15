"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animate, random } from "animejs";
import Link from "next/link";
import TypingEffect from "@/app/components/landing/TypingEffect";
import AnimatedCounter from "@/app/components/landing/AnimatedCounter";

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);

  // ── WebGL / GLSL background ──
  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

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
        float n = noise(uv * 3.0 + uTime * 0.2);
        float n2 = noise(uv * 6.0 - uTime * 0.15);
        vec3 color1 = vec3(0.08, 0.12, 0.25);
        vec3 color2 = vec3(0.15, 0.25, 0.55);
        vec3 color3 = vec3(0.25, 0.40, 0.75);

        float layer1 = smoothstep(0.3, 0.7, n);
        float layer2 = smoothstep(0.2, 0.6, n2);

        vec3 color = mix(color1, color2, layer1);
        color = mix(color, color3, layer2 * 0.4);

        float dist = distance(uv, vec2(0.5));
        color *= 1.0 - dist * 0.25;

        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const geometry = new THREE.PlaneGeometry(10, 10, 32, 32);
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
      material.uniforms.uResolution.value.set(window.innerWidth, window.innerHeight);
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

  // ── GSAP entrance animations ──
  useEffect(() => {
    if (!isReady) return undefined;

    let tl: gsap.core.Timeline | null = null;
    tl = gsap.timeline();

    tl.from(".hero-badge", {
      y: 20,
      opacity: 0,
      duration: 0.6,
      ease: "power3.out",
    })
      .from(".hero-title-char", {
        y: 40,
        opacity: 0,
        duration: 0.5,
        stagger: 0.04,
        ease: "back.out(1.7)",
      })
      .from(".hero-subtitle", {
        y: 20,
        opacity: 0,
        duration: 0.5,
        ease: "power3.out",
      }, "-=0.4")
      .from(".hero-cta-group", {
        y: 20,
        opacity: 0,
        duration: 0.5,
        ease: "power3.out",
      }, "-=0.3")
      .from(".hero-stat", {
        y: 30,
        opacity: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: "power3.out",
      }, "-=0.5");

    return () => {
      if (tl) tl.kill();
    };
  }, [isReady]);

  // ── Anime.js floating cursor particles ──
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
        translateX: () => random(-100, 100),
        translateY: () => random(-100, 100),
        opacity: [1, 0],
        scale: [0, 1, 0],
        duration: 1400,
        easing: "cubicBezier(0.19, 1, 0.22, 1)",
        complete: () => p.remove(),
      });
    };

    const handleMove = (e: MouseEvent) => {
      if (Math.random() > 0.75) createParticle(e.clientX, e.clientY);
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

      {/* Glow orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Overlay gradient */}
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/75 via-transparent to-black/85" />

      {/* Content */}
      <div className="relative z-20 mx-auto px-6 max-w-7xl text-center">
        <div className="hero-badge inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-sm font-medium tracking-wide mb-10">
          <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse" />
          <span className="text-xs font-bold tracking-widest uppercase">Premium Healthcare Platform</span>
        </div>

        <h1 className="text-6xl md:text-8xl font-extrabold text-white tracking-tight mb-8 leading-tight">
          {titleChars}
        </h1>

        <div className="max-w-2xl mx-auto mb-12">
          <TypingEffect
            text="Mfumo wa kisasa wa kuendesha vituo vya watoto — yenye recordings za mtandao-chini, analytics za real-time, na usambazaji wa reports."
            speed={40}
            className="text-xl md:text-2xl text-white/90 font-light leading-relaxed"
            color="#ffffff"
          />
        </div>

        <div className="hero-cta-group flex flex-col sm:flex-row items-center justify-center gap-5">
          <Link href="/dashboard" className="px-10 py-5 bg-gradient-to-br from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-2xl transition-all shadow-2xl shadow-blue-500/30 hover:shadow-blue-500/50 transform hover:-translate-y-1 group">
            Onyesha Dashboard
            <svg className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
          </Link>
          <Link href="#features" className="px-10 py-5 bg-white/10 hover:bg-white/20 text-white font-bold rounded-2xl transition-all border border-white/20 backdrop-blur-sm transform hover:-translate-y-1">
            Tazama Features
          </Link>
        </div>

        {/* Animated counters row */}
        <div className="mt-20 flex flex-col sm:flex-row justify-center gap-10 items-start sm:items-center">
          {stats.map((stat, i) => (
            <AnimatedCounter key={i} target={stat.target} label={stat.label} className="hero-stat" duration={2200} />
          ))}
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 animate-bounce">
          <motion.div
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="text-white/60 text-sm"
          >
            Scroll kuangalia zaidi ↓
          </motion.div>
        </div>
      </div>
    </section>
  );
}
