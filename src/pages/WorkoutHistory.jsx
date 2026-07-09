import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Search, Trash2, Calendar, Pencil } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import CategoryBadge from "@/components/workout/CategoryBadge";
import IntensityBadge from "@/components/workout/IntensityBadge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import moment from "moment";

export default function WorkoutHistory() {
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  useEffect(() => {
    base44.entities.Workout.list("-workout_date", 200).then((ws) => {
      setWorkouts(ws);
      setLoading(false);
    });
  }, []);

  const handleDelete = async (id) => {
    await base44.entities.Workout.delete(id);
    setWorkouts((ws) => ws.filter((w) => w.id !== id));
  };

  const filtered = workouts.filter((w) => {
    const matchSearch = w.exercise_name.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === "all" || w.category === categoryFilter;
    return matchSearch && matchCat;
  });

  // Group by date
  const grouped = filtered.reduce((acc, w) => {
    const date = w.workout_date;
    if (!acc[date]) acc[date] = [];
    acc[date].push(w);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto space-y-4">
      <h1 className="text-xl font-bold text-foreground">Workout History</h1>

      {/* Filters */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search exercises…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-secondary/50 border-border/50 h-10" />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-36 bg-secondary/50 border-border/50 h-10">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            <SelectItem value="cardio">Cardio</SelectItem>
            <SelectItem value="strength">Strength</SelectItem>
            <SelectItem value="flexibility">Flexibility</SelectItem>
            <SelectItem value="balance">Balance</SelectItem>
            <SelectItem value="hiit">HIIT</SelectItem>
            <SelectItem value="sports">Sports</SelectItem>
            <SelectItem value="other">Other</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Grouped list */}
      {Object.keys(grouped).length === 0 ? (
        <div className="text-center py-16">
          <Calendar size={40} className="mx-auto text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground text-sm">No workouts found</p>
        </div>
      ) : (
        Object.entries(grouped).map(([date, items]) => (
          <div key={date}>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 mt-4">
              {moment(date).format("ddd, MMM D, YYYY")}
            </p>
            <div className="space-y-2">
              {items.map((w) => (
                <div key={w.id} className="flex items-center justify-between p-2.5 rounded-2xl bg-card border border-border/50 hover:border-primary/30 transition-colors">
                  <div className="flex flex-col gap-1.5">
                    <span className="text-sm font-semibold text-foreground">{w.exercise_name}</span>
                    <div className="flex items-center gap-2 flex-wrap">
                      <CategoryBadge category={w.category} />
                      <IntensityBadge intensity={w.intensity} />
                      <span className="text-xs text-muted-foreground">{w.duration_minutes} min</span>
                    </div>
                    {w.notes && <p className="text-xs text-muted-foreground mt-0.5">{w.notes}</p>}
                  </div>
                  <Link to={`/edit-workout?id=${w.id}`} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
                      <Pencil size={15} />
                    </Link>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                        <Trash2 size={15} />
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete workout?</AlertDialogTitle>
                        <AlertDialogDescription>This will permanently remove this workout entry.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(w.id)}>Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
}