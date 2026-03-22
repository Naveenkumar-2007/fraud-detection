import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../ThemeContext.jsx";
import { predictRisk } from "../services/api.js";

const SYS  = ["Core Banking","Treasury","Loan Origination","Customer DB","HR System"];
const ACT  = ["Login","Data Access","File Download","Transaction Update","Bulk Export"];
const DEV  = ["PC-01","PC-02","PC-03","Server-01","Remote","Laptop-01"];
const TRAITS = [
  { key:"O", label:"Openness",          desc:"Curiosity & creativity",    color:"#3b82f6" },
  { key:"C", label:"Conscientiousness", desc:"Discipline & organization", color:"#16a34a" },
  { key:"E", label:"Extraversion",      desc:"Sociability & energy",      color:"#ca8a04" },
  { key:"A", label:"Agreeableness",     desc:"Empathy & cooperation",     color:"#7c3aed" },
  { key:"N", label:"Neuroticism",       desc:"Emotional instability",     color:"#dc2626" },
];

const mkEvts = (n, prev = []) =>
  Array.from({ length: n }, (_, i) => {
    const ex = prev[i]; const d = new Date(); d.setMinutes(d.getMinutes() - (n - i) * 12, 0, 0);
    return {
      id: ex?.id ?? `e${i}`, system: ex?.system ?? SYS[i % SYS.length],
      activity: ex?.activity ?? ACT[i % ACT.length], device: ex?.device ?? DEV[i % DEV.length],
      size: ex?.size ?? 450, attachments: ex?.attachments ?? 1, hour: ex?.hour ?? d.getHours(), timestamp: d.toISOString(),
    };
  });

export default function Dashboard() {
  const nav = useNavigate();
  const { dark, toggle } = useTheme();
  const [cnt, setCnt] = useState(5);
  const [evts, setEvts] = useState(() => mkEvts(5));
  const [prof, setProf] = useState({ O: 0.5, C: 0.7, E: 0.5, A: 0.6, N: 0.3 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [apiOn, setApiOn] = useState(false);

  useEffect(() => { const base = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://127.0.0.1:8000" : ""); fetch(base + "/api/health").then(r => setApiOn(r.ok)).catch(() => setApiOn(false)); }, []);

  const hCnt = n => { setCnt(n); setEvts(p => mkEvts(n, p)); };
  const hEvt = (i, f, v) => setEvts(p => p.map((e, x) => x === i ? { ...e, [f]: v } : e));
  const hHr = (i, v) => {
    const h = Number(v), ev = evts[i], d = new Date(ev.timestamp); d.setHours(h);
    setEvts(p => p.map((e, x) => x === i ? { ...e, hour: h, timestamp: d.toISOString() } : e));
  };

  const handlePredict = async () => {
    setLoading(true); setError("");
    try {
      const data = await predictRisk({
        events: evts.map(e => ({ date: e.timestamp, size: e.size, attachments: e.attachments, system: e.system, activity: e.activity, device: e.device })),
        O: prof.O, C: prof.C, E: prof.E, A: prof.A, N: prof.N,
      });
      nav("/results", { state: { result: data, profile: prof } });
    } catch { setError("Cannot reach backend on port 8000."); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", padding: "14px", transition: "background 0.3s" }}>
      <div style={{ maxWidth: 1240, margin: "0 auto" }}>

        {/* HEADER */}
        <motion.header initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 16px", marginBottom: 14, background: "var(--card)", border: "1px solid var(--border)", borderRadius: 11, transition: "background 0.3s" }}>
          <Link to="/" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 6, background: "var(--blue-600)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: "#fff" }}>🛡️</div>
            <div>
              <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: ".86rem", color: "var(--text)" }}>ThreatSense AI</div>
              <div style={{ fontSize: ".52rem", color: "var(--blue-600)", letterSpacing: ".11em", textTransform: "uppercase" }}>Fraud Detection Dashboard</div>
            </div>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
              <div className={`dot ${apiOn ? "dot-on" : "dot-off"}`} />
              <span style={{ fontSize: ".70rem", color: apiOn ? "var(--green)" : "var(--red)", fontWeight: 500 }}>{apiOn ? "Online" : "Offline"}</span>
            </div>
            <span style={{ fontSize: ".62rem", color: "var(--text3)", background: "var(--card-alt)", border: "1px solid var(--border)", borderRadius: 5, padding: "2px 7px" }}>Model v2</span>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <span style={{ fontSize: 12 }}>{dark ? "🌙" : "☀️"}</span>
              <button className="theme-toggle" onClick={toggle} />
            </div>
          </div>
        </motion.header>

        {/* 2-COL LAYOUT */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 12 }}>

          {/* LEFT — EVENTS */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ padding: "18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, paddingBottom: 10, borderBottom: "1px solid var(--border)" }}>
                <div>
                  <div className="label" style={{ marginBottom: 2 }}>Step 1</div>
                  <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: ".92rem", fontWeight: 600 }}>Configure User Activity Events</h2>
                  <p style={{ fontSize: ".72rem", color: "var(--text3)", marginTop: 2 }}>Simulate privileged user access across banking systems</p>
                </div>
                <div style={{ textAlign: "center", background: "var(--blue-100)", borderRadius: 9, padding: "6px 14px" }}>
                  <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: "1.4rem", color: "var(--blue-600)", lineHeight: 1 }}>{cnt}</div>
                  <div style={{ fontSize: ".54rem", color: "var(--blue-600)", fontWeight: 500 }}>events</div>
                </div>
              </div>

              {/* Slider */}
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ fontSize: ".74rem", color: "var(--text2)" }}>Number of Events</span>
                  <span style={{ fontSize: ".74rem", color: "var(--blue-600)", fontWeight: 600 }}>{cnt}/10</span>
                </div>
                <input type="range" min="1" max="10" value={cnt}
                  style={{ background: `linear-gradient(to right,var(--blue-500) ${(cnt-1)/9*100}%,var(--surface) 0%)` }}
                  onChange={e => hCnt(Number(e.target.value))} />
              </div>

              {/* Table header */}
              <div style={{
                display: "grid", gridTemplateColumns: "1.3fr 1.5fr 0.9fr 0.6fr 0.8fr 0.6fr", gap: 5,
                padding: "7px 9px", background: "var(--th-bg)", borderRadius: 7,
                fontSize: ".62rem", fontWeight: 600, color: "var(--th-text)",
                letterSpacing: ".08em", textTransform: "uppercase",
              }}>
                <span>System</span><span>Activity</span><span>Device</span><span>Hour</span><span>Size KB</span><span>Files</span>
              </div>

              {/* Rows */}
              <div style={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 5, maxHeight: 320, overflowY: "auto" }}>
                <AnimatePresence>
                  {evts.map((ev, i) => (
                    <motion.div key={ev.id} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                      transition={{ duration: .1, delay: i * .02 }}
                      style={{
                        display: "grid", gridTemplateColumns: "1.3fr 1.5fr 0.9fr 0.6fr 0.8fr 0.6fr", gap: 4,
                        padding: "4px 6px",
                        background: i % 2 === 0 ? "var(--card)" : "var(--row-alt)",
                        border: "1px solid var(--border)", borderRadius: 6,
                      }}>
                      <select className="field" value={ev.system}   onChange={e => hEvt(i, "system",   e.target.value)}>{SYS.map(s => <option key={s}>{s}</option>)}</select>
                      <select className="field" value={ev.activity} onChange={e => hEvt(i, "activity", e.target.value)}>{ACT.map(a => <option key={a}>{a}</option>)}</select>
                      <select className="field" value={ev.device}   onChange={e => hEvt(i, "device",   e.target.value)}>{DEV.map(d => <option key={d}>{d}</option>)}</select>
                      <input  className="field" type="number" min="0" max="23" value={ev.hour} onChange={e => hHr(i, e.target.value)} style={{ textAlign: "center" }} />
                      <input  className="field" type="number" min="0" value={ev.size} onChange={e => hEvt(i, "size", Number(e.target.value))} />
                      <input  className="field" type="number" min="0" value={ev.attachments} onChange={e => hEvt(i, "attachments", Number(e.target.value))} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <div style={{ marginTop: 8, fontSize: ".70rem", color: "var(--text3)", display: "flex", gap: 14, flexWrap: "wrap" }}>
                <span>💡 <strong style={{ color: "var(--red)" }}>Hour &lt;6 or &gt;20</strong> = off-hours risk</span>
                <span>📎 High <strong>Files</strong> = exfiltration</span>
                <span>📦 Large <strong>Size</strong> = bulk download</span>
              </div>
            </motion.div>

            <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
              className="btn btn-primary" style={{ width: "100%", fontSize: ".92rem", padding: "13px" }}
              onClick={handlePredict} disabled={loading}>
              {loading ? <><span className="spinner" /> Analyzing...</> : <>🔍 Run AI Prediction</>}
            </motion.button>

            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ background: "var(--red-bg)", border: "1px solid var(--red)", borderRadius: 7, padding: "9px 12px", fontSize: ".76rem", color: "var(--red)", display: "flex", gap: 5, alignItems: "center" }}>
                  ⚠️ {error}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT — PERSONALITY */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .08 }}
              className="card" style={{ padding: "18px" }}>
              <div style={{ marginBottom: 12, paddingBottom: 10, borderBottom: "1px solid var(--border)" }}>
                <div className="label" style={{ marginBottom: 2 }}>Step 2</div>
                <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontSize: ".92rem", fontWeight: 600 }}>Behavioral Risk Profile</h2>
                <p style={{ fontSize: ".70rem", color: "var(--text3)", marginTop: 2 }}>OCEAN personality traits used as ML risk signals</p>
              </div>
              {TRAITS.map(t => {
                const pct = Math.round(prof[t.key] * 100);
                return (
                  <div key={t.key} style={{ marginBottom: 10 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 2 }}>
                      <span style={{ fontSize: ".78rem", fontWeight: 600 }}>
                        {t.label} <span style={{ fontSize: ".62rem", color: "var(--text3)", fontWeight: 400 }}>{t.desc}</span>
                      </span>
                      <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: ".78rem", color: t.color }}>{pct}%</span>
                    </div>
                    <input type="range" min="0" max="1" step="0.01" value={prof[t.key]}
                      style={{ background: `linear-gradient(to right,${t.color} ${pct}%,var(--surface) 0%)` }}
                      onChange={e => setProf(p => ({ ...p, [t.key]: Number(e.target.value) }))} />
                  </div>
                );
              })}
            </motion.div>

            {/* Scenarios */}
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .14 }}
              className="card" style={{ padding: "14px" }}>
              <div className="label" style={{ marginBottom: 7 }}>Test Scenarios</div>
              {[
                { l: "🟢 Normal", d: "Business hours (9–17), files ≤ 2, high C & A, low N", bg: "var(--green-bg)", c: "var(--green)" },
                { l: "🟡 Medium", d: "Some off-hours OR 3–5 files per event", bg: "var(--yellow-bg)", c: "var(--yellow)" },
                { l: "🔴 High Risk", d: "Hour <6, files 8+, size 3000+, N>90%, C<15%", bg: "var(--red-bg)", c: "var(--red)" },
              ].map(s => (
                <div key={s.l} style={{ background: s.bg, borderRadius: 6, padding: "7px 10px", marginBottom: 5, transition: "background 0.3s" }}>
                  <div style={{ fontSize: ".74rem", fontWeight: 600, color: s.c, marginBottom: 1 }}>{s.l}</div>
                  <div style={{ fontSize: ".68rem", color: "var(--text2)", lineHeight: 1.4 }}>{s.d}</div>
                </div>
              ))}
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2 }}
              className="card" style={{ padding: "14px" }}>
              <div className="label" style={{ marginBottom: 5 }}>9 ML Features</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                {["off_hours_ratio","attach_intensity","size_norm","count_norm","N","inv_C","inv_A","E","O"].map(f => (
                  <span key={f} style={{ fontSize: ".64rem", padding: "2px 8px", borderRadius: 4, background: "var(--blue-100)", color: "var(--blue-600)", fontFamily: "monospace", fontWeight: 500 }}>{f}</span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
