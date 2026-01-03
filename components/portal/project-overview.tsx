import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MessageSquare, ArrowRight, CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Project, Update, ProjectStage, ProjectStatus, StageStatus } from "@/lib/types";

interface ProjectOverviewProps {
  project: Project & { updates: Update[]; stages?: ProjectStage[] };
  accessCode: string;
}

const statusConfig: Record<ProjectStatus, { label: string; className: string }> = {
  not_started: {
    label: "Not Started",
    className: "bg-slate-100 text-slate-700",
  },
  in_progress: {
    label: "In Progress",
    className: "bg-blue-100 text-blue-700",
  },
  review: {
    label: "Review",
    className: "bg-amber-100 text-amber-700",
  },
  completed: {
    label: "Completed",
    className: "bg-green-100 text-green-700",
  },
};

const stageStatusIcons: Record<StageStatus, typeof Circle> = {
  pending: Circle,
  in_progress: PlayCircle,
  completed: CheckCircle2,
};

const stageStatusColors: Record<StageStatus, string> = {
  pending: "text-slate-300",
  in_progress: "text-blue-500",
  completed: "text-green-500",
};

export function ProjectOverview({ project, accessCode }: ProjectOverviewProps) {
  const config = statusConfig[project.status];
  const visibleStages = (project.stages ?? [])
    .filter((s) => s.visible_to_client)
    .sort((a, b) => a.position - b.position);

  const latestUpdate = project.updates.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )[0];

  const formattedDueDate = project.due_date
    ? new Date(project.due_date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <CardTitle className="text-lg">{project.name}</CardTitle>
        <Badge variant="secondary" className={config.className}>
          {config.label}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {project.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {project.description}
          </p>
        )}

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{project.progress}%</span>
          </div>
          <Progress value={project.progress} className="h-2" />
        </div>

        {/* Stage indicators */}
        {visibleStages.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Stages</p>
            <div className="flex items-center gap-1">
              {visibleStages.map((stage, index) => {
                const Icon = stageStatusIcons[stage.status];
                return (
                  <div key={stage.id} className="flex items-center">
                    <div
                      className="flex items-center justify-center"
                      title={stage.name}
                    >
                      <Icon
                        className={cn("h-4 w-4", stageStatusColors[stage.status])}
                      />
                    </div>
                    {index < visibleStages.length - 1 && (
                      <div
                        className={cn(
                          "w-4 h-0.5 mx-0.5",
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
          </div>
        )}

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          {formattedDueDate && (
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              Due {formattedDueDate}
            </div>
          )}
          <div className="flex items-center gap-1">
            <MessageSquare className="h-4 w-4" />
            {project.updates.length} update{project.updates.length !== 1 ? "s" : ""}
          </div>
        </div>

        {latestUpdate && (
          <div className="pt-3 border-t">
            <p className="text-xs text-muted-foreground mb-1">Latest update</p>
            <p className="text-sm line-clamp-2">{latestUpdate.content}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {new Date(latestUpdate.created_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })}
            </p>
          </div>
        )}

        <Link href={`/portal/${accessCode}/projects/${project.id}`}>
          <Button variant="outline" className="w-full mt-2">
            View Details
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}
