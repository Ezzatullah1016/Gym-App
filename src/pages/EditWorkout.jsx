import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { Pencil } from "lucide-react";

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

export default function EditWorkout() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const id = new URLSearchParams(window.location.search).get("id");

  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) { navigate("/history"); return; }
    base44.entities.Workout.get(id).then((w) => setForm({ ...w, duration_minutes: String(w.duration_minutes) }));
  }, [id]);

  const update = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await base44.entities.Workout.update(id, { ...form, duration_minutes: Number(form.duration_minutes) });
      toast({ title: "Workout updated! ✅" });
      navigate("/history");
    } catch {
      toast({ title: "Failed to update", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-lg mx-auto">
      <div className="flex items-center gap-2.5 mb-6">
        <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
          <Pencil size={18} className="text-primary" />
        </div>
        <h1 className="text-xl font-bold text-foreground">Edit Workout</h1>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Exercise Name</Label>
          <Input value={form.exercise_name} onChange={(e) => update("exercise_name", e.target.value)} className="bg-secondary/50 border-border/50 h-11" required />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Category</Label>
          <Select value={form.category} onValueChange={(v) => update("category", v)}>
            <SelectTrigger className="bg-secondary/50 border-border/50 h-11"><SelectValue /></SelectTrigger>
            <SelectContent>
              {categories.map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Duration (min)</Label>
            <Input type="number" min={1} value={form.duration_minutes} onChange={(e) => update("duration_minutes", e.target.value)} className="bg-secondary/50 border-border/50 h-11" required />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Intensity</Label>
            <Select value={form.intensity} onValueChange={(v) => update("intensity", v)}>
              <SelectTrigger className="bg-secondary/50 border-border/50 h-11"><SelectValue /></SelectTrigger>
              <SelectContent>
                {intensities.map((i) => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}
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
          <Textarea value={form.notes || ""} onChange={(e) => update("notes", e.target.value)} className="bg-secondary/50 border-border/50 min-h-[80px] resize-none" />
        </div>

        <div className="flex gap-2">
          <Button type="button" variant="outline" onClick={() => navigate("/history")} className="flex-1 h-11">Cancel</Button>
          <Button type="submit" disabled={saving} className="flex-1 h-11 font-semibold">{saving ? "Saving…" : "Save Changes"}</Button>
        </div>
      </form>
    </div>
  );
}