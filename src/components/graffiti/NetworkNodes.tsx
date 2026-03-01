"use client";

import { useEffect, useRef } from "react";

interface Node {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

export default function NetworkNodes({ className = "" }: { className?: string }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const nodes: Node[] = Array.from({ length: 20 }, () => ({
      x: Math.random() * 800,
      y: Math.random() * 500,
      dx: (Math.random() - 0.5) * 0.3,
      dy: (Math.random() - 0.5) * 0.3,
    }));

    let animId: number;

    function animate() {
      const circles = svg!.querySelectorAll("circle");
      const lines = svg!.querySelectorAll("line");

      nodes.forEach((node, i) => {
        node.x += node.dx;
        node.y += node.dy;

        if (node.x < 0 || node.x > 800) node.dx *= -1;
        if (node.y < 0 || node.y > 500) node.dy *= -1;

        const circle = circles[i];
        if (circle) {
          circle.setAttribute("cx", String(node.x));
          circle.setAttribute("cy", String(node.y));
        }
      });

      let lineIdx = 0;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dist = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (dist < 150 && lineIdx < lines.length) {
            const line = lines[lineIdx];
            line.setAttribute("x1", String(nodes[i].x));
            line.setAttribute("y1", String(nodes[i].y));
            line.setAttribute("x2", String(nodes[j].x));
            line.setAttribute("y2", String(nodes[j].y));
            line.setAttribute("opacity", String(Math.max(0, 1 - dist / 150) * 0.3));
            lineIdx++;
          }
        }
      }

      for (let k = lineIdx; k < lines.length; k++) {
        lines[k].setAttribute("opacity", "0");
      }

      animId = requestAnimationFrame(animate);
    }

    animate();
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <svg
      ref={svgRef}
      className={`absolute pointer-events-none ${className}`}
      width="800"
      height="500"
      viewBox="0 0 800 500"
      style={{ opacity: 0.04 }}
    >
      {Array.from({ length: 100 }, (_, i) => (
        <line key={`l${i}`} x1="0" y1="0" x2="0" y2="0" stroke="#4F7CFF" strokeWidth="0.5" opacity="0" />
      ))}
      {Array.from({ length: 20 }, (_, i) => (
        <circle key={`c${i}`} cx={Math.random() * 800} cy={Math.random() * 500} r="2" fill="#7C5CFC" />
      ))}
    </svg>
  );
}
