"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import type { ProjectStatus } from "@/lib/types";

interface ProjectStatusSelectProps {
  projectId: string;
  currentStatus: ProjectStatus;
}

const statusOptions: { value: ProjectStatus; label: string }[] = [
  { value: "not_started", label: "Not Started" },
  { value: "in_progress", label: "In Progress" },
  { value: "review", label: "Review" },
  { value: "completed", label: "Completed" },
];

export function ProjectStatusSelect({ projectId, currentStatus }: ProjectStatusSelectProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleChange = async (value: ProjectStatus) => {
    if (value === currentStatus) return;

    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase
      .from("projects")
      .update({ status: value })
      .eq("id", projectId);

    if (error) {
      toast.error("Failed to update status: " + error.message);
      setLoading(false);
      return;
    }

    toast.success("Status updated");
    setLoading(false);
    router.refresh();
  };

  return (
    <Select value={currentStatus} onValueChange={handleChange} disabled={loading}>
      <SelectTrigger className="w-[180px]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {statusOptions.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
