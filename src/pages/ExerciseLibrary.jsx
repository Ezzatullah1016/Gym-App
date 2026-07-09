import React, { useState } from "react";
import { Search, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import CategoryBadge from "@/components/workout/CategoryBadge";

const exercises = [
  // Cardio
  { name: "Running", category: "cardio", muscles: "Full body", description: "Steady-state aerobic running outdoors or on a treadmill." },
  { name: "Cycling", category: "cardio", muscles: "Legs, core", description: "Low-impact cardio on a bike — stationary or outdoor." },
  { name: "Jump Rope", category: "cardio", muscles: "Full body", description: "High-intensity skipping rope exercise for endurance." },
  { name: "Swimming", category: "cardio", muscles: "Full body", description: "Full-body low-impact aerobic workout in water." },
  { name: "Rowing", category: "cardio", muscles: "Back, arms, legs", description: "Rowing machine cardio targeting upper and lower body." },
  // Strength
  { name: "Bench Press", category: "strength", muscles: "Chest, shoulders, triceps", description: "Barbell or dumbbell press lying on a flat bench." },
  { name: "Squat", category: "strength", muscles: "Quads, glutes, hamstrings", description: "Fundamental lower body compound movement." },
  { name: "Deadlift", category: "strength", muscles: "Back, glutes, hamstrings", description: "Hip-hinge pull from the floor targeting the posterior chain." },
  { name: "Pull-up", category: "strength", muscles: "Back, biceps", description: "Bodyweight vertical pulling movement on a bar." },
  { name: "Overhead Press", category: "strength", muscles: "Shoulders, triceps", description: "Barbell or dumbbell press overhead while standing." },
  { name: "Dumbbell Row", category: "strength", muscles: "Back, biceps", description: "Unilateral rowing movement for back thickness." },
  { name: "Lunges", category: "strength", muscles: "Quads, glutes", description: "Unilateral leg exercise for strength and balance." },
  // Flexibility
  { name: "Downward Dog", category: "flexibility", muscles: "Hamstrings, calves, shoulders", description: "Classic yoga pose stretching the entire back chain." },
  { name: "Pigeon Pose", category: "flexibility", muscles: "Hip flexors, glutes", description: "Deep hip opener targeting the piriformis." },
  { name: "Cat-Cow Stretch", category: "flexibility", muscles: "Spine, core", description: "Spinal mobilization flow between two positions." },
  { name: "Seated Forward Fold", category: "flexibility", muscles: "Hamstrings, lower back", description: "Seated stretch reaching toward the feet." },
  // HIIT
  { name: "Burpees", category: "hiit", muscles: "Full body", description: "High-intensity full-body movement combining squat, plank, and jump." },
  { name: "Mountain Climbers", category: "hiit", muscles: "Core, shoulders", description: "Fast-paced plank-based movement for core and cardio." },
  { name: "Box Jumps", category: "hiit", muscles: "Legs, glutes", description: "Explosive plyometric jump onto an elevated box." },
  { name: "Kettlebell Swings", category: "hiit", muscles: "Glutes, hamstrings, core", description: "Hip-hinge explosive swing with a kettlebell." },
  // Balance
  { name: "Single-Leg Stand", category: "balance", muscles: "Ankles, core", description: "Standing on one leg to improve proprioception and stability." },
  { name: "Bosu Ball Squat", category: "balance", muscles: "Legs, core", description: "Squat performed on an unstable surface for balance training." },
  // Sports
  { name: "Basketball Drills", category: "sports", muscles: "Full body", description: "Dribbling, shooting, and agility drills for basketball." },
  { name: "Tennis Rally", category: "sports", muscles: "Arms, core, legs", description: "Sustained ball rally practice for endurance and reflexes." },
];

const categories = ["all", "cardio", "strength", "flexibility", "hiit", "balance", "sports"];

export default function ExerciseLibrary() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const filtered = exercises.filter((e) => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase()) || e.muscles.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === "all" || e.category === category;
    return matchSearch && matchCat;
  });

  const grouped = categories.slice(1).reduce((acc, cat) => {
    const items = filtered.filter((e) => e.category === cat);
    if (items.length) acc[cat] = items;
    return acc;
  }, {});

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
          <BookOpen size={18} className="text-primary" />
        </div>
        <h1 className="text-xl font-bold text-foreground">Exercise Library</h1>
      </div>

      {/* Search + filter */}
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search exercises or muscles…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9 bg-secondary/50 border-border/50 h-10" />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {categories.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${category === cat ? "bg-primary text-primary-foreground" : "bg-secondary/50 text-muted-foreground hover:text-foreground"}`}>
              {cat === "all" ? "All" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <p className="text-muted-foreground text-sm text-center py-12">No exercises found.</p>
      ) : category !== "all" ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((ex) => <ExerciseCard key={ex.name} ex={ex} />)}
        </div>
      ) : (
        Object.entries(grouped).map(([cat, items]) => (
          <div key={cat}>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 capitalize">{cat}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {items.map((ex) => <ExerciseCard key={ex.name} ex={ex} />)}
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function ExerciseCard({ ex }) {
  return (
    <div className="bg-card border border-border/50 rounded-2xl p-4 hover:border-primary/30 transition-colors">
      <div className="flex items-start justify-between gap-2 mb-2">
        <span className="text-sm font-semibold text-foreground">{ex.name}</span>
        <CategoryBadge category={ex.category} />
      </div>
      <p className="text-xs text-muted-foreground mb-1">{ex.description}</p>
      <p className="text-xs text-primary/80 font-medium">💪 {ex.muscles}</p>
    </div>
  );
}