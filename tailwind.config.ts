// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: "var(--navy)",
        "navy-2": "var(--navy-2)",
        "navy-3": "var(--navy-3)",
        purple: {
          DEFAULT: "#7c3aed",
          light: "#a855f7",
          glow: "rgba(124,58,237,0.35)",
        },
        pink: {
          DEFAULT: "#f472b6",
          light: "#fce7f3",
        },
        glass: "var(--glass)",
        "glass-border": "var(--glass-border)",
        border: "var(--glass-border)",
        background: "var(--navy)",
        foreground: "var(--text)",
        muted: {
          DEFAULT: "var(--card-bg)",
          foreground: "var(--text-muted)",
        },
        card: {
          DEFAULT: "var(--card-bg)",
          foreground: "var(--text)",
        },
        primary: {
          DEFAULT: "#7c3aed",
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#f472b6",
          foreground: "#ffffff",
        },
        destructive: {
          DEFAULT: "#ef4444",
          foreground: "#ffffff",
        },
        accent: {
          DEFAULT: "rgba(124,58,237,0.15)",
          foreground: "#a855f7",
        },
        popover: {
          DEFAULT: "#13132a",
          foreground: "#f8f4ff",
        },
        input: "var(--glass-border)",
        ring: "#7c3aed",
      },
      fontFamily: {
        cormorant: ["var(--font-cormorant)"],
        syne: ["var(--font-syne)"],
        "dm-sans": ["var(--font-dm-sans)"],
        sans: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "var(--radius-sm)",
        sm: "8px",
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        float: "float 6s ease-in-out infinite",
        "sos-pulse": "sosPulse 1.5s ease-in-out infinite",
        shimmer: "shimmer 1.5s infinite",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        sosPulse: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(220,38,38,0.5)" },
          "50%": { boxShadow: "0 0 0 16px rgba(220,38,38,0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "shecare-gradient": "linear-gradient(135deg, #7c3aed, #f472b6)",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
