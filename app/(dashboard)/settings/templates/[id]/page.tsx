import { notFound } from "next/navigation";
import Link from "next/link";
import { createServerClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { TemplateEditor } from "@/components/dashboard/templates/template-editor";
import type { StageTemplateWithStages } from "@/lib/types";

type Params = Promise<{ id: string }>;

export default async function EditTemplatePage({ params }: { params: Params }) {
  const { id } = await params;
  const supabase = await createServerClient();

  const { data: template } = await supabase
    .from("stage_templates")
    .select("*, stages:stage_template_stages(*)")
    .eq("id", id)
    .single();

  if (!template) {
    notFound();
  }

  const typedTemplate = template as StageTemplateWithStages;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings/templates">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-semibold">Edit Template</h1>
          <p className="text-muted-foreground text-sm">
            Modify your workflow template
          </p>
        </div>
      </div>

      <TemplateEditor template={typedTemplate} />
    </div>
  );
}
