"use client";

export function CitySkyline({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`absolute pointer-events-none ${className}`}
      width="1200"
      height="200"
      viewBox="0 0 1200 200"
      fill="none"
      style={{ opacity: 0.05 }}
    >
      <path
        d="M0 200 V140 H60 V120 H80 V90 H100 V120 H140 V160 H180 V100 H200 V60 H220 V100 H260 V140 H300 V80 H310 V40 H320 V80 H360 V120 H400 V160 H440 V110 H460 V70 H480 V110 H520 V140 H560 V90 H580 V50 H600 V90 H640 V130 H680 V160 H720 V100 H740 V55 H760 V100 H800 V140 H840 V120 H880 V80 H900 V45 H920 V80 H960 V130 H1000 V160 H1040 V110 H1060 V75 H1080 V110 H1120 V150 H1160 V200 Z"
        stroke="#4F7CFF"
        strokeWidth="1"
        fill="none"
      />
      {/* Windows */}
      {[210, 315, 470, 590, 750, 910, 1070].map((x, i) => (
        <g key={i}>
          <rect x={x - 3} y={x % 3 === 0 ? 55 : 65} width="4" height="4" fill="#4F7CFF" opacity="0.4" />
          <rect x={x + 3} y={x % 3 === 0 ? 55 : 65} width="4" height="4" fill="#7C5CFC" opacity="0.3" />
          <rect x={x - 3} y={(x % 3 === 0 ? 55 : 65) + 10} width="4" height="4" fill="#4F7CFF" opacity="0.3" />
        </g>
      ))}
    </svg>
  );
}

export function FinanceGraph({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`absolute pointer-events-none ${className}`}
      width="500"
      height="300"
      viewBox="0 0 500 300"
      fill="none"
      style={{ opacity: 0.03 }}
    >
      {/* Candlestick outlines */}
      {[50, 100, 150, 200, 250, 300, 350, 400, 450].map((x, i) => {
        const high = 40 + Math.sin(i * 0.8) * 30;
        const low = 180 + Math.cos(i * 0.6) * 40;
        const open = high + 20 + Math.random() * 40;
        const close = low - 20 - Math.random() * 40;
        return (
          <g key={i}>
            <line x1={x} y1={high} x2={x} y2={low} stroke="#4F7CFF" strokeWidth="0.5" />
            <rect x={x - 8} y={Math.min(open, close)} width="16" height={Math.abs(open - close)} stroke="#7C5CFC" strokeWidth="0.5" fill="none" />
          </g>
        );
      })}
      {/* Trend line */}
      <path d="M30 200 Q150 160 250 140 Q350 120 470 80" stroke="#4F7CFF" strokeWidth="1" strokeDasharray="4 4" />
    </svg>
  );
}

export function CodeBlocks({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`absolute pointer-events-none ${className}`}
      width="400"
      height="350"
      viewBox="0 0 400 350"
      fill="none"
      style={{ opacity: 0.03 }}
    >
      {/* Abstract code-like horizontal lines */}
      {Array.from({ length: 18 }, (_, i) => {
        const y = 20 + i * 18;
        const indent = [0, 0, 20, 20, 40, 40, 40, 20, 20, 0, 0, 20, 40, 40, 20, 0, 0, 0][i];
        const width = 60 + Math.random() * 200;
        return (
          <rect
            key={i}
            x={20 + indent}
            y={y}
            width={width}
            height={3}
            rx="1.5"
            fill={i % 3 === 0 ? "#7C5CFC" : "#4F7CFF"}
            opacity={0.4 + Math.random() * 0.3}
          />
        );
      })}
      {/* Bracket shapes */}
      <path d="M15 15 L5 15 L5 170 L15 170" stroke="#4F7CFF" strokeWidth="1" fill="none" />
      <path d="M15 190 L5 190 L5 340 L15 340" stroke="#7C5CFC" strokeWidth="1" fill="none" />
    </svg>
  );
}
