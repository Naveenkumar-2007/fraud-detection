/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: "#0B0F19",
          card: "#0F1625",
          panel: "#151D2E",
          primary: "#4CB2FF",
          danger: "#FF3B3B",
          warning: "#FFB020",
          success: "#2BD97F",
          text: "#E7EFFB",
          line: "#2A3752",
          glow: "#5AD0FF"
        }
      },
      fontFamily: {
        display: ["Orbitron", "ui-sans-serif", "system-ui"],
        body: ["Rajdhani", "ui-sans-serif", "system-ui"]
      },
      boxShadow: {
        glass: "0 18px 45px rgba(6, 12, 28, 0.65)",
        glow: "0 0 28px rgba(76, 178, 255, 0.55)",
        redGlow: "0 0 30px rgba(255, 59, 59, 0.45)"
      },
      keyframes: {
        alertPulse: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(239, 68, 68, 0.4)" },
          "50%": { boxShadow: "0 0 0 14px rgba(239, 68, 68, 0)" }
        },
        softGlow: {
          "0%, 100%": { opacity: "0.55" },
          "50%": { opacity: "1" }
        },
        floatIn: {
          "0%": { transform: "translateY(24px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" }
        }
      },
      animation: {
        alertPulse: "alertPulse 1.6s ease-in-out infinite",
        floatIn: "floatIn 0.6s ease-out",
        softGlow: "softGlow 2.8s ease-in-out infinite"
      }
    }
  },
  plugins: []
};
