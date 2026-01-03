import Link from "next/link";
import { createServerClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Layers, ArrowLeft } from "lucide-react";
import { TemplateCard } from "@/components/dashboard/templates/template-card";
import type { StageTemplateWithStages } from "@/lib/types";

export default async function TemplatesPage() {
  const supabase = await createServerClient();

  const { data: templates } = await supabase
    .from("stage_templates")
    .select("*, stages:stage_template_stages(*)")
    .order("created_at", { ascending: false });

  const typedTemplates = (templates ?? []) as StageTemplateWithStages[];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-semibold">Stage Templates</h1>
            <p className="text-muted-foreground text-sm">
              Define reusable workflows for your projects
            </p>
          </div>
        </div>
        <Link href="/settings/templates/new">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            Create Template
          </Button>
        </Link>
      </div>

      {typedTemplates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Layers className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No templates yet</h3>
            <p className="text-muted-foreground text-sm mb-4">
              Create your first stage template to organize your project workflows
            </p>
            <Link href="/settings/templates/new">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Template
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {typedTemplates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      )}
    </div>
  );
}
