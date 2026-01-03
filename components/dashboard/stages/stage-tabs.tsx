"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProjectStageWithFiles, StageStatus } from "@/lib/types";

interface StageTabsProps {
  stages: ProjectStageWithFiles[];
  activeStage: string;
  onStageChange: (stageId: string) => void;
  showOverview?: boolean;
}

const statusIcons: Record<StageStatus, typeof Circle> = {
  pending: Circle,
  in_progress: PlayCircle,
  completed: CheckCircle2,
};

const statusColors: Record<StageStatus, string> = {
  pending: "text-slate-400",
  in_progress: "text-blue-500",
  completed: "text-green-500",
};

export function StageTabs({
  stages,
  activeStage,
  onStageChange,
  showOverview = true,
}: StageTabsProps) {
  const sortedStages = [...stages].sort((a, b) => a.position - b.position);

  return (
    <Tabs value={activeStage} onValueChange={onStageChange} className="w-full">
      <TabsList className="w-full justify-start h-auto flex-wrap gap-1 bg-slate-100 p-1">
        {showOverview && (
          <TabsTrigger
            value="overview"
            className="data-[state=active]:bg-white"
          >
            Overview
          </TabsTrigger>
        )}
        {sortedStages.map((stage) => {
          const Icon = statusIcons[stage.status];
          return (
            <TabsTrigger
              key={stage.id}
              value={stage.id}
              className="data-[state=active]:bg-white flex items-center gap-2"
            >
              <Icon className={cn("h-4 w-4", statusColors[stage.status])} />
              <span>{stage.name}</span>
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
