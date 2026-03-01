import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: "#0A0A0F",
          secondary: "#12121A",
          glass: "rgba(255,255,255,0.03)",
        },
        border: {
          glass: "rgba(255,255,255,0.08)",
        },
        text: {
          primary: "#F0F0F5",
          secondary: "#8A8A9A",
          tertiary: "#4A4A5A",
        },
        accent: {
          primary: "#4F7CFF",
          secondary: "#7C5CFC",
          success: "#34D399",
          warning: "#FBBF24",
          danger: "#F87171",
        },
      },
      fontFamily: {
        display: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "sans-serif",
        ],
        mono: ["JetBrains Mono", "Fira Code", "monospace"],
      },
      fontSize: {
        "display-hero": [
          "72px",
          { lineHeight: "1.05", letterSpacing: "-0.03em", fontWeight: "700" },
        ],
        "display-lg": [
          "48px",
          { lineHeight: "1.1", letterSpacing: "-0.03em", fontWeight: "700" },
        ],
        h1: [
          "36px",
          { lineHeight: "1.2", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        h2: ["28px", { lineHeight: "1.3", fontWeight: "600" }],
        h3: ["22px", { lineHeight: "1.4", fontWeight: "500" }],
        body: ["16px", { lineHeight: "1.6", fontWeight: "400" }],
        caption: [
          "13px",
          {
            lineHeight: "1.5",
            letterSpacing: "0.04em",
            fontWeight: "500",
          },
        ],
        "mono-stat": [
          "48px",
          { lineHeight: "1", fontWeight: "600" },
        ],
      },
      backgroundImage: {
        "gradient-hero":
          "linear-gradient(135deg, #4F7CFF 0%, #7C5CFC 50%, #4F7CFF 100%)",
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      },
      backdropBlur: {
        glass: "20px",
      },
      backdropSaturate: {
        glass: "1.8",
      },
      borderRadius: {
        glass: "16px",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(79, 124, 255, 0.15)",
        "glass-hover": "0 12px 48px rgba(79, 124, 255, 0.25)",
        glow: "0 0 60px rgba(79, 124, 255, 0.3)",
      },
      animation: {
        "fade-in": "fadeIn 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards",
        "slide-up":
          "slideUp 0.7s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards",
        "score-fill": "scoreFill 1.5s cubic-bezier(0.4, 0, 0.2, 1) forwards",
        float: "float 8s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite",
        "pulse-glow": "pulseGlow 3s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", filter: "blur(10px)" },
          "100%": { opacity: "1", filter: "blur(0px)" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(30px)", filter: "blur(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)", filter: "blur(0px)" },
        },
        scoreFill: {
          "0%": { strokeDashoffset: "283" },
          "100%": { strokeDashoffset: "var(--score-offset)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-5px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 20px rgba(79, 124, 255, 0.2)" },
          "50%": { boxShadow: "0 0 40px rgba(79, 124, 255, 0.4)" },
        },
      },
      screens: {
        wide: "1440px",
      },
      maxWidth: {
        container: "1360px",
      },
    },
  },
  plugins: [],
};

export default config;
