import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Clock, Flame, Dumbbell, TrendingUp, Plus, ChevronRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import moment from "moment";
import StatCard from "@/components/workout/StatCard";
import CategoryBadge from "@/components/workout/CategoryBadge";
import IntensityBadge from "@/components/workout/IntensityBadge";

export default function Dashboard() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const load = async () => {
      const [ws, u] = await Promise.all([
        base44.entities.Workout.list("-workout_date", 100),
        base44.auth.me(),
      ]);
      setWorkouts(ws);
      setUser(u);
      setLoading(false);
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const today = moment().format("YYYY-MM-DD");
  const todayWorkouts = workouts.filter((w) => w.workout_date === today);
  const todayMinutes = todayWorkouts.reduce((s, w) => s + (w.duration_minutes || 0), 0);

  // Weekly data
  const weekStart = moment().startOf("isoWeek");
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const day = moment(weekStart).add(i, "days");
    const dayStr = day.format("YYYY-MM-DD");
    const dayWorkouts = workouts.filter((w) => w.workout_date === dayStr);
    return {
      day: day.format("ddd"),
      minutes: dayWorkouts.reduce((s, w) => s + (w.duration_minutes || 0), 0),
      isToday: dayStr === today,
    };
  });

  const weekMinutes = weekDays.reduce((s, d) => s + d.minutes, 0);
  const weekSessions = workouts.filter((w) => moment(w.workout_date).isSameOrAfter(weekStart)).length;
  const recentWorkouts = workouts.slice(0, 5);
  const firstName = user?.full_name?.split(" ")[0] || "there";

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-8">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-foreground">Hey, {firstName} 👋</h1>
        <p className="text-sm text-muted-foreground mt-0.5">{moment().format("dddd, MMMM D")}</p>
      </div>

      {/* Quick log */}
      <Link to="/log" className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors">
        <Plus size={18} />
        Log Workout
      </Link>

      {/* Today stats */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard icon={Clock} label="Today" value={todayMinutes} unit="min" accent />
        <StatCard icon={Dumbbell} label="Sessions" value={todayWorkouts.length} />
        <StatCard icon={Flame} label="This week" value={weekMinutes} unit="min" />
        <StatCard icon={TrendingUp} label="Week sessions" value={weekSessions} />
      </div>

      {/* Weekly chart */}
      <div className="bg-card rounded-xl border border-border/50 p-4">
        <h2 className="text-sm font-semibold text-foreground mb-4">Weekly Overview</h2>
        <div className="h-40">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={weekDays} barCategoryGap="20%">
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "hsl(217 20% 55%)", fontSize: 12 }} />
              <YAxis hide />
              <Tooltip
                cursor={false}
                contentStyle={{ background: "hsl(222 44% 14%)", border: "1px solid hsl(222 30% 22%)", borderRadius: 8, color: "#fff", fontSize: 13 }}
                formatter={(val) => [`${val} min`, "Duration"]}
              />
              <Bar dataKey="minutes" radius={[6, 6, 0, 0]}>
                {weekDays.map((entry, i) => (
                  <Cell key={i} fill={entry.isToday ? "hsl(217 91% 60%)" : "hsl(222 30% 22%)"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent workouts */}
      <div className="bg-card rounded-xl border border-border/50 p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold text-foreground">Recent Workouts</h2>
          <Link to="/history" className="text-xs text-primary hover:underline flex items-center gap-0.5">
            View all <ChevronRight size={14} />
          </Link>
        </div>
        {recentWorkouts.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">No workouts yet. Start logging!</p>
        ) : (
          <div className="space-y-2">
            {recentWorkouts.map((w) => (
              <div key={w.id} className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                <div className="flex flex-col gap-1">
                  <span className="text-sm font-medium text-foreground">{w.exercise_name}</span>
                  <div className="flex items-center gap-2">
                    <CategoryBadge category={w.category} />
                    <IntensityBadge intensity={w.intensity} />
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-semibold text-foreground">{w.duration_minutes} min</span>
                  <p className="text-xs text-muted-foreground">{moment(w.workout_date).format("MMM D")}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}