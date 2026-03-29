/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ["'JetBrains Mono'", "monospace"],
        display: ["'Orbitron'", "monospace"],
      },
      colors: {
        cyber: {
          bg: "#06080f",
          surface: "#0d1117",
          border: "#1a2332",
          cyan: "#00e5ff",
          green: "#00ff88",
          amber: "#ffb300",
          red: "#ff1744",
          purple: "#7c4dff",
          text: "#8899aa",
          bright: "#ccd6f6",
        },
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "scan": "scan 4s linear infinite",
        "glitch": "glitch 0.5s infinite",
        "glow": "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        glitch: {
          "0%, 100%": { transform: "translate(0)" },
          "20%": { transform: "translate(-2px, 2px)" },
          "40%": { transform: "translate(2px, -2px)" },
          "60%": { transform: "translate(-1px, 1px)" },
          "80%": { transform: "translate(1px, -1px)" },
        },
        glow: {
          "0%": { boxShadow: "0 0 5px #00e5ff33" },
          "100%": { boxShadow: "0 0 20px #00e5ff66, 0 0 40px #00e5ff22" },
        },
      },
    },
  },
  plugins: [],
}
