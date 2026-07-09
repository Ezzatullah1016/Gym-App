import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";
import { BarChart2 } from "lucide-react";
import moment from "moment";

const tooltipStyle = { background: "hsl(224 47% 8%)", border: "1px solid hsl(224 33% 15%)", borderRadius: 8, color: "#fff", fontSize: 13 };

export default function MonthlyReports() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    base44.entities.Workout.list("-workout_date", 500).then((ws) => {
      setWorkouts(ws);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  // Build last 6 months
  const months = Array.from({ length: 6 }, (_, i) => {
    const m = moment().subtract(5 - i, "months");
    const label = m.format("MMM");
    const key = m.format("YYYY-MM");
    const monthWorkouts = workouts.filter((w) => w.workout_date?.startsWith(key));
    return {
      label,
      minutes: monthWorkouts.reduce((s, w) => s + (w.duration_minutes || 0), 0),
      sessions: monthWorkouts.length,
    };
  });

  // Category breakdown for current month
  const thisMonth = moment().format("YYYY-MM");
  const thisMonthWorkouts = workouts.filter((w) => w.workout_date?.startsWith(thisMonth));
  const catBreakdown = ["cardio", "strength", "flexibility", "hiit", "balance", "sports", "other"].map((cat) => ({
    cat,
    minutes: thisMonthWorkouts.filter((w) => w.category === cat).reduce((s, w) => s + (w.duration_minutes || 0), 0),
  })).filter((c) => c.minutes > 0);

  const totalMinutes = months.reduce((s, m) => s + m.minutes, 0);
  const totalSessions = months.reduce((s, m) => s + m.sessions, 0);
  const avgPerMonth = Math.round(totalMinutes / 6);

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-8">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
          <BarChart2 size={18} className="text-primary" />
        </div>
        <h1 className="text-xl font-bold text-foreground">Monthly Reports</h1>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        {[{ label: "Total Minutes (6mo)", value: totalMinutes }, { label: "Total Sessions", value: totalSessions }, { label: "Avg Min / Month", value: avgPerMonth }].map(({ label, value }) => (
          <div key={label} className="bg-card border border-border/50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-foreground">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Minutes per month bar chart */}
      <div className="bg-card border border-border/50 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-foreground mb-4">Minutes per Month</h2>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={months} barCategoryGap="25%">
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "hsl(218 25% 52%)", fontSize: 12 }} />
              <YAxis hide />
              <Tooltip cursor={false} contentStyle={tooltipStyle} formatter={(v) => [`${v} min`, "Minutes"]} />
              <Bar dataKey="minutes" fill="hsl(213 100% 55%)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sessions trend line */}
      <div className="bg-card border border-border/50 rounded-xl p-5">
        <h2 className="text-sm font-semibold text-foreground mb-4">Sessions per Month</h2>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={months}>
              <CartesianGrid stroke="hsl(224 33% 13%)" strokeDasharray="4 4" />
              <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "hsl(218 25% 52%)", fontSize: 12 }} />
              <YAxis hide />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}`, "Sessions"]} />
              <Line type="monotone" dataKey="sessions" stroke="hsl(213 100% 55%)" strokeWidth={2.5} dot={{ fill: "hsl(213 100% 55%)", r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category breakdown */}
      {catBreakdown.length > 0 && (
        <div className="bg-card border border-border/50 rounded-xl p-5">
          <h2 className="text-sm font-semibold text-foreground mb-4">This Month by Category</h2>
          <div className="space-y-3">
            {catBreakdown.sort((a, b) => b.minutes - a.minutes).map(({ cat, minutes }) => {
              const pct = Math.round((minutes / thisMonthWorkouts.reduce((s, w) => s + (w.duration_minutes || 0), 0)) * 100);
              return (
                <div key={cat}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-foreground capitalize font-medium">{cat}</span>
                    <span className="text-muted-foreground">{minutes} min · {pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                    <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}