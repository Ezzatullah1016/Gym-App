import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { User, Camera } from "lucide-react";

export default function ProfileSettings() {
  const { toast } = useToast();
  const [user, setUser] = useState(null);
  const [fullName, setFullName] = useState("");
  const [units, setUnits] = useState("metric");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44.auth.me().then((u) => {
      setUser(u);
      setFullName(u.full_name || "");
      setUnits(u.units || "metric");
      setAvatarUrl(u.avatar_url || "");
    });
  }, []);

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setAvatarUrl(file_url);
    } catch {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({ full_name: fullName, units, avatar_url: avatarUrl });
      toast({ title: "Profile updated!" });
    } catch {
      toast({ title: "Failed to update profile", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-lg mx-auto space-y-8">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center">
          <User size={18} className="text-primary" />
        </div>
        <h1 className="text-xl font-bold text-foreground">Profile Settings</h1>
      </div>

      {/* Avatar */}
      <div className="flex flex-col items-center gap-3">
        <div className="relative">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Avatar" className="w-24 h-24 rounded-full object-cover border-2 border-primary/40" />
          ) : (
            <div className="w-24 h-24 rounded-full bg-secondary flex items-center justify-center border-2 border-border/50">
              <User size={36} className="text-muted-foreground" />
            </div>
          )}
          <label className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary flex items-center justify-center cursor-pointer hover:bg-primary/80 transition-colors">
            {uploading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Camera size={14} className="text-primary-foreground" />}
            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          </label>
        </div>
        <p className="text-sm text-muted-foreground">{user.email}</p>
      </div>

      {/* Form */}
      <div className="space-y-5">
        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Full Name</Label>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} className="bg-secondary/50 border-border/50 h-11" placeholder="Your name" />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Email</Label>
          <Input value={user.email} disabled className="bg-secondary/30 border-border/50 h-11 opacity-60" />
        </div>

        <div>
          <Label className="text-xs text-muted-foreground uppercase tracking-wider mb-1.5 block">Measurement Units</Label>
          <Select value={units} onValueChange={setUnits}>
            <SelectTrigger className="bg-secondary/50 border-border/50 h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="metric">Metric (kg, km)</SelectItem>
              <SelectItem value="imperial">Imperial (lbs, miles)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={handleSave} disabled={saving} className="w-full h-11 font-semibold">
          {saving ? "Saving…" : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}