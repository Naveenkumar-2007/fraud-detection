import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { useTheme } from "../ThemeContext.jsx";

/* ═══════════════════════════════════════════════════════════════
   SECURITY MESH — A network of nodes with pulsing connections
   and travelling data packets, like a live threat detection grid
   ═══════════════════════════════════════════════════════════════ */
const SecurityMesh = () => {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext("2d"); let raf, w, h;
    const resize = () => { w = c.width = c.parentElement.offsetWidth; h = c.height = c.parentElement.offsetHeight; };
    resize(); window.addEventListener("resize", resize);

    const N = 45;
    const nodes = Array.from({ length: N }, () => ({
      x: Math.random() * 2200, y: Math.random() * 800,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 1.8 + 0.8, pulse: Math.random() * Math.PI * 2,
    }));
    const pkts = Array.from({ length: 10 }, () => ({
      from: Math.floor(Math.random() * N), to: Math.floor(Math.random() * N),
      t: Math.random(), sp: 0.002 + Math.random() * 0.004,
      color: Math.random() > 0.7 ? "rgba(239,68,68,0.6)" : "rgba(96,165,250,0.55)",
    }));

    let time = 0;
    const draw = () => {
      time += 0.012;
      ctx.clearRect(0, 0, w, h);

      /* subtle grid */
      ctx.strokeStyle = "rgba(96,165,250,0.025)";
      ctx.lineWidth = 0.5;
      for (let x = 0; x < w; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

      /* move nodes */
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < -20 || n.x > w + 20) n.vx *= -1;
        if (n.y < -20 || n.y > h + 20) n.vy *= -1;
        n.pulse += 0.02;
      }

      /* connections */
      for (let i = 0; i < N; i++)
        for (let j = i + 1; j < N; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 160) {
            const alpha = (1 - d / 160) * 0.08;
            ctx.strokeStyle = `rgba(96,165,250,${alpha})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y); ctx.stroke();
          }
        }

      /* nodes */
      for (const n of nodes) {
        const pulseR = n.r + Math.sin(n.pulse) * 0.4;
        ctx.fillStyle = "rgba(96,165,250,0.22)";
        ctx.beginPath(); ctx.arc(n.x, n.y, pulseR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(147,197,253,0.5)";
        ctx.beginPath(); ctx.arc(n.x, n.y, pulseR * 0.5, 0, Math.PI * 2); ctx.fill();
      }

      /* data packets */
      for (const p of pkts) {
        p.t += p.sp;
        if (p.t >= 1) {
          p.t = 0; p.from = p.to; p.to = Math.floor(Math.random() * N);
          p.color = Math.random() > 0.7 ? "rgba(239,68,68,0.6)" : "rgba(96,165,250,0.55)";
        }
        const a = nodes[p.from], b = nodes[p.to];
        const px = a.x + (b.x - a.x) * p.t, py = a.y + (b.y - a.y) * p.t;
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(px, py, 2.5, 0, Math.PI * 2); ctx.fill();
        /* trail */
        ctx.fillStyle = p.color.replace(/[\d.]+\)$/, "0.15)");
        ctx.beginPath(); ctx.arc(px - (b.x - a.x) * 0.01, py - (b.y - a.y) * 0.01, 1.5, 0, Math.PI * 2); ctx.fill();
      }

      /* center shield glow */
      const cx = w / 2, cy = h * 0.42, r = 50 + Math.sin(time * 0.5) * 8;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, "rgba(59,130,246,0.05)"); g.addColorStop(1, "rgba(59,130,246,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();

      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={ref} className="particle-canvas" />;
};

/* ── THEME TOGGLE BUTTON ─────────────────────────────────── */
const ThemeBtn = () => {
  const { dark, toggle } = useTheme();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <span style={{ fontSize: 13 }}>{dark ? "🌙" : "☀️"}</span>
      <button className="theme-toggle" onClick={toggle} title={dark ? "Switch to Light" : "Switch to Dark"} />
    </div>
  );
};

const fade = (d = 0) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.45, delay: d } });

const THREATS = [
  { icon: "⏰", title: "Off-Hours Access", desc: "Accessing core banking or treasury systems outside normal business hours." },
  { icon: "📦", title: "Bulk Data Downloads", desc: "Downloading large volumes of customer records in a single session." },
  { icon: "🔑", title: "Privilege Escalation", desc: "Gaining unauthorized admin access to critical banking systems." },
  { icon: "💳", title: "Unusual Transactions", desc: "Processing irregular transaction patterns deviating from baselines." },
  { icon: "📤", title: "Data Exfiltration", desc: "Moving sensitive data to external drives or large file attachments." },
  { icon: "🔄", title: "Account Modifications", desc: "Unauthorized changes to customer accounts or internal records." },
];

const PIPELINE = [
  { n: "01", t: "Event Ingestion", d: "User activities (logins, downloads, transactions) captured across banking systems." },
  { n: "02", t: "Feature Engineering", d: "9 ML features: off-hours ratio, attachment intensity, data volume, count, and 5 OCEAN traits." },
  { n: "03", t: "Anomaly Detection", d: "IsolationForest with 500 estimators isolates anomalous sessions unsupervised." },
  { n: "04", t: "Risk Assessment", d: "Decision function maps to continuous 0–100 risk score with factor breakdown." },
  { n: "05", t: "Dashboard & Alerts", d: "Investigation team reviews charts, triages cases, and takes action on flagged users." },
];

const CAPS = [
  { i: "🧠", t: "IsolationForest ML", d: "Unsupervised anomaly detection trained on 5000+ behavioral sessions." },
  { i: "📊", t: "Continuous Scoring", d: "0–100 risk score from decision_function — not binary, gives nuanced threat levels." },
  { i: "🧬", t: "OCEAN Profiling", d: "Big Five personality traits as behavioral risk signals — N + inv_C + inv_A weight highest." },
  { i: "📈", t: "10+ Charts", d: "Radar, bar, pie, area, gauge — all driven by real ML prediction data." },
];

const SYSTEMS = ["Core Banking", "Treasury", "Loan Origination", "Customer Database", "HR Systems", "Privileged Access"];

export default function Landing() {
  const nav = useNavigate();
  return (
    <div style={{ background: "var(--bg)", minHeight: "100vh", transition: "background 0.3s" }}>

      {/* NAV */}
      <motion.nav {...fade(0)} style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "10px 32px", background: "var(--card)", borderBottom: "1px solid var(--border)",
        position: "sticky", top: 0, zIndex: 10, transition: "background 0.3s",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <div style={{ width: 30, height: 30, borderRadius: 7, background: "var(--blue-600)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: "#fff" }}>🛡️</div>
          <span style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: ".92rem", color: "var(--text)" }}>ThreatSense AI</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <ThemeBtn />
          <button className="btn btn-outline" style={{ padding: "6px 16px", fontSize: ".78rem" }} onClick={() => nav("/dashboard")}>Launch Dashboard →</button>
        </div>
      </motion.nav>

      {/* HERO — always dark */}
      <div style={{ position: "relative", overflow: "hidden", background: "var(--hero-bg)" }}>
        <SecurityMesh />
        <div style={{ position: "relative", zIndex: 1, textAlign: "center", padding: "75px 24px 60px", maxWidth: 740, margin: "0 auto" }}>
          <motion.span {...fade(0.08)} style={{ display: "inline-block", padding: "5px 15px", borderRadius: 999, background: "rgba(59,130,246,0.12)", border: "1px solid rgba(59,130,246,0.25)", fontSize: ".66rem", color: "#93c5fd", letterSpacing: ".12em", textTransform: "uppercase", marginBottom: 22 }}>
            AI-Powered Insider Threat Detection
          </motion.span>
          <motion.h1 {...fade(0.13)} style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "clamp(1.6rem,4.5vw,2.5rem)", lineHeight: 1.2, marginBottom: 14, color: "var(--hero-text)" }}>
            Early Warning System for{" "}<span style={{ color: "#60a5fa" }}>Internal & Privileged</span>{" "}User Fraud
          </motion.h1>
          <motion.p {...fade(0.18)} style={{ fontSize: ".88rem", color: "var(--hero-sub)", maxWidth: 560, margin: "0 auto 10px", lineHeight: 1.7 }}>
            Continuously monitors behaviour across banking systems and flags anomalous activities in real time using machine learning.
          </motion.p>
          <motion.p {...fade(0.22)} style={{ fontSize: ".80rem", color: "var(--hero-mute)", maxWidth: 520, margin: "0 auto 26px", lineHeight: 1.6 }}>
            Detects off-hours access, bulk downloads, privilege escalation, unusual transactions, and unauthorized modifications.
          </motion.p>
          <motion.div {...fade(0.26)} style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button className="btn btn-primary" style={{ padding: "13px 36px", fontSize: ".92rem" }} onClick={() => nav("/dashboard")}>Get Started →</button>
            <button className="btn" style={{ padding: "13px 24px", fontSize: ".86rem", background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#e2e8f0" }}
              onClick={() => document.getElementById("pipeline")?.scrollIntoView({ behavior: "smooth" })}>How It Works ↓</button>
          </motion.div>
          <motion.div {...fade(0.32)} style={{ display: "flex", justifyContent: "center", gap: 38, marginTop: 42 }}>
            {[["500+", "Estimators"], ["9", "ML Features"], ["15%", "Contamination"], ["5", "OCEAN Traits"], ["Real-time", "Scoring"]].map(([v, l]) => (
              <div key={l} style={{ textAlign: "center" }}>
                <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: "1.2rem", color: "#60a5fa" }}>{v}</div>
                <div style={{ fontSize: ".62rem", color: "#64748b", marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* THE CHALLENGE */}
      <div style={{ background: "var(--card)", padding: "48px 24px", textAlign: "center", borderBottom: "1px solid var(--border)", transition: "background 0.3s" }}>
        <motion.div {...fade(0.04)} style={{ maxWidth: 680, margin: "0 auto" }}>
          <div className="label" style={{ marginBottom: 7 }}>The Challenge</div>
          <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "1.3rem", marginBottom: 12 }}>Why Insider Threats are Critical</h2>
          <p style={{ fontSize: ".84rem", color: "var(--text2)", lineHeight: 1.7 }}>
            Banking institutions face risks from insiders with legitimate access to core systems.
            Traditional rule-based systems miss subtle behavioral shifts. Our ML approach establishes
            <strong> behavioral baselines</strong> for each user and detects deviations indicating fraud.
          </p>
        </motion.div>
      </div>

      {/* THREATS */}
      <div style={{ maxWidth: 1040, margin: "0 auto", padding: "46px 24px" }}>
        <motion.div {...fade(0.04)} style={{ textAlign: "center", marginBottom: 24 }}>
          <div className="label" style={{ marginBottom: 4 }}>What We Detect</div>
          <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "1.25rem" }}>Types of Insider Threats</h2>
        </motion.div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
          {THREATS.map((t, i) => (
            <motion.div key={t.title} {...fade(0.08 + i * 0.03)} className="card" style={{ padding: "20px" }}>
              <div style={{ fontSize: 22, marginBottom: 8 }}>{t.icon}</div>
              <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: ".84rem", marginBottom: 4 }}>{t.title}</h3>
              <p style={{ fontSize: ".76rem", color: "var(--text2)", lineHeight: 1.55 }}>{t.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* SYSTEMS */}
      <div style={{ background: "var(--card)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "38px 24px", textAlign: "center", transition: "background 0.3s" }}>
        <div className="label" style={{ marginBottom: 10 }}>Continuous Monitoring</div>
        <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "1.2rem", marginBottom: 14 }}>Monitored Banking Systems</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7, justifyContent: "center", maxWidth: 580, margin: "0 auto" }}>
          {SYSTEMS.map(s => (
            <span key={s} style={{ padding: "6px 16px", borderRadius: 7, background: "var(--blue-100)", fontSize: ".78rem", color: "var(--blue-600)", fontWeight: 500 }}>{s}</span>
          ))}
        </div>
      </div>

      {/* PIPELINE */}
      <div id="pipeline" style={{ maxWidth: 820, margin: "0 auto", padding: "46px 24px" }}>
        <motion.div {...fade(0.04)} style={{ textAlign: "center", marginBottom: 26 }}>
          <div className="label" style={{ marginBottom: 4 }}>ML Pipeline</div>
          <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "1.25rem" }}>How It Works</h2>
        </motion.div>
        {PIPELINE.map((p, i) => (
          <motion.div key={p.n} {...fade(0.08 + i * 0.04)} style={{
            display: "grid", gridTemplateColumns: "44px 1fr", gap: 14, alignItems: "flex-start",
            padding: "14px 0", borderBottom: i < 4 ? "1px solid var(--border)" : "none",
          }}>
            <div style={{ width: 38, height: 38, borderRadius: 8, background: "var(--blue-100)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Space Grotesk',sans-serif", fontWeight: 800, fontSize: ".78rem", color: "var(--blue-600)" }}>{p.n}</div>
            <div>
              <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: ".86rem", marginBottom: 3 }}>{p.t}</h3>
              <p style={{ fontSize: ".78rem", color: "var(--text2)", lineHeight: 1.55 }}>{p.d}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* CAPABILITIES */}
      <div style={{ background: "var(--card)", borderTop: "1px solid var(--border)", borderBottom: "1px solid var(--border)", padding: "46px 24px", transition: "background 0.3s" }}>
        <div style={{ maxWidth: 1040, margin: "0 auto" }}>
          <motion.div {...fade(0.04)} style={{ textAlign: "center", marginBottom: 24 }}>
            <div className="label" style={{ marginBottom: 4 }}>Technical Stack</div>
            <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "1.25rem" }}>System Capabilities</h2>
          </motion.div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
            {CAPS.map((c, i) => (
              <motion.div key={c.t} {...fade(0.08 + i * 0.04)} style={{ background: "var(--card-alt)", border: "1px solid var(--border)", borderRadius: 12, padding: "18px", transition: "background 0.3s" }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>{c.i}</div>
                <h3 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: ".82rem", marginBottom: 4 }}>{c.t}</h3>
                <p style={{ fontSize: ".74rem", color: "var(--text2)", lineHeight: 1.55 }}>{c.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA */}
      <div style={{ textAlign: "center", padding: "40px 24px" }}>
        <h2 style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 700, fontSize: "1.15rem", marginBottom: 10 }}>Ready to Detect Insider Threats?</h2>
        <p style={{ fontSize: ".82rem", color: "var(--text2)", marginBottom: 20 }}>Configure events & personality, then run the AI prediction.</p>
        <button className="btn btn-primary" style={{ padding: "13px 36px" }} onClick={() => nav("/dashboard")}>Launch Dashboard →</button>
      </div>

      {/* FOOTER */}
      <div style={{ textAlign: "center", padding: "14px 0", borderTop: "1px solid var(--border)", fontSize: ".66rem", color: "var(--text3)" }}>
        ThreatSense AI — AI-Driven Early Warning System  •  IsolationForest  •  FastAPI + React
      </div>
    </div>
  );
}
