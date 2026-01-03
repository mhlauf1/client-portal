"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface ProjectProgressSliderProps {
  projectId: string;
  currentProgress: number;
}

export function ProjectProgressSlider({ projectId, currentProgress }: ProjectProgressSliderProps) {
  const router = useRouter();
  const [progress, setProgress] = useState(currentProgress);
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (progress === currentProgress) return;

    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase
      .from("projects")
      .update({ progress })
      .eq("id", projectId);

    if (error) {
      toast.error("Failed to update progress: " + error.message);
      setLoading(false);
      return;
    }

    toast.success("Progress updated");
    setLoading(false);
    router.refresh();
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Progress value={progress} className="flex-1 h-3" />
        <Input
          type="number"
          min={0}
          max={100}
          value={progress}
          onChange={(e) => setProgress(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
          className="w-20"
        />
        <span className="text-sm text-muted-foreground">%</span>
      </div>
      {progress !== currentProgress && (
        <div className="flex justify-end">
          <Button size="sm" onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save Progress"}
          </Button>
        </div>
      )}
    </div>
  );
}
