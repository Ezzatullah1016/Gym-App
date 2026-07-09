export default function StatCard({ icon: Icon, label, value, unit, accent = false }) {
  return (
    <div className={`rounded-xl p-4 border transition-all ${accent ? "bg-primary/10 border-primary/30" : "bg-card border-border/50"}`}>
      <div className="flex items-center gap-2 mb-2">
        <Icon size={16} className={accent ? "text-primary" : "text-muted-foreground"} />
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-bold text-foreground">{value}</span>
        {unit && <span className="text-sm text-muted-foreground">{unit}</span>}
      </div>
    </div>
  );
}