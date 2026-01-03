import { notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { PortalFileList } from "@/components/portal/file-list";
import type { FileRecord, Project } from "@/lib/types";

type Params = Promise<{ accessCode: string }>;

export default async function PortalFilesPage({ params }: { params: Params }) {
  const { accessCode } = await params;
  const supabase = await createServerClient();

  const { data: client } = await supabase
    .from("clients")
    .select("*, projects(id, name, files(*))")
    .eq("access_code", accessCode)
    .single();

  if (!client) {
    notFound();
  }

  // Flatten files from all projects
  const projects = (client.projects ?? []) as (Project & { files: FileRecord[] })[];
  const files = projects.flatMap((project) =>
    (project.files ?? []).map((file) => ({
      ...file,
      project_name: project.name,
    }))
  );

  // Sort by created_at descending
  files.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Files</h2>
        <p className="text-muted-foreground">
          All files shared with you across your projects.
        </p>
      </div>

      <PortalFileList files={files} />
    </div>
  );
}
