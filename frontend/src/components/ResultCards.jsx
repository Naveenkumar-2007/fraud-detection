import { motion } from "framer-motion";

const ResultCards = ({ result }) => {
  const anomalyValue = result.anomaly ? "Yes" : "No";
  const cards = [
    { label: "Anomaly Detected", value: anomalyValue, tone: "danger" },
    { label: "Risk Score", value: `${result.riskScore}`, tone: "warning" },
    { label: "Alert Level", value: result.alertLevel, tone: "danger" }
  ];

  const toneStyles = {
    danger: "from-[#3B0B12]/90 to-[#1A0B12]/90 border-brand-danger/60 shadow-redGlow",
    warning: "from-[#2A1A0B]/90 to-[#120C08]/90 border-brand-warning/60",
    calm: "from-[#0B1A22]/90 to-[#0B111C]/90 border-brand-primary/40"
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <motion.div
          key={card.label}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4 }}
          className={`rounded-2xl border bg-gradient-to-br p-4 shadow-glass ${
            toneStyles[card.tone]
          }`}
        >
          <p className="text-xs uppercase tracking-[0.2em] text-brand-text/70">
            {card.label}
          </p>
          <p className="mt-3 text-2xl font-display text-brand-text">{card.value}</p>
        </motion.div>
      ))}
    </div>
  );
};

export default ResultCards;
