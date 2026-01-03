import { notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { ProjectOverview } from "@/components/portal/project-overview";
import { Card, CardContent } from "@/components/ui/card";
import { FolderKanban } from "lucide-react";
import type { Project, Update, ProjectStage } from "@/lib/types";

type Params = Promise<{ accessCode: string }>;

export default async function PortalPage({ params }: { params: Params }) {
  const { accessCode } = await params;
  const supabase = await createServerClient();

  const { data: client } = await supabase
    .from("clients")
    .select("*, projects(*, updates(*), stages:project_stages(*))")
    .eq("access_code", accessCode)
    .single();

  if (!client) {
    notFound();
  }

  const projects = (client.projects ?? []) as (Project & {
    updates: Update[];
    stages: ProjectStage[];
  })[];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Welcome, {client.name}</h2>
        <p className="text-muted-foreground">
          Here&apos;s an overview of your projects.
        </p>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderKanban className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-1">No projects yet</h3>
            <p className="text-muted-foreground text-center">
              Your projects will appear here once they&apos;re created.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((project) => (
            <ProjectOverview
              key={project.id}
              project={project}
              accessCode={accessCode}
            />
          ))}
        </div>
      )}
    </div>
  );
}
