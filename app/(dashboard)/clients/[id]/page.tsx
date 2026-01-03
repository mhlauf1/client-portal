import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Mail, Building, FolderKanban } from "lucide-react";
import { CopyPortalLink } from "@/components/dashboard/copy-portal-link";
import { AddProjectDialog } from "@/components/dashboard/add-project-dialog";
import { ProjectCard } from "@/components/dashboard/project-card";
import type { Project } from "@/lib/types";

type Params = Promise<{ id: string }>;

export default async function ClientDetailPage({ params }: { params: Params }) {
  const { id } = await params;
  const supabase = await createServerClient();

  const { data: client } = await supabase
    .from("clients")
    .select("*, projects(*)")
    .eq("id", id)
    .single();

  if (!client) {
    notFound();
  }

  const projects = (client.projects ?? []) as Project[];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/clients">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold">{client.name}</h1>
          {client.company && (
            <p className="text-muted-foreground">{client.company}</p>
          )}
        </div>
        <CopyPortalLink accessCode={client.access_code} />
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Contact
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {client.email ? (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${client.email}`} className="hover:underline">
                  {client.email}
                </a>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No email provided</p>
            )}
            {client.company && (
              <div className="flex items-center gap-2 text-sm">
                <Building className="h-4 w-4 text-muted-foreground" />
                {client.company}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Projects
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <FolderKanban className="h-5 w-5 text-muted-foreground" />
              <span className="text-2xl font-bold">{projects.length}</span>
              <span className="text-muted-foreground">total</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Status Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {["not_started", "in_progress", "review", "completed"].map((status) => {
                const count = projects.filter((p) => p.status === status).length;
                if (count === 0) return null;
                return (
                  <Badge key={status} variant="secondary">
                    {status.replace("_", " ")}: {count}
                  </Badge>
                );
              })}
              {projects.length === 0 && (
                <span className="text-sm text-muted-foreground">No projects yet</span>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Projects</h2>
          <AddProjectDialog clientId={client.id} />
        </div>

        {projects.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FolderKanban className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-1">No projects yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Create a project to start tracking work for this client.
              </p>
              <AddProjectDialog clientId={client.id} />
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
