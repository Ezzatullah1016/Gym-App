import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Target, Clock, Dumbbell, Trophy } from "lucide-react";
import moment from "moment";

function ProgressRing({ percent, label, value, total, icon: Icon }) {
  const capped = Math.min(percent, 100);
  return (
    <div className="bg-card rounded-xl border border-border/50 p-5 flex flex-col items-center gap-3">
      <Icon size={20} className="text-primary" />
      <div className="relative w-28 h-28">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(222 30% 18%)" strokeWidth="8" />
          <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(217 91% 60%)" strokeWidth="8" strokeDasharray={`${capped * 2.64} 264`} strokeLinecap="round" className="transition-all duration-700" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-foreground">{Math.round(percent)}%</span>
        </div>
      </div>
      <div className="text-center">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{value} / {total}</p>
      </div>
    </div>
  );
}

export default function WeeklyGoals() {
  const { toast } = useToast();
  const [goal, setGoal] = useState(null);
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formMinutes, setFormMinutes] = useState("150");
  const [formSessions, setFormSessions] = useState("5");

  const weekStart = moment().startOf("isoWeek").format("YYYY-MM-DD");

  useEffect(() => {
    const load = async () => {
      const [goals, ws] = await Promise.all([
        base44.entities.WeeklyGoal.filter({ week_start: weekStart }),
        base44.entities.Workout.list("-workout_date", 200),
      ]);
      const thisWeekGoal = goals[0] || null;
      setGoal(thisWeekGoal);
      setWorkouts(ws);
      if (thisWeekGoal) {
        setFormMinutes(String(thisWeekGoal.target_minutes));
        setFormSessions(String(thisWeekGoal.target_sessions));
      }
      if (!thisWeekGoal) setEditing(true);
      setLoading(false);
    };
    load();
  }, []);

  const weekWorkouts = workouts.filter((w) => moment(w.workout_date).isSameOrAfter(moment(weekStart)));
  const totalMinutes = weekWorkouts.reduce((s, w) => s + (w.duration_minutes || 0), 0);
  const totalSessions = weekWorkouts.length;

  const handleSave = async () => {
    setSaving(true);
    const data = {
      target_minutes: Number(formMinutes),
      target_sessions: Number(formSessions),
      week_start: weekStart,
    };
    try {
      if (goal) {
        await base44.entities.WeeklyGoal.update(goal.id, data);
        setGoal({ ...goal, ...data });
      } else {
        const created = await base44.entities.WeeklyGoal.create(data);
        setGoal(created);
      }
      setEditing(false);
      toast({ title: "Goals updated! 🎯" });
    } catch {
      toast({ title: "Error saving goals", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const minutePercent = goal ? (totalMinutes / goal.target_minutes) * 100 : 0;
  const sessionPercent = goal ? (totalSessions / goal.target_sessions) * 100 : 0;
  const overallPercent = goal ? (minutePercent + sessionPercent) / 2 : 0;

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
            <Target size={18} className="text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Weekly Goals</h1>
            <p className="text-xs text-muted-foreground">Week of {moment(weekStart).format("MMM D")}</p>
          </div>
        </div>
        {goal && !editing && (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)} className="text-xs">
            Edit Goals
          </Button>
        )}
      </div>

      {/* Edit form */}
      {editing && (
        <div className="bg-card rounded-xl border border-primary/30 p-5 space-y-4">
          <h2 className="text-sm font-semibold text-foreground">Set Your Weekly Targets</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Minutes</Label>
              <Input type="number" min={1} value={formMinutes} onChange={(e) => setFormMinutes(e.target.value)} className="bg-secondary/50 border-border/50 h-10" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Sessions</Label>
              <Input type="number" min={1} value={formSessions} onChange={(e) => setFormSessions(e.target.value)} className="bg-secondary/50 border-border/50 h-10" />
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleSave} disabled={saving} className="flex-1 h-10 text-sm font-semibold">
              {saving ? "Saving…" : "Save Goals"}
            </Button>
            {goal && (
              <Button variant="outline" onClick={() => setEditing(false)} className="h-10 text-sm">Cancel</Button>
            )}
          </div>
        </div>
      )}

      {/* Progress rings */}
      {goal && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <ProgressRing percent={minutePercent} label="Minutes" value={totalMinutes} total={goal.target_minutes} icon={Clock} />
            <ProgressRing percent={sessionPercent} label="Sessions" value={totalSessions} total={goal.target_sessions} icon={Dumbbell} />
          </div>

          {/* Overall progress bar */}
          <div className="bg-card rounded-xl border border-border/50 p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Trophy size={16} className="text-primary" />
                <span className="text-sm font-semibold text-foreground">Overall Progress</span>
              </div>
              <span className="text-sm font-bold text-primary">{Math.round(overallPercent)}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-secondary overflow-hidden">
              <div className="h-full rounded-full bg-gradient-to-r from-primary to-blue-400 transition-all duration-700" style={{ width: `${Math.min(overallPercent, 100)}%` }} />
            </div>
            {overallPercent >= 100 && (
              <p className="text-center text-sm text-primary font-medium mt-3">🎉 Week complete! Amazing work!</p>
            )}
          </div>

          {/* This week's workouts */}
          <div className="bg-card rounded-xl border border-border/50 p-4">
            <h2 className="text-sm font-semibold text-foreground mb-3">This Week's Workouts</h2>
            {weekWorkouts.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">No workouts this week yet</p>
            ) : (
              <div className="space-y-2">
                {weekWorkouts.map((w) => (
                  <div key={w.id} className="flex items-center justify-between py-2 px-3 rounded-lg bg-secondary/30">
                    <span className="text-sm text-foreground">{w.exercise_name}</span>
                    <span className="text-xs text-muted-foreground">{w.duration_minutes} min</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}