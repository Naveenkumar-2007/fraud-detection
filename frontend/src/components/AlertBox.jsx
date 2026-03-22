import { motion } from "framer-motion";

const AlertBox = ({ alertLevel }) => {
  const styles = {
    HIGH: "border-brand-danger/70 text-brand-danger",
    MEDIUM: "border-brand-warning/70 text-brand-warning",
    LOW: "border-brand-success/70 text-brand-success"
  };

  const messages = {
    HIGH: "Potential Insider Fraud Detected",
    MEDIUM: "Warning: Elevated Risk Activity",
    LOW: "Safe: Normal Behavior Range"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`rounded-2xl border-2 p-4 bg-gradient-to-br from-brand-card/80 to-brand-bg/90 ${
        styles[alertLevel]
      } ${alertLevel === "HIGH" ? "animate-alertPulse" : ""}`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-full border ${
            styles[alertLevel]
          } ${alertLevel === "HIGH" ? "animate-alertPulse" : ""}`}
        >
          <span className="text-xl">⚠️</span>
        </div>
        <div>
          <p className="text-sm uppercase tracking-[0.2em]">Alert</p>
          <p className="text-lg font-display">{messages[alertLevel]}</p>
        </div>
      </div>
    </motion.div>
  );
};

export default AlertBox;
