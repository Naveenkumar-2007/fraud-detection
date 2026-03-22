import { AnimatePresence, motion } from "framer-motion";

const systems = ["Core Banking", "Treasury", "Loan System", "Customer DB"];
const activities = ["Login", "Data Access", "File Download", "Transaction Update"];
const devices = ["PC-01", "PC-02", "Server-01", "Remote"];

const EventForm = ({ eventCount, onEventCountChange, events, onEventChange }) => {
  return (
    <section className="panel rounded-3xl p-6 shadow-glass">
      <div className="panel-header pb-3 flex items-center justify-between">
        <div>
          <h2 className="font-display text-lg text-brand-text">User Activity Monitoring</h2>
          <p className="text-xs text-brand-text/60">Privileged access stream.</p>
        </div>
        <div className="text-xs text-brand-text/60">{eventCount} events</div>
      </div>

      <div className="mt-5">
        <label className="text-sm text-brand-text/70">Number of Events</label>
        <input
          type="range"
          min="1"
          max="10"
          value={eventCount}
          onChange={(event) => onEventCountChange(Number(event.target.value))}
          className="mt-2 w-full accent-brand-primary"
        />
      </div>

      <div className="mt-4 space-y-3 overflow-x-auto">
        <div className="rounded-2xl border border-brand-line/40 bg-brand-bg/30 px-4 py-2 text-xs text-brand-text/60 min-w-[720px]">
          <div className="grid grid-cols-[1.4fr_1.2fr_1fr_1.2fr_0.8fr_0.8fr] gap-2">
            <span>System</span>
            <span>Activity</span>
            <span>Device</span>
            <span>Date</span>
            <span>Size (KB)</span>
            <span>Files</span>
          </div>
        </div>

        <AnimatePresence>
          {events.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.4 }}
              className="rounded-2xl border border-white/5 bg-brand-bg/40 p-3 min-w-[720px]"
            >
              <div className="grid grid-cols-[1.4fr_1.2fr_1fr_1.2fr_0.8fr_0.8fr] gap-2 items-center">
                <select
                  value={event.system}
                  onChange={(value) => onEventChange(index, "system", value.target.value)}
                  className="w-full rounded-xl bg-brand-card/80 px-3 py-2 text-sm text-brand-text"
                >
                  {systems.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <select
                  value={event.activity}
                  onChange={(value) => onEventChange(index, "activity", value.target.value)}
                  className="w-full rounded-xl bg-brand-card/80 px-3 py-2 text-sm text-brand-text"
                >
                  {activities.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <select
                  value={event.device}
                  onChange={(value) => onEventChange(index, "device", value.target.value)}
                  className="w-full rounded-xl bg-brand-card/80 px-3 py-2 text-sm text-brand-text"
                >
                  {devices.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <div className="rounded-xl bg-brand-card/40 px-3 py-2 text-sm text-brand-text">
                  {event.displayTime}
                </div>
                <input
                  type="number"
                  min="0"
                  value={event.size}
                  onChange={(value) => onEventChange(index, "size", Number(value.target.value))}
                  className="w-full rounded-xl bg-brand-card/80 px-3 py-2 text-sm text-brand-text"
                />
                <input
                  type="number"
                  min="0"
                  value={event.attachments}
                  onChange={(value) => onEventChange(index, "attachments", Number(value.target.value))}
                  className="w-full rounded-xl bg-brand-card/80 px-3 py-2 text-sm text-brand-text"
                />
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default EventForm;
