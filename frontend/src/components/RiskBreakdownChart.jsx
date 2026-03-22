import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
  ResponsiveContainer, LabelList
} from "recharts";

/**
 * Shows actual risk score components returned by the backend:
 *  - Anomaly Score (0 or 50)
 *  - Off-Hours Score (0 or 20)
 *  - Attachment Score (0 or 20)
 *  - Activity Score (0 or 10)
 */
const LABELS = {
  anomaly_score:    "AI Anomaly",
  off_hours_score:  "Off-Hours",
  attachment_score: "Attachments",
  activity_score:   "High Activity",
};
const COLORS = ["#ef4444", "#f59e0b", "#8b5cf6", "#22d3ee"];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(6,11,21,0.97)", border: "1px solid rgba(59,130,246,0.28)",
      borderRadius: 10, padding: "10px 14px", fontSize: 12, color: "#f0f6ff"
    }}>
      <div style={{ fontWeight: 600, marginBottom: 4 }}>{payload[0]?.payload?.name}</div>
      <div>Score: <span style={{ color: payload[0]?.color, fontWeight: 700 }}>{payload[0]?.value} pts</span></div>
    </div>
  );
};

const RiskBreakdownChart = ({ breakdown }) => {
  if (!breakdown) return null;

  const data = Object.entries(breakdown).map(([key, value], i) => ({
    key,
    name: LABELS[key] ?? key,
    value,
    fill: COLORS[i % COLORS.length],
  }));

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="card"
      style={{ padding: "22px" }}
    >
      <div style={{ marginBottom: 16, paddingBottom: 14, borderBottom: "1px solid var(--border)" }}>
        <div className="label" style={{ marginBottom: 3 }}>Score Breakdown</div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)" }}>
            Risk Factor Contributions
          </h3>
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 800, fontSize: "1.4rem", color: total >= 70 ? "#ef4444" : total >= 40 ? "#f59e0b" : "#10b981" }}>
            {total} pts
          </span>
        </div>
      </div>

      {/* Horizontal bar chart */}
      <div style={{ height: 190 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" barSize={18} margin={{ left: 8, right: 40, top: 4, bottom: 4 }}>
            <XAxis type="number" domain={[0, 50]} tick={{ fill: "var(--text-muted)", fontSize: 10 }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="name" tick={{ fill: "var(--text-second)", fontSize: 11 }} axisLine={false} tickLine={false} width={90} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]}>
              {data.map((d, i) => (
                <Cell key={d.key} fill={d.fill} />
              ))}
              <LabelList dataKey="value" position="right" style={{ fill: "var(--text-second)", fontSize: 11, fontWeight: 600 }} formatter={v => `${v}pts`} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend dots */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px 20px", marginTop: 12 }}>
        {data.map(d => (
          <div key={d.key} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.73rem", color: "var(--text-second)" }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: d.fill, flexShrink: 0 }} />
            {d.name}
          </div>
        ))}
      </div>
    </motion.div>
  );
};

export default RiskBreakdownChart;
