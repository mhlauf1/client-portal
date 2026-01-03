import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Calendar } from "lucide-react";
import { PortalProjectStagesView } from "@/components/portal/stages/portal-project-stages-view";
import { ProjectStatusBadge } from "@/components/dashboard/project-status-badge";
import type { Project, Update, ProjectStageWithFiles } from "@/lib/types";

type Params = Promise<{ accessCode: string; projectId: string }>;

export default async function PortalProjectPage({ params }: { params: Params }) {
  const { accessCode, projectId } = await params;
  const supabase = await createServerClient();

  // Verify access code and get client
  const { data: client } = await supabase
    .from("clients")
    .select("id, name")
    .eq("access_code", accessCode)
    .single();

  if (!client) {
    notFound();
  }

  // Get project (verify it belongs to this client)
  const { data: project } = await supabase
    .from("projects")
    .select("*, updates(*)")
    .eq("id", projectId)
    .eq("client_id", client.id)
    .single();

  if (!project) {
    notFound();
  }

  // Get visible stages with files
  const { data: stages } = await supabase
    .from("project_stages")
    .select("*, files:stage_files(*)")
    .eq("project_id", projectId)
    .eq("visible_to_client", true)
    .order("position");

  const typedProject = project as Project & { updates: Update[] };
  const typedStages = (stages ?? []) as ProjectStageWithFiles[];

  const formattedDueDate = typedProject.due_date
    ? new Date(typedProject.due_date).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/portal/${accessCode}`}>
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold">{typedProject.name}</h1>
          <p className="text-muted-foreground">Project Details</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Overview</CardTitle>
            <ProjectStatusBadge status={typedProject.status} />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {typedProject.description && (
            <p className="text-sm">{typedProject.description}</p>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Progress</p>
              <div className="mt-2 space-y-2">
                <Progress value={typedProject.progress} className="h-2" />
                <p className="text-sm font-medium">{typedProject.progress}% complete</p>
              </div>
            </div>

            {formattedDueDate && (
              <div>
                <p className="text-sm text-muted-foreground">Due Date</p>
                <div className="flex items-center gap-2 mt-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{formattedDueDate}</span>
                </div>
              </div>
            )}

            <div>
              <p className="text-sm text-muted-foreground">Stages</p>
              <p className="text-2xl font-bold mt-1">{typedStages.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {typedStages.length > 0 && (
        <PortalProjectStagesView stages={typedStages} />
      )}

      {typedProject.updates.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Updates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {typedProject.updates
                .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
                .slice(0, 5)
                .map((update) => (
                  <div key={update.id} className="border-b pb-4 last:border-0 last:pb-0">
                    <p className="text-sm whitespace-pre-wrap">{update.content}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(update.created_at).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
