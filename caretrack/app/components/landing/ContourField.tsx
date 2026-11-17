"use client";

import { useEffect, useRef } from "react";

/** A decorative WebGL2 field. CSS remains the complete fallback. */
export default function ContourField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionPreference.matches) return;
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return;

    const makeShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };
    const vertex = makeShader(gl.VERTEX_SHADER, `#version 300 es
      in vec2 position;
      void main() { gl_Position = vec4(position, 0., 1.); }
    `);
    const fragment = makeShader(gl.FRAGMENT_SHADER, `#version 300 es
      precision mediump float;
      uniform vec2 resolution;
      uniform float time;
      out vec4 color;
      void main() {
        vec2 uv = gl_FragCoord.xy / resolution.xy;
        uv.x *= resolution.x / resolution.y;
        float wave = sin(uv.x * 2.4 + uv.y * 3.2 + time * .15) * .13;
        float contour = sin((uv.y + wave + sin(uv.x * 1.3 - time * .09) * .12) * 38.);
        float line = smoothstep(.975, 1., contour);
        float fade = smoothstep(0., .3, uv.y) * (1. - smoothstep(.25, 1.5, uv.x));
        color = vec4(.19, .39, .76, line * fade * .085);
      }
    `);
    if (!vertex || !fragment) {
      if (vertex) gl.deleteShader(vertex);
      if (fragment) gl.deleteShader(fragment);
      return;
    }
    const program = gl.createProgram();
    const buffer = gl.createBuffer();
    if (!program || !buffer) {
      if (program) gl.deleteProgram(program);
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteShader(vertex); gl.deleteShader(fragment);
      return;
    }
    gl.attachShader(program, vertex); gl.attachShader(program, fragment); gl.linkProgram(program);
    gl.deleteShader(vertex); gl.deleteShader(fragment);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteBuffer(buffer); gl.deleteProgram(program); return;
    }
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const resolution = gl.getUniformLocation(program, "resolution");
    const time = gl.getUniformLocation(program, "time");
    let frame = 0;
    let visible = false;
    let lost = false;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    const draw = (now: number) => {
      if (!visible || document.hidden || lost || motionPreference.matches) { frame = 0; return; }
      gl.uniform2f(resolution, canvas.width, canvas.height);
      gl.uniform1f(time, now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frame = requestAnimationFrame(draw);
    };
    const start = () => { if (!frame && visible && !document.hidden && !lost && !motionPreference.matches) frame = requestAnimationFrame(draw); };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); else { cancelAnimationFrame(frame); frame = 0; } });
    const onVisibility = () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else start(); };
    const onPreferenceChange = () => { if (motionPreference.matches) { cancelAnimationFrame(frame); frame = 0; gl.clear(gl.COLOR_BUFFER_BIT); } else start(); };
    const onLost = () => { lost = true; cancelAnimationFrame(frame); frame = 0; };
    resize(); observer.observe(canvas);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onLost);
    motionPreference.addEventListener("change", onPreferenceChange);
    return () => {
      observer.disconnect(); cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
      motionPreference.removeEventListener("change", onPreferenceChange);
      gl.deleteBuffer(buffer); gl.deleteProgram(program);
    };
  }, []);
  return <canvas ref={canvasRef} className="ct-contour" aria-hidden="true" />;
}
