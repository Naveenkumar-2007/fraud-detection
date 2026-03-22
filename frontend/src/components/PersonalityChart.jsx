import { motion } from "framer-motion";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer,
  Tooltip
} from "recharts";

/**
 * Visualises the personality_risk scores returned by the backend.
 * Each trait maps to a risk contribution (0–50 scale).
 */
const TRAIT_FULL = {
  O: "Openness",
  C: "Conscientiousness",
  E: "Extraversion",
  A: "Agreeableness",
  N: "Neuroticism",
};
const COLORS = { O: "#60a5fa", C: "#10b981", E: "#f59e0b", A: "#a78bfa", N: "#ef4444" };

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div style={{
      background: "rgba(6,11,21,0.97)", border: "1px solid rgba(59,130,246,0.28)",
      borderRadius: 10, padding: "10px 14px", fontSize: 12, color: "#f0f6ff"
    }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{d?.fullName}</div>
      <div>Risk contribution: <span style={{ color: "#f59e0b", fontWeight: 700 }}>{d?.value} / 50</span></div>
    </div>
  );
};

const PersonalityChart = ({ personalityRisk, profile }) => {
  if (!personalityRisk) return null;

  const data = Object.entries(personalityRisk).map(([key, value]) => ({
    trait:    key,
    fullName: TRAIT_FULL[key] ?? key,
    value:    Math.round(value),
    rawPct:   Math.round((profile?.[key] ?? 0) * 100),
  }));

  const totalRisk = data.reduce((s, d) => s + d.value, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="card"
      style={{ padding: "22px" }}
    >
      <div style={{ marginBottom: 14, paddingBottom: 14, borderBottom: "1px solid var(--border)" }}>
        <div className="label" style={{ marginBottom: 3 }}>Personality Analysis</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)" }}>
            Big Five Risk Radar
          </h3>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>total: <span style={{ color: "#f59e0b", fontWeight: 700 }}>{totalRisk}</span></span>
        </div>
      </div>

      {/* Radar */}
      <div style={{ height: 210 }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
            <PolarGrid stroke="rgba(59,130,246,0.14)" />
            <PolarAngleAxis
              dataKey="trait"
              tick={{ fill: "rgba(240,246,255,0.60)", fontSize: 11, fontWeight: 600 }}
            />
            <Radar
              name="Risk"
              dataKey="value"
              stroke="#f59e0b"
              fill="#f59e0b"
              fillOpacity={0.18}
              strokeWidth={2}
            />
            <Tooltip content={<CustomTooltip />} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Per-trait breakdown */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}>
        {data.map(d => (
          <div key={d.trait} style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 28, fontSize: "0.72rem", fontWeight: 700, color: COLORS[d.trait], flexShrink: 0 }}>{d.trait}</div>
            <div style={{ flex: 1, background: "rgba(59,130,246,0.09)", borderRadius: 999, height: 5, overflow: "hidden" }}>
              <div style={{ width: `${(d.value / 50) * 100}%`, height: "100%", background: COLORS[d.trait], borderRadius: 999, transition: "width 0.8s" }} />
            </div>
            <div style={{ width: 40, textAlign: "right", fontSize: "0.72rem", color: "var(--text-second)", fontWeight: 600 }}>{d.value}pts</div>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default PersonalityChart;
