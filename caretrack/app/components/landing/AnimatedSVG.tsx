"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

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
    if (!svgRef.current) return;

    const paths = svgRef.current.querySelectorAll("path, circle, rect, line, polygon, polyline");

    paths.forEach((el) => {
      const path = el as SVGPathElement;
      const length = path.getTotalLength();
      path.style.strokeDasharray = `${length} ${length}`;
      path.style.strokeDashoffset = String(length);
    });

    if (animateOnScroll) {
      gsap.to(paths, {
        scrollTrigger: {
          trigger: svgRef.current,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
        strokeDashoffset: 0,
        duration: 1.2,
        stagger: 0.05,
        ease: "power3.out",
      });
    } else {
      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 1.2,
        stagger: 0.05,
        ease: "power3.out",
      });
    }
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
