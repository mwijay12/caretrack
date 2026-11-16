"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

type AnimatedSVGProps = {
  className?: string;
  width?: number | string;
  height?: number | string;
  color?: string;
  animateOnScroll?: boolean;
  children?: React.ReactNode;
};

export default function AnimatedSVG({
  className,
  width = 64,
  height = 64,
  color = "#3b82f6",
  animateOnScroll = true,
  children,
}: AnimatedSVGProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current) return undefined;

    const paths = svgRef.current.querySelectorAll<SVGPathElement>(
      "path, circle, rect, line, polygon, polyline"
    );

    paths.forEach((el) => {
      const length = el.getTotalLength();
      el.style.strokeDasharray = `${length} ${length}`;
      el.style.strokeDashoffset = `${length}`;
    });

    const anim = gsap.to(paths, {
      scrollTrigger: animateOnScroll
        ? {
            trigger: svgRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          }
        : undefined,
      strokeDashoffset: 0,
      duration: 1.2,
      stagger: 0.05,
      ease: "power3.out",
    });

    return () => {
      anim.kill();
    };
  }, [animateOnScroll, color]);

  return (
    <svg
      ref={svgRef}
      className={className}
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}
