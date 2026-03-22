import { useLocation, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useTheme } from "../ThemeContext.jsx";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer, LabelList,
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  RadialBarChart, RadialBar, PolarAngleAxis as PA2,
  PieChart, Pie, Legend,
  AreaChart, Area,
} from "recharts";

/* ── COLORS ───────────────────────────────────────────────── */
const RC = s => (s >= 70 ? "#dc2626" : s >= 40 ? "#ca8a04" : "#16a34a");
const ACFG = {
  HIGH:   { c: "#dc2626", bg: "var(--red-bg)",    i: "🔴", t: "HIGH RISK" },
  MEDIUM: { c: "#ca8a04", bg: "var(--yellow-bg)", i: "🟡", t: "MEDIUM RISK" },
  LOW:    { c: "#16a34a", bg: "var(--green-bg)",  i: "🟢", t: "NORMAL" },
};
const TN = { O: "Openness", C: "Conscientiousness", E: "Extraversion", A: "Agreeableness", N: "Neuroticism" };
const TC = { O: "#3b82f6", C: "#16a34a", E: "#ca8a04", A: "#7c3aed", N: "#dc2626" };
const BDC = ["#3b82f6", "#7c3aed", "#0891b2", "#ca8a04", "#dc2626"];
const ACT_C = ["#3b82f6", "#16a34a", "#ca8a04", "#dc2626", "#7c3aed", "#0891b2"];

/* tooltip */
const Tip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div style={{ background: "var(--tip-bg)", border: "1px solid var(--tip-border)", borderRadius: 8, padding: "7px 11px", fontSize: 11, color: "var(--tip-text)", boxShadow: "0 4px 14px rgba(0,0,0,0.10)" }}>
      <div style={{ fontWeight: 600, marginBottom: 1, opacity: .7, fontSize: 10 }}>{d?.payload?.name ?? d?.name}</div>
      <div style={{ fontWeight: 700, color: d?.fill ?? d?.color ?? "#3b82f6" }}>
        {typeof d?.value === "number" ? (Number.isInteger(d.value) ? d.value : d.value.toFixed(2)) : d?.value}
      </div>
    </div>
  );
};

/* section wrapper */
const Sec = ({ label, title, desc, right, children, style = {} }) => (
  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: "16px", ...style }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10, paddingBottom: 9, borderBottom: "1px solid var(--border)" }}>
      <div style={{ flex: 1 }}>
        <div className="label" style={{ marginBottom: 1 }}>{label}</div>
        <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: ".88rem", fontWeight: 600 }}>{title}</h3>
        {desc && <p style={{ fontSize: ".70rem", color: "var(--text3)", marginTop: 2, lineHeight: 1.4 }}>{desc}</p>}
      </div>
      {right}
    </div>
    {children}
  </motion.div>
);

export default function Results() {
  const { state } = useLocation();
  const nav = useNavigate();
  const { dark, toggle } = useTheme();

  if (!state?.result) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--bg)", display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: 48 }}>🛡️</div>
        <p style={{ color: "var(--text2)" }}>No prediction data. Run a prediction first.</p>
        <button className="btn btn-primary" onClick={() => nav("/dashboard")}>Go to Dashboard</button>
      </div>
    );
  }

  const r = state.result, p = state.profile ?? {};
  const rs = r.risk_score ?? 0, al = (r.alert_level ?? "LOW").toUpperCase(), an = r.anomaly ?? 0;
  const ac = ACFG[al] ?? ACFG.LOW, rc = RC(rs), f = r.features ?? {};

  /* data transforms */
  const bdData = Object.entries(r.breakdown ?? {}).map(([name, value], i) => ({ name, value: Math.round(value * 10) / 10, fill: BDC[i % BDC.length] }));
  const bdTot = bdData.reduce((s, d) => s + d.value, 0);
  let cum = 0; const cumData = bdData.map(d => { cum += d.value; return { name: d.name, score: Math.round(cum) }; });

  const prData = Object.entries(r.personality_risk ?? {}).map(([k, v]) => ({ trait: k, fullName: TN[k], value: Math.round(v) }));
  const actData = Object.entries(r.activity_distribution ?? {}).map(([name, value]) => ({ name, value }));
  const pieData = actData.map((d, i) => ({ ...d, fill: ACT_C[i % ACT_C.length] }));
  const hourData = Object.entries(r.hourly_distribution ?? {})
    .map(([h, v]) => ({ name: `${String(h).padStart(2, "0")}:00`, value: v, hour: Number(h) }))
    .sort((a, b) => a.hour - b.hour);
  const pBar = Object.keys(TN).map(k => ({ trait: k, input: Math.round((p[k] ?? 0.5) * 100), risk: Math.round(r.personality_risk?.[k] ?? 0) }));
  const detailData = Object.entries(r.breakdown_detail ?? {}).map(([name, value], i) => ({ name: name.replace(/_/g, " "), value: Math.round(value * 10) / 10, fill: BDC[i % BDC.length] }));

  const chartText = "var(--chart-text)";
  const chartGrid = "var(--chart-grid)";

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", padding: "14px", transition: "background 0.3s" }}>
      <div style={{ maxWidth: 1180, margin: "0 auto" }}>

        {/* HEADER */}
        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 16px", marginBottom: 12, background: "var(--card)", border: "1px solid var(--border)", borderRadius: 11, transition: "background 0.3s" }}>
          <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 6, background: "var(--blue-600)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: "#fff" }}>🛡️</div>
            <div>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: ".86rem", color: "var(--text)" }}>ThreatSense AI</div>
              <div style={{ fontSize: ".52rem", color: "var(--blue-600)", letterSpacing: ".11em", textTransform: "uppercase" }}>Prediction Results</div>
            </div>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span style={{ fontSize: 12 }}>{dark ? "🌙" : "☀️"}</span>
              <button className="theme-toggle" onClick={toggle} />
            </div>
            <button className="btn btn-outline" style={{ padding: "6px 14px", fontSize: ".78rem" }} onClick={() => nav("/dashboard")}>← New Prediction</button>
          </div>
        </motion.header>

        {/* 3 METRICS */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 12 }}>
          {[
            { l: "Anomaly Detection", v: an ? "DETECTED" : "NORMAL", s: an ? "IsolationForest flagged this session" : "Session within normal range", c: an ? "#dc2626" : "#16a34a", i: an ? "⚠️" : "✅" },
            { l: "Risk Score", v: String(rs), s: "Score from decision_function (0–100)", c: rc, i: "📊" },
            { l: "Alert Level", v: al, s: al === "HIGH" ? "Immediate investigation" : al === "MEDIUM" ? "Enhanced monitoring" : "No action needed", c: ac.c, i: al === "HIGH" ? "🚨" : al === "MEDIUM" ? "⚡" : "🛡️" },
          ].map((m, i) => (
            <motion.div key={m.l} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }}
              style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 11, padding: "14px", position: "relative", overflow: "hidden", transition: "background 0.3s" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ fontSize: ".58rem", color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".08em" }}>{m.l}</span>
                <span style={{ fontSize: 13 }}>{m.i}</span>
              </div>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: "1.4rem", color: m.c, lineHeight: 1, margin: "6px 0 3px" }}>{m.v}</div>
              <div style={{ fontSize: ".66rem", color: "var(--text2)" }}>{m.s}</div>
              <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 3, background: m.c, opacity: .25 }} />
            </motion.div>
          ))}
        </div>

        {/* ALERT + GAUGE */}
        <div style={{ display: "grid", gridTemplateColumns: "1.1fr .9fr", gap: 10, marginBottom: 12 }}>
          <Sec label="Threat Assessment" title="Alert Analysis" desc="AI-generated interpretation for the fraud investigation team.">
            <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 9, padding: "9px 12px", background: ac.bg, borderRadius: 7, transition: "background 0.3s" }}>
              <span style={{ fontSize: 18 }}>{ac.i}</span>
              <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: "1rem", color: ac.c }}>{ac.t}</span>
            </div>
            <p style={{ fontSize: ".80rem", color: "var(--text2)", lineHeight: 1.55, marginBottom: 10 }}>{r.interpretation}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
              {[
                { l: "Anomaly", v: an ? "Detected" : "None", c: an ? "#dc2626" : "#16a34a" },
                { l: "Risk Score", v: `${rs}/100`, c: ac.c },
                { l: "Decision", v: (r.decision_score ?? 0).toFixed(4), c: "#3b82f6" },
              ].map(s => (
                <div key={s.l} style={{ background: "var(--card-alt)", border: "1px solid var(--border)", borderRadius: 6, padding: "6px 9px", transition: "background 0.3s" }}>
                  <div style={{ fontSize: ".54rem", color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 1 }}>{s.l}</div>
                  <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: ".80rem", color: s.c }}>{s.v}</div>
                </div>
              ))}
            </div>
          </Sec>

          <Sec label="Risk Gauge" title="Overall Score" desc="Normalized from IsolationForest decision_function.">
            <div style={{ height: 150, position: "relative" }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="85%" innerRadius="68%" outerRadius="100%" startAngle={180} endAngle={0}
                  data={[{ value: Math.max(rs, 1), fill: rc }]} barSize={12}>
                  <PA2 type="number" domain={[0, 100]} tick={false} />
                  <RadialBar background={{ fill: "var(--surface)" }} dataKey="value" cornerRadius={5} />
                </RadialBarChart>
              </ResponsiveContainer>
              <div style={{ position: "absolute", bottom: 6, left: "50%", transform: "translateX(-50%)", textAlign: "center" }}>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 900, fontSize: "2rem", color: rc, lineHeight: 1 }}>{rs}</div>
                <div style={{ fontSize: ".58rem", color: "var(--text3)" }}>/ 100</div>
              </div>
            </div>
            <div className="risk-track" style={{ marginTop: 6 }}><div className="risk-fill" style={{ width: `${rs}%`, background: rc }} /></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: ".60rem", color: "var(--text3)", marginTop: 2 }}><span>Safe</span><span>Moderate</span><span>Threat</span></div>
          </Sec>
        </div>

        {/* FEATURES */}
        <Sec label="Computed Features" title="Behavioral Signals Used by the ML Model" desc="8 features engineered from event data and fed into IsolationForest." style={{ marginBottom: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 7 }}>
            {[
              { i: "📩", l: "Total Events",     v: f.email_count,     d: "Events in session" },
              { i: "🌙", l: "Off-Hours Events", v: f.off_hours_count, d: "Before 6AM / after 8PM" },
              { i: "📈", l: "Off-Hours Ratio",  v: `${((f.off_hours_ratio ?? 0) * 100).toFixed(0)}%`, d: "% outside business hours" },
              { i: "📎", l: "Total Attachments", v: f.total_attachments, d: "Files across events" },
              { i: "⚡", l: "Attach / Event",    v: typeof f.attach_intensity === "number" ? f.attach_intensity.toFixed(1) : f.attach_intensity, d: "Avg files per event" },
              { i: "📦", l: "Avg Size (KB)",    v: typeof f.avg_email_size === "number" ? Math.round(f.avg_email_size) : f.avg_email_size, d: "Average data volume" },
              { i: "🔢", l: "Size Normalized",  v: typeof f.size_norm === "number" ? f.size_norm.toFixed(2) : f.size_norm, d: "size ÷ 1000" },
              { i: "📊", l: "Count Normalized", v: typeof f.count_norm === "number" ? f.count_norm.toFixed(3) : f.count_norm, d: "count ÷ 15" },
            ].map(x => (
              <div key={x.l} style={{ background: "var(--card-alt)", border: "1px solid var(--border)", borderRadius: 7, padding: "9px", transition: "background 0.3s" }}>
                <div style={{ fontSize: 13, marginBottom: 1 }}>{x.i}</div>
                <div style={{ fontSize: ".55rem", color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".05em" }}>{x.l}</div>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: ".88rem", margin: "2px 0 1px" }}>{x.v ?? "–"}</div>
                <div style={{ fontSize: ".58rem", color: "var(--text3)" }}>{x.d}</div>
              </div>
            ))}
          </div>
        </Sec>

        {/* BREAKDOWN + CUM */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          <Sec label="Score Breakdown" title="Risk Factor Contributions" desc="Each factor's contribution to total risk."
            right={<span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: "1rem", color: rc, marginLeft: 8 }}>{Math.round(bdTot)}pts</span>}>
            <div style={{ height: 170 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bdData} layout="vertical" barSize={12} margin={{ left: 4, right: 30, top: 0, bottom: 0 }}>
                  <XAxis type="number" domain={[0, Math.max(50, ...bdData.map(d => d.value))]} tick={{ fill: chartText, fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: chartText, fontSize: 9 }} axisLine={false} tickLine={false} width={100} />
                  <Tooltip content={<Tip />} />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {bdData.map(d => <Cell key={d.name} fill={d.fill} />)}
                    <LabelList dataKey="value" position="right" style={{ fill: chartText, fontSize: 9, fontWeight: 600 }} formatter={v => Math.round(v)} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Sec>

          <Sec label="Cumulative Risk" title="Score Build-Up" desc="How total risk accumulates as each factor is added.">
            <div style={{ height: 170 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cumData} margin={{ left: -6, right: 4, top: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={rc} stopOpacity={0.18} />
                      <stop offset="95%" stopColor={rc} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" tick={{ fill: chartText, fontSize: 8 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: chartText, fontSize: 9 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<Tip />} />
                  <Area type="monotone" dataKey="score" stroke={rc} fill="url(#cg)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Sec>
        </div>

        {/* PERSONALITY */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          <Sec label="OCEAN Analysis" title="Big Five Risk Radar" desc="N and inv_C/inv_A weigh heaviest in the model.">
            <div style={{ height: 170 }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={prData} margin={{ top: 4, right: 24, bottom: 4, left: 24 }}>
                  <PolarGrid stroke={chartGrid} />
                  <PolarAngleAxis dataKey="trait" tick={{ fill: chartText, fontSize: 11, fontWeight: 600 }} />
                  <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={.10} strokeWidth={2} />
                  <Tooltip content={<Tip />} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 4 }}>
              {prData.map(d => (
                <div key={d.trait} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 16, fontSize: ".66rem", fontWeight: 700, color: TC[d.trait] }}>{d.trait}</div>
                  <div style={{ flex: 1, background: "var(--surface)", borderRadius: 999, height: 4, overflow: "hidden" }}>
                    <div style={{ width: `${Math.min((d.value / 50) * 100, 100)}%`, height: "100%", background: TC[d.trait], borderRadius: 999 }} />
                  </div>
                  <div style={{ width: 24, textAlign: "right", fontSize: ".64rem", color: "var(--text2)", fontWeight: 600 }}>{d.value}</div>
                </div>
              ))}
            </div>
          </Sec>

          <Sec label="Input vs Risk" title="Personality Comparison" desc="Blue = raw input (0–100%). Red = risk contribution.">
            <div style={{ height: 170 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pBar} barSize={10} margin={{ left: -6, right: 4, top: 0, bottom: 0 }}>
                  <XAxis dataKey="trait" tick={{ fill: chartText, fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: chartText, fontSize: 9 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<Tip />} />
                  <Bar dataKey="input" name="Input %" fill="#3b82f6" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="risk" name="Risk pts" fill="#dc2626" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 3 }}>
              {[["#3b82f6", "Input %"], ["#dc2626", "Risk Contribution"]].map(([c, l]) => (
                <div key={l} style={{ display: "flex", alignItems: "center", gap: 3, fontSize: ".64rem", color: "var(--text3)" }}>
                  <div style={{ width: 6, height: 6, borderRadius: 2, background: c }} />{l}
                </div>
              ))}
            </div>
          </Sec>
        </div>

        {/* ACTIVITY */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          <Sec label="Activity Distribution" title="Events by Type" desc="Count of each activity type in this session.">
            <div style={{ height: 170 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={actData} barSize={24} margin={{ left: -8, right: 4, top: 0, bottom: 0 }}>
                  <XAxis dataKey="name" tick={{ fill: chartText, fontSize: 9 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: chartText, fontSize: 9 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip content={<Tip />} />
                  <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                    {actData.map((_, i) => <Cell key={i} fill={ACT_C[i % ACT_C.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Sec>

          <Sec label="Activity Split" title="Proportional View" desc="Donut chart — percentage split of activity types.">
            <div style={{ height: 170 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={66} paddingAngle={3} strokeWidth={0}>
                    {pieData.map(d => <Cell key={d.name} fill={d.fill} />)}
                  </Pie>
                  <Tooltip content={<Tip />} />
                  <Legend wrapperStyle={{ fontSize: "10px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Sec>
        </div>

        {/* HOURLY + FEATURE */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 12 }}>
          <Sec label="Timing Analysis" title="Hourly Distribution" desc="Off-hours access (before 06:00 / after 20:00) shown in red.">
            {hourData.length === 0 ? (
              <div style={{ height: 160, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text3)" }}>No timing data</div>
            ) : (
              <>
                <div style={{ height: 160 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hourData} barSize={14} margin={{ left: -8, right: 4, top: 0, bottom: 0 }}>
                      <XAxis dataKey="name" tick={{ fill: chartText, fontSize: 8 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: chartText, fontSize: 9 }} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip content={<Tip />} />
                      <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                        {hourData.map((d, i) => <Cell key={i} fill={d.hour < 6 || d.hour > 20 ? "#dc2626" : "#3b82f6"} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: "flex", gap: 10, marginTop: 3 }}>
                  {[["#3b82f6", "Business hours"], ["#dc2626", "Off-hours (risk)"]].map(([c, l]) => (
                    <div key={l} style={{ display: "flex", alignItems: "center", gap: 3, fontSize: ".62rem", color: "var(--text3)" }}>
                      <div style={{ width: 6, height: 6, borderRadius: 2, background: c }} />{l}
                    </div>
                  ))}
                </div>
              </>
            )}
          </Sec>

          <Sec label="Feature Importance" title="Individual Feature Scores" desc="All 9 features fed into the model. Higher = stronger signal.">
            {detailData.length > 0 ? (
              <div style={{ height: 170 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={detailData} barSize={9} margin={{ left: -8, right: 4, top: 0, bottom: 0 }}>
                    <XAxis dataKey="name" tick={{ fill: chartText, fontSize: 7 }} axisLine={false} tickLine={false} angle={-15} textAnchor="end" height={36} />
                    <YAxis tick={{ fill: chartText, fontSize: 9 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<Tip />} />
                    <Bar dataKey="value" radius={[3, 3, 0, 0]}>
                      {detailData.map((d, i) => <Cell key={d.name} fill={BDC[i % BDC.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div style={{ height: 160, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text3)" }}>No detail data</div>
            )}
          </Sec>
        </div>

        {/* BACK */}
        <div style={{ textAlign: "center", padding: "10px 0 24px" }}>
          <button className="btn btn-primary" onClick={() => nav("/dashboard")} style={{ padding: "11px 32px" }}>← Run Another Prediction</button>
        </div>
      </div>
    </div>
  );
}
