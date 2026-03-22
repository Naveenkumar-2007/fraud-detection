import { motion } from "framer-motion";

const Navbar = () => {
  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="flex flex-col gap-4"
    >
      <div className="panel rounded-3xl px-6 py-6 text-center">
        <h1 className="text-3xl md:text-4xl font-display text-brand-text glow-text">
          Insider Threat Detection System
        </h1>
        <p className="mt-2 text-sm text-brand-text/70 tracking-[0.2em] uppercase">
          AI Early Warning System
        </p>
        <motion.div
          className="mx-auto mt-4 h-1.5 w-48 rounded-full bg-gradient-to-r from-brand-primary via-brand-glow to-brand-warning"
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
      </div>
      <div className="panel rounded-2xl px-6 py-3 flex items-center justify-center gap-6 text-sm text-brand-text/70">
        <span className="text-brand-text">Dashboard</span>
        <span>Reports</span>
        <span>Settings</span>
      </div>
    </motion.header>
  );
};

export default Navbar;
