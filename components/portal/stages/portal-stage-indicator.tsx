import { CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProjectStage, StageStatus } from "@/lib/types";

interface PortalStageIndicatorProps {
  stages: ProjectStage[];
}

const statusIcons: Record<StageStatus, typeof Circle> = {
  pending: Circle,
  in_progress: PlayCircle,
  completed: CheckCircle2,
};

const statusColors: Record<StageStatus, string> = {
  pending: "text-slate-300 border-slate-300",
  in_progress: "text-blue-500 border-blue-500",
  completed: "text-green-500 border-green-500",
};

export function PortalStageIndicator({ stages }: PortalStageIndicatorProps) {
  const sortedStages = [...stages]
    .filter((s) => s.visible_to_client)
    .sort((a, b) => a.position - b.position);

  if (sortedStages.length === 0) {
    return null;
  }

  const completedCount = sortedStages.filter((s) => s.status === "completed").length;
  const currentStage = sortedStages.find((s) => s.status === "in_progress") ??
    sortedStages.find((s) => s.status === "pending");

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {currentStage ? `Current: ${currentStage.name}` : "All stages completed"}
        </span>
        <span>{completedCount}/{sortedStages.length} completed</span>
      </div>
      <div className="flex items-center gap-1">
        {sortedStages.map((stage, index) => {
          const Icon = statusIcons[stage.status];
          return (
            <div key={stage.id} className="flex items-center flex-1">
              <div
                className={cn(
                  "flex items-center justify-center w-6 h-6 rounded-full border-2",
                  statusColors[stage.status]
                )}
                title={stage.name}
              >
                <Icon className="h-3 w-3" />
              </div>
              {index < sortedStages.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-1",
                    stage.status === "completed" ? "bg-green-500" : "bg-slate-200"
                  )}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
