const intensityConfig = {
  low: { label: "Low", color: "bg-green-500/20 text-green-400" },
  moderate: { label: "Moderate", color: "bg-yellow-500/20 text-yellow-400" },
  high: { label: "High", color: "bg-orange-500/20 text-orange-400" },
  extreme: { label: "Extreme", color: "bg-red-500/20 text-red-400" },
};

export default function IntensityBadge({ intensity }) {
  const config = intensityConfig[intensity] || intensityConfig.low;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
      {config.label}
    </span>
  );
}