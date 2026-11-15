"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animate, random } from "animejs";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);

export default function HeroSection() {
  // SSR guard — browser APIs tuu
  if (typeof window === "undefined") {
    return null;
  }

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);

  // ── WebGL / GLSL background with Three.js ──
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
    camera.position.z = 5;

    // Custom GLSL shader material — flowing gradient field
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
      varying vec3 vPosition;

      // Classic 2D Perlin Noise (GLSL)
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
        vec3 color1 = vec3(0.12, 0.18, 0.35); // deep blue
        vec3 color2 = vec3(0.20, 0.35, 0.65); // soft blue
        vec3 color3 = vec3(0.35, 0.55, 0.85); // light blue

        float layer1 = smoothstep(0.3, 0.7, n);
        float layer2 = smoothstep(0.2, 0.6, n2);

        vec3 color = mix(color1, color2, layer1);
        color = mix(color, color3, layer2 * 0.5);

        // Add subtle vignette
        float dist = distance(uv, vec2(0.5));
        color *= 1.0 - dist * 0.3;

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
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    let frameId: number;
    const animate = (time: number) => {
      material.uniforms.uTime.value = time * 0.001;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate(0);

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

    const tl = gsap.timeline();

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
        stagger: 0.03,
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
      tl.kill();
    };
  }, [isReady]);

  // ── Anime.js floating cursor particles ──
  useEffect(() => {
    const particles: HTMLElement[] = [];
    const particleCount = 12;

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
        duration: 1200,
        easing: "cubicBezier(0.19, 1, 0.22, 1)",
        complete: () => p.remove(),
      });
    };

    const handleMove = (e: MouseEvent) => {
      if (Math.random() > 0.7) createParticle(e.clientX, e.clientY);
    };

    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  // ── Tween.js counter for stats ──
  const [stats, setStats] = useState([
    { label: "Watoto walihosajiliwa", value: 0, target: 2847 },
    { label: "Mafanyakazi walihasirika", value: 0, target: 156 },
    { label: "Mipango ya matibabu", value: 0, target: 1240 },
    { label: "Vifurushi vya usalama", value: 0, target: 89 },
  ]);

  useEffect(() => {
    const { Tween, Easing } = require("@tweenjs/tween.js");

    stats.forEach((stat, i) => {
      const tween = new Tween({ value: 0 })
        .to({ value: stat.target }, 1800)
        .easing(Easing.Quartic.Out)
        .onUpdate((obj: any) => {
          const next = [...stats];
          next[i].value = Math.floor(obj.value);
          setStats(next);
        })
        .start();

      return () => tween.stop();
    });
  }, []);

  const heroTitle = "CareTrack";
  const titleChars = heroTitle.split("").map((char, i) => (
    <span key={i} className="hero-title-char inline-block">
      {char}
    </span>
  ));

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* WebGL Canvas background */}
      <div className="absolute inset-0 z-0">
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Overlay gradient */}
      <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/70 via-transparent to-black/80" />

      {/* Content */}
      <div className="relative z-20 mx-auto px-6 max-w-7xl text-center">
        <div className="hero-badge inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-medium tracking-wide mb-8">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          Premium healthcare management
        </div>

        <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight mb-6 leading-tight">
          {titleChars}
        </h1>

        <p className="hero-subtitle text-lg md:text-xl text-white/90 max-w-2xl mx-auto mb-10 leading-relaxed">
          Mfumo wa kisasa wa kuendesha vituo vya watoto — yenye recordings za mtandao-chini,
          analytics za Real-time, na usambazaji waReports. Jenga uzoefu bora kwa wateja wako.
        </p>

        <div className="hero-cta-group flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/dashboard" className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-semibold transition-all shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transform hover:-translate-y-1">
            Onyesha Dashboard
          </Link>
          <Link href="#features" className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold transition-all border border-white/20 backdrop-blur-sm">
            Tazama Features
          </Link>
        </div>

        {/* Stats row */}
        <div className="mt-16 flex flex-col sm:flex-row justify-center gap-8 items-start sm:items-center">
          {stats.map((stat, i) => (
            <div key={i} className="hero-stat text-center">
              <div className="text-3xl md:text-4xl font-bold text-white font-mono">{stat.value}</div>
              <div className="text-sm text-white/70 mt-1">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 animate-bounce">
        <span className="text-white/60 text-sm">Scroll kuangalia zaidi ↓</span>
      </div>
    </section>
  );
}