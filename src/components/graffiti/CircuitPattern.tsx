"use client";

export default function CircuitPattern({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`absolute pointer-events-none ${className}`}
      width="600"
      height="400"
      viewBox="0 0 600 400"
      fill="none"
      style={{ opacity: 0.04 }}
    >
      {/* Horizontal traces */}
      <path d="M50 100 H200 L220 80 H350 L370 100 H550" stroke="#4F7CFF" strokeWidth="1" />
      <path d="M100 200 H250 L270 180 H400 L420 200 H500" stroke="#7C5CFC" strokeWidth="1" />
      <path d="M80 300 H180 L200 280 H320 L340 300 H480" stroke="#4F7CFF" strokeWidth="1" />
      
      {/* Vertical traces */}
      <path d="M200 50 V120 L220 140 V250" stroke="#7C5CFC" strokeWidth="1" />
      <path d="M350 80 V160 L370 180 V320" stroke="#4F7CFF" strokeWidth="1" />
      <path d="M450 30 V100 L430 120 V280" stroke="#7C5CFC" strokeWidth="1" />
      
      {/* Junction nodes */}
      {[
        [200, 100], [350, 100], [250, 200], [400, 200],
        [180, 300], [320, 300], [220, 140], [370, 180],
        [200, 120], [350, 160], [450, 100],
      ].map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r="3" fill="#4F7CFF" opacity="0.6" />
      ))}
      
      {/* IC chip shapes */}
      <rect x="280" y="130" width="40" height="30" rx="2" stroke="#4F7CFF" strokeWidth="1" fill="none" />
      <rect x="140" y="250" width="30" height="25" rx="2" stroke="#7C5CFC" strokeWidth="1" fill="none" />
    </svg>
  );
}
