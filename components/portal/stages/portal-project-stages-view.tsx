"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { PortalStageContent } from "./portal-stage-content";
import type { ProjectStageWithFiles, StageStatus } from "@/lib/types";

interface PortalProjectStagesViewProps {
  stages: ProjectStageWithFiles[];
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

export function PortalProjectStagesView({ stages }: PortalProjectStagesViewProps) {
  const sortedStages = [...stages].sort((a, b) => a.position - b.position);
  const [activeStage, setActiveStage] = useState(sortedStages[0]?.id ?? "");

  if (sortedStages.length === 0) {
    return null;
  }

  // Calculate completion
  const completedCount = sortedStages.filter((s) => s.status === "completed").length;

  return (
    <div className="space-y-4">
      {/* Progress indicator */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between mb-3 text-sm">
            <span className="font-medium">Project Stages</span>
            <span className="text-muted-foreground">
              {completedCount} of {sortedStages.length} completed
            </span>
          </div>
          <div className="flex items-center gap-2">
            {sortedStages.map((stage, index) => {
              const Icon = statusIcons[stage.status];
              return (
                <div key={stage.id} className="flex items-center flex-1">
                  <button
                    onClick={() => setActiveStage(stage.id)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-md transition-colors text-sm",
                      activeStage === stage.id
                        ? "bg-slate-100"
                        : "hover:bg-slate-50"
                    )}
                  >
                    <Icon className={cn("h-4 w-4", statusColors[stage.status])} />
                    <span className="hidden md:inline truncate">{stage.name}</span>
                    <span className="md:hidden">{index + 1}</span>
                  </button>
                  {index < sortedStages.length - 1 && (
                    <div
                      className={cn(
                        "flex-1 h-0.5 mx-2",
                        stage.status === "completed"
                          ? "bg-green-500"
                          : "bg-slate-200"
                      )}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Stage tabs */}
      <Tabs value={activeStage} onValueChange={setActiveStage}>
        <TabsList className="w-full justify-start h-auto flex-wrap gap-1 bg-slate-100 p-1">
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

        {sortedStages.map((stage) => (
          <TabsContent key={stage.id} value={stage.id} className="mt-6">
            <PortalStageContent stage={stage} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
