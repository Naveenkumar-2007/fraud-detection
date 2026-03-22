const traits = [
  { key: "O", label: "Openness", color: "bg-brand-primary" },
  { key: "C", label: "Conscientiousness", color: "bg-brand-success" },
  { key: "E", label: "Extraversion", color: "bg-amber-300" },
  { key: "A", label: "Agreeableness", color: "bg-orange-400" },
  { key: "N", label: "Neuroticism", color: "bg-brand-danger" }
];

const ProfilePanel = ({ profile, onProfileChange }) => {
  return (
    <section className="panel rounded-3xl p-6 shadow-glass">
      <div className="panel-header pb-3">
        <h2 className="font-display text-lg text-brand-text">Behavioral Risk Profile</h2>
        <p className="text-xs text-brand-text/60">Personality calibration.</p>
      </div>

      <div className="mt-6 space-y-4">
        {traits.map((trait) => (
          <div key={trait.key}>
            <div className="flex items-center justify-between text-sm text-brand-text/70">
              <span>{trait.label}</span>
              <span>{profile[trait.key].toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={profile[trait.key]}
              onChange={(event) => onProfileChange(trait.key, Number(event.target.value))}
              className="mt-2 w-full accent-brand-primary"
            />
            <div className="mt-2 h-2 w-full rounded-full bg-brand-bg">
              <div
                className={`h-2 rounded-full ${trait.color}`}
                style={{ width: `${profile[trait.key] * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default ProfilePanel;
