"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Circle, PlayCircle, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { StageContent } from "./stage-content";
import { ApplyTemplateDialog } from "../templates/apply-template-dialog";
import type { ProjectStageWithFiles, Project, Update, FileRecord, StageStatus } from "@/lib/types";

interface ProjectStagesViewProps {
  project: Project;
  stages: ProjectStageWithFiles[];
  updates: Update[];
  files: FileRecord[];
  children: React.ReactNode; // The overview content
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

export function ProjectStagesView({
  project,
  stages,
  updates,
  files,
  children,
}: ProjectStagesViewProps) {
  const [activeTab, setActiveTab] = useState("overview");
  const sortedStages = [...stages].sort((a, b) => a.position - b.position);

  // Calculate stage progress
  const completedStages = stages.filter((s) => s.status === "completed").length;
  const totalStages = stages.length;
  const stageProgress = totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0;

  if (stages.length === 0) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Layers className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Stages Configured</h3>
            <p className="text-muted-foreground text-sm mb-4 text-center max-w-md">
              Apply a stage template to organize this project into phases like
              Planning, Design, and Production.
            </p>
            <ApplyTemplateDialog projectId={project.id}>
              <Button>
                <Layers className="h-4 w-4 mr-2" />
                Apply Template
              </Button>
            </ApplyTemplateDialog>
          </CardContent>
        </Card>
        {children}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stage Progress Bar */}
      <Card>
        <CardContent className="py-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Stage Progress</span>
            <span className="text-sm text-muted-foreground">
              {completedStages} of {totalStages} stages completed
            </span>
          </div>
          <div className="flex items-center gap-2">
            {sortedStages.map((stage, index) => {
              const Icon = statusIcons[stage.status];
              return (
                <div key={stage.id} className="flex items-center flex-1">
                  <button
                    onClick={() => setActiveTab(stage.id)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-md transition-colors text-sm",
                      activeTab === stage.id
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

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full justify-start h-auto flex-wrap gap-1 bg-slate-100 p-1">
          <TabsTrigger value="overview" className="data-[state=active]:bg-white">
            Overview
          </TabsTrigger>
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

        <TabsContent value="overview" className="mt-6">
          {children}
        </TabsContent>

        {sortedStages.map((stage) => (
          <TabsContent key={stage.id} value={stage.id} className="mt-6">
            <StageContent stage={stage} projectId={project.id} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
