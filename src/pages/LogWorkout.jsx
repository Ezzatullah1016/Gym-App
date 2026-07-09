import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Dumbbell } from "lucide-react";
import moment from "moment";

const categories = [
  { value: "cardio", label: "🏃 Cardio" },
  { value: "strength", label: "💪 Strength" },
  { value: "flexibility", label: "🧘 Flexibility" },
  { value: "balance", label: "⚖️ Balance" },
  { value: "hiit", label: "🔥 HIIT" },
  { value: "sports", label: "⚽ Sports" },
  { value: "other", label: "📋 Other" },
];

const intensities = [
  { value: "low", label: "Low" },
  { value: "moderate", label: "Moderate" },
  { value: "high", label: "High" },
  { value: "extreme", label: "Extreme" },
];

export default function LogWorkout() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    exercise_name: "",
    category: "",
    duration_minutes: "",
    intensity: "",
    notes: "",
    workout_date: moment().format("YYYY-MM-DD"),
  });

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await base44.entities.Workout.create({
        ...form,
        duration_minutes: Number(form.duration_minutes),
      });
      toast({ title: "Workout logged! 💪", description: `${form.exercise_name} — ${form.duration_minutes} min` });
      navigate("/");
    } catch {
      toast({ title: "Error", description: "Failed to save workout", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const valid = form.exercise_name && form.category && form.duration_minutes && form.intensity;

  return (
    <div className="p-4 md:p-6 max-w-lg mx-auto">
      <div className="flex items-center gap-2.5 mb-6">
        <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
          <Dumbbell size={18} className="text-primary" />
        </div>
        <h1 className="text-xl font-bold text-foreground">Log Workout</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Exercise Name</Label>
          <Input placeholder="e.g. Morning Run, Bench Press…" value={form.exercise_name} onChange={(e) => update("exercise_name", e.target.value)} className="bg-secondary/50 border-border/50 h-11" />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Category</Label>
          <Select value={form.category} onValueChange={(v) => update("category", v)}>
            <SelectTrigger className="bg-secondary/50 border-border/50 h-11">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((c) => (
                <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Duration (min)</Label>
            <Input type="number" min={1} placeholder="30" value={form.duration_minutes} onChange={(e) => update("duration_minutes", e.target.value)} className="bg-secondary/50 border-border/50 h-11" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Intensity</Label>
            <Select value={form.intensity} onValueChange={(v) => update("intensity", v)}>
              <SelectTrigger className="bg-secondary/50 border-border/50 h-11">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                {intensities.map((i) => (
                  <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Date</Label>
          <Input type="date" value={form.workout_date} onChange={(e) => update("workout_date", e.target.value)} className="bg-secondary/50 border-border/50 h-11" />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Notes (optional)</Label>
          <Textarea placeholder="How did it feel?" value={form.notes} onChange={(e) => update("notes", e.target.value)} className="bg-secondary/50 border-border/50 min-h-[80px] resize-none" />
        </div>

        <Button type="submit" disabled={!valid || saving} className="w-full h-12 font-semibold text-sm">
          {saving ? "Saving…" : "Log Workout"}
        </Button>
      </form>
    </div>
  );
}