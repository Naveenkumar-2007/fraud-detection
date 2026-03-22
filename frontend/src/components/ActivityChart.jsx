import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell,
  ResponsiveContainer, PieChart, Pie, Legend
} from "recharts";

const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#22d3ee"];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(6,11,21,0.97)", border: "1px solid rgba(59,130,246,0.28)",
      borderRadius: 10, padding: "10px 14px", fontSize: 12, color: "#f0f6ff"
    }}>
      <div style={{ fontWeight: 600 }}>{payload[0]?.payload?.name ?? payload[0]?.name}</div>
      <div style={{ color: payload[0]?.fill ?? "#f0f6ff", fontWeight: 700, marginTop: 2 }}>{payload[0]?.value} events</div>
    </div>
  );
};

/**
 * Two panels:
 * 1. Activity distribution bar chart (from backend activity_distribution)
 * 2. Hourly heatmap bar chart (from backend hourly_distribution)
 */
const ActivityChart = ({ activityDist, hourlyDist }) => {
  const actData = Object.entries(activityDist ?? {}).map(([name, value]) => ({ name, value }));
  const hourData = Object.entries(hourlyDist ?? {})
    .map(([hour, value]) => ({ name: `${String(hour).padStart(2, "0")}:00`, value, hour: Number(hour) }))
    .sort((a, b) => a.hour - b.hour);

  const offHours = d => d.hour < 6 || d.hour > 20;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="card"
      style={{ padding: "22px" }}
    >
      <div className="label" style={{ marginBottom: 3 }}>Activity & Timing</div>
      <h3 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: "1rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 18, paddingBottom: 14, borderBottom: "1px solid var(--border)" }}>
        Event Distribution
      </h3>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Activity types */}
        <div>
          <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.09em" }}>By Activity Type</div>
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={actData} barSize={24} margin={{ left: -16, right: 4, top: 4, bottom: 0 }}>
                <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 9 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "var(--text-muted)", fontSize: 9 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                  {actData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hourly */}
        <div>
          <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.09em" }}>
            By Hour (🌙 off-hours)
          </div>
          {hourData.length === 0 ? (
            <div style={{ height: 180, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", fontSize: "0.8rem" }}>
              No timing data
            </div>
          ) : (
            <div style={{ height: 180 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={hourData} barSize={14} margin={{ left: -16, right: 4, top: 4, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 8 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "var(--text-muted)", fontSize: 9 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {hourData.map((d, i) => (
                      <Cell key={i} fill={offHours(d) ? "#ef4444" : "#3b82f6"} opacity={offHours(d) ? 1 : 0.7} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
          <div style={{ display: "flex", gap: 14, marginTop: 6 }}>
            {[["#3b82f6", "Business hours"], ["#ef4444", "Off-hours (risk)"]].map(([c, l]) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.68rem", color: "var(--text-muted)" }}>
                <div style={{ width: 8, height: 8, borderRadius: 2, background: c, flexShrink: 0 }} />
                {l}
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ActivityChart;
