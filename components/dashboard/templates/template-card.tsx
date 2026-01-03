"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Pencil, Copy, Star, Trash2, Layers } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { StageTemplateWithStages } from "@/lib/types";

interface TemplateCardProps {
  template: StageTemplateWithStages;
}

export function TemplateCard({ template }: TemplateCardProps) {
  const router = useRouter();
  const sortedStages = [...(template.stages || [])].sort(
    (a, b) => a.position - b.position
  );

  const handleSetDefault = async () => {
    const supabase = createClient();

    // First, unset all other defaults
    await supabase
      .from("stage_templates")
      .update({ is_default: false })
      .neq("id", template.id);

    // Set this one as default
    const { error } = await supabase
      .from("stage_templates")
      .update({ is_default: true })
      .eq("id", template.id);

    if (error) {
      toast.error("Failed to set as default");
    } else {
      toast.success("Template set as default");
      router.refresh();
    }
  };

  const handleDuplicate = async () => {
    const supabase = createClient();

    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      toast.error("You must be logged in");
      return;
    }

    // Create new template
    const { data: newTemplate, error: templateError } = await supabase
      .from("stage_templates")
      .insert({
        user_id: user.id,
        name: `${template.name} (Copy)`,
        description: template.description,
        is_default: false,
      })
      .select()
      .single();

    if (templateError || !newTemplate) {
      toast.error("Failed to duplicate template");
      return;
    }

    // Copy stages
    if (sortedStages.length > 0) {
      const stagesToInsert = sortedStages.map((stage) => ({
        template_id: newTemplate.id,
        name: stage.name,
        description: stage.description,
        position: stage.position,
        field_schema: stage.field_schema,
      }));

      await supabase.from("stage_template_stages").insert(stagesToInsert);
    }

    toast.success("Template duplicated");
    router.refresh();
  };

  const handleDelete = async () => {
    if (!confirm("Delete this template? Projects using it will keep their stages.")) {
      return;
    }

    const supabase = createClient();
    const { error } = await supabase
      .from("stage_templates")
      .delete()
      .eq("id", template.id);

    if (error) {
      toast.error("Failed to delete template");
    } else {
      toast.success("Template deleted");
      router.refresh();
    }
  };

  return (
    <Card className="relative">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              {template.name}
              {template.is_default && (
                <Badge variant="secondary" className="text-xs">
                  <Star className="h-3 w-3 mr-1 fill-current" />
                  Default
                </Badge>
              )}
            </CardTitle>
            {template.description && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {template.description}
              </p>
            )}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={`/settings/templates/${template.id}`}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDuplicate}>
                <Copy className="h-4 w-4 mr-2" />
                Duplicate
              </DropdownMenuItem>
              {!template.is_default && (
                <DropdownMenuItem onClick={handleSetDefault}>
                  <Star className="h-4 w-4 mr-2" />
                  Set as Default
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Layers className="h-4 w-4" />
            <span>{sortedStages.length} stages</span>
          </div>
          {sortedStages.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {sortedStages.map((stage, index) => (
                <Badge key={stage.id} variant="outline" className="text-xs">
                  {index + 1}. {stage.name}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
