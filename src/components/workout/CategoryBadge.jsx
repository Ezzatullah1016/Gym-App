const categoryConfig = {
  cardio: { label: "Cardio", color: "bg-blue-500/20 text-blue-400" },
  strength: { label: "Strength", color: "bg-orange-500/20 text-orange-400" },
  flexibility: { label: "Flexibility", color: "bg-emerald-500/20 text-emerald-400" },
  balance: { label: "Balance", color: "bg-purple-500/20 text-purple-400" },
  hiit: { label: "HIIT", color: "bg-red-500/20 text-red-400" },
  sports: { label: "Sports", color: "bg-cyan-500/20 text-cyan-400" },
  other: { label: "Other", color: "bg-gray-500/20 text-gray-400" },
};

export default function CategoryBadge({ category }) {
  const config = categoryConfig[category] || categoryConfig.other;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.color}`}>
      {config.label}
    </span>
  );
}