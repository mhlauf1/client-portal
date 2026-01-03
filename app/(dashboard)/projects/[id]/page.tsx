import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { ProjectStatusSelect } from "@/components/dashboard/project-status-select";
import { ProjectProgressSlider } from "@/components/dashboard/project-progress-slider";
import { UpdateForm } from "@/components/dashboard/update-form";
import { UpdatesTimeline } from "@/components/dashboard/updates-timeline";
import { FileUploader } from "@/components/dashboard/file-uploader";
import { FileList } from "@/components/dashboard/file-list";
import { ProjectStagesView } from "@/components/dashboard/stages/project-stages-view";
import type { Project, Update, FileRecord, ProjectStageWithFiles } from "@/lib/types";

type Params = Promise<{ id: string }>;

export default async function ProjectDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const supabase = await createServerClient();

  const { data: project } = await supabase
    .from("projects")
    .select("*, clients(id, name), updates(*), files(*)")
    .eq("id", id)
    .single();

  if (!project) {
    notFound();
  }

  // Fetch project stages with their files
  const { data: stages } = await supabase
    .from("project_stages")
    .select("*, files:stage_files(*)")
    .eq("project_id", id)
    .order("position");

  const typedProject = project as Project & {
    clients: { id: string; name: string };
    updates: Update[];
    files: FileRecord[];
  };

  const typedStages = (stages ?? []) as ProjectStageWithFiles[];

  const updates = typedProject.updates.sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  const formattedDueDate = typedProject.due_date
    ? new Date(typedProject.due_date).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  // Overview content to be rendered in the Overview tab
  const overviewContent = (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {typedProject.description && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">
                  Description
                </h3>
                <p className="text-sm">{typedProject.description}</p>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2">
                  Status
                </h3>
                <ProjectStatusSelect
                  projectId={typedProject.id}
                  currentStatus={typedProject.status}
                />
              </div>

              {formattedDueDate && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">
                    Due Date
                  </h3>
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    {formattedDueDate}
                  </div>
                </div>
              )}
            </div>

            <div>
              <h3 className="text-sm font-medium text-muted-foreground mb-2">
                Progress
              </h3>
              <ProjectProgressSlider
                projectId={typedProject.id}
                currentProgress={typedProject.progress}
              />
            </div>
          </CardContent>
        </Card>

        <UpdateForm projectId={typedProject.id} />
        <UpdatesTimeline updates={updates} />

        <Card>
          <CardHeader>
            <CardTitle>General Files</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FileUploader projectId={typedProject.id} />
            <FileList files={typedProject.files} />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Updates</p>
              <p className="text-2xl font-bold">{updates.length}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Progress</p>
              <p className="text-2xl font-bold">{typedProject.progress}%</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Stages</p>
              <p className="text-2xl font-bold">{typedStages.length}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Created</p>
              <p className="text-sm">
                {new Date(typedProject.created_at).toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/projects">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold">{typedProject.name}</h1>
          <Link
            href={`/clients/${typedProject.clients.id}`}
            className="text-muted-foreground hover:underline flex items-center gap-1"
          >
            <User className="h-3 w-3" />
            {typedProject.clients.name}
          </Link>
        </div>
      </div>

      <ProjectStagesView
        project={typedProject}
        stages={typedStages}
        updates={updates}
        files={typedProject.files}
      >
        {overviewContent}
      </ProjectStagesView>
    </div>
  );
}
