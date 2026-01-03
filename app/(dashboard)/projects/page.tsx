import { createServerClient } from "@/lib/supabase/server";
import { ProjectCard } from "@/components/dashboard/project-card";
import { Card, CardContent } from "@/components/ui/card";
import { FolderKanban } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Project, ProjectStatus } from "@/lib/types";

export default async function ProjectsPage() {
  const supabase = await createServerClient();

  const { data: projects } = await supabase
    .from("projects")
    .select("*, clients(name)")
    .order("updated_at", { ascending: false });

  const typedProjects = (projects ?? []) as (Project & { clients: { name: string } })[];

  const projectsByStatus = {
    all: typedProjects,
    not_started: typedProjects.filter((p) => p.status === "not_started"),
    in_progress: typedProjects.filter((p) => p.status === "in_progress"),
    review: typedProjects.filter((p) => p.status === "review"),
    completed: typedProjects.filter((p) => p.status === "completed"),
  };

  const statusLabels: Record<string, string> = {
    all: "All",
    not_started: "Not Started",
    in_progress: "In Progress",
    review: "Review",
    completed: "Completed",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Projects</h1>
        <p className="text-muted-foreground">
          All projects across your clients.
        </p>
      </div>

      {typedProjects.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <FolderKanban className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-1">No projects yet</h3>
            <p className="text-muted-foreground text-center">
              Create a project from a client&apos;s page to get started.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Tabs defaultValue="all">
          <TabsList>
            {Object.entries(statusLabels).map(([key, label]) => (
              <TabsTrigger key={key} value={key}>
                {label} ({projectsByStatus[key as keyof typeof projectsByStatus].length})
              </TabsTrigger>
            ))}
          </TabsList>

          {Object.keys(statusLabels).map((status) => (
            <TabsContent key={status} value={status} className="mt-6">
              {projectsByStatus[status as keyof typeof projectsByStatus].length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No projects with this status.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {projectsByStatus[status as keyof typeof projectsByStatus].map((project) => (
                    <ProjectCard key={project.id} project={project} />
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}
    </div>
  );
}
