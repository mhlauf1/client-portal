"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Plus, GripVertical, Trash2, ChevronDown, ChevronUp } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { FieldSchemaBuilder } from "./field-schema-builder";
import type { StageTemplateWithStages, StageTemplateStage, FieldSchemaItem } from "@/lib/types";

interface TemplateEditorProps {
  template?: StageTemplateWithStages;
}

interface StageFormData {
  id?: string;
  name: string;
  description: string;
  position: number;
  field_schema: FieldSchemaItem[];
  isExpanded: boolean;
}

export function TemplateEditor({ template }: TemplateEditorProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState(template?.name ?? "");
  const [description, setDescription] = useState(template?.description ?? "");
  const [isDefault, setIsDefault] = useState(template?.is_default ?? false);
  const [stages, setStages] = useState<StageFormData[]>(() => {
    if (template?.stages && template.stages.length > 0) {
      return [...template.stages]
        .sort((a, b) => a.position - b.position)
        .map((s) => ({
          id: s.id,
          name: s.name,
          description: s.description ?? "",
          position: s.position,
          field_schema: s.field_schema ?? [],
          isExpanded: false,
        }));
    }
    return [];
  });

  const addStage = () => {
    setStages([
      ...stages,
      {
        name: "",
        description: "",
        position: stages.length,
        field_schema: [],
        isExpanded: true,
      },
    ]);
  };

  const removeStage = (index: number) => {
    setStages(stages.filter((_, i) => i !== index).map((s, i) => ({ ...s, position: i })));
  };

  const updateStage = (index: number, updates: Partial<StageFormData>) => {
    setStages(stages.map((s, i) => (i === index ? { ...s, ...updates } : s)));
  };

  const moveStage = (index: number, direction: "up" | "down") => {
    if (
      (direction === "up" && index === 0) ||
      (direction === "down" && index === stages.length - 1)
    ) {
      return;
    }

    const newStages = [...stages];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    [newStages[index], newStages[targetIndex]] = [newStages[targetIndex], newStages[index]];
    setStages(newStages.map((s, i) => ({ ...s, position: i })));
  };

  const toggleStageExpanded = (index: number) => {
    setStages(stages.map((s, i) => (i === index ? { ...s, isExpanded: !s.isExpanded } : s)));
  };

  const handleSubmit = async () => {
    if (!name.trim()) {
      toast.error("Template name is required");
      return;
    }

    if (stages.some((s) => !s.name.trim())) {
      toast.error("All stages must have a name");
      return;
    }

    setIsLoading(true);
    const supabase = createClient();

    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("You must be logged in");
        setIsLoading(false);
        return;
      }

      if (template) {
        // Update existing template
        const { error: templateError } = await supabase
          .from("stage_templates")
          .update({
            name: name.trim(),
            description: description.trim() || null,
            is_default: isDefault,
          })
          .eq("id", template.id);

        if (templateError) throw templateError;

        // Delete existing stages
        await supabase
          .from("stage_template_stages")
          .delete()
          .eq("template_id", template.id);

        // Insert updated stages
        if (stages.length > 0) {
          const { error: stagesError } = await supabase
            .from("stage_template_stages")
            .insert(
              stages.map((s) => ({
                template_id: template.id,
                name: s.name.trim(),
                description: s.description.trim() || null,
                position: s.position,
                field_schema: s.field_schema,
              }))
            );

          if (stagesError) throw stagesError;
        }

        toast.success("Template updated");
      } else {
        // Create new template
        const { data: newTemplate, error: templateError } = await supabase
          .from("stage_templates")
          .insert({
            user_id: user.id,
            name: name.trim(),
            description: description.trim() || null,
            is_default: isDefault,
          })
          .select()
          .single();

        if (templateError || !newTemplate) throw templateError;

        // Insert stages
        if (stages.length > 0) {
          const { error: stagesError } = await supabase
            .from("stage_template_stages")
            .insert(
              stages.map((s) => ({
                template_id: newTemplate.id,
                name: s.name.trim(),
                description: s.description.trim() || null,
                position: s.position,
                field_schema: s.field_schema,
              }))
            );

          if (stagesError) throw stagesError;
        }

        toast.success("Template created");
      }

      router.push("/settings/templates");
      router.refresh();
    } catch (error) {
      toast.error(template ? "Failed to update template" : "Failed to create template");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Card>
        <CardHeader>
          <CardTitle>Template Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Template Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Web Project, Brand Identity"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe when to use this template..."
              rows={2}
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isDefault"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="isDefault" className="font-normal">
              Set as default template for new projects
            </Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Stages</CardTitle>
          <Button onClick={addStage} size="sm">
            <Plus className="h-4 w-4 mr-2" />
            Add Stage
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {stages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>No stages defined yet.</p>
              <p className="text-sm">Add stages to define your workflow.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stages.map((stage, index) => (
                <div
                  key={index}
                  className="border rounded-lg bg-slate-50"
                >
                  <div className="flex items-center gap-2 p-3">
                    <GripVertical className="h-4 w-4 text-muted-foreground" />
                    <Badge variant="outline" className="font-mono">
                      {index + 1}
                    </Badge>
                    <Input
                      value={stage.name}
                      onChange={(e) => updateStage(index, { name: e.target.value })}
                      placeholder="Stage name"
                      className="flex-1 bg-white"
                    />
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => moveStage(index, "up")}
                        disabled={index === 0}
                        className="h-8 w-8"
                      >
                        <ChevronUp className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => moveStage(index, "down")}
                        disabled={index === stages.length - 1}
                        className="h-8 w-8"
                      >
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => toggleStageExpanded(index)}
                        className="h-8 w-8"
                      >
                        {stage.isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeStage(index)}
                        className="h-8 w-8 text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {stage.isExpanded && (
                    <div className="border-t p-4 space-y-4">
                      <div className="space-y-2">
                        <Label>Description</Label>
                        <Textarea
                          value={stage.description}
                          onChange={(e) =>
                            updateStage(index, { description: e.target.value })
                          }
                          placeholder="What happens in this stage?"
                          rows={2}
                        />
                      </div>

                      <FieldSchemaBuilder
                        fields={stage.field_schema}
                        onChange={(fields) =>
                          updateStage(index, { field_schema: fields })
                        }
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button
          variant="outline"
          onClick={() => router.push("/settings/templates")}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button onClick={handleSubmit} disabled={isLoading}>
          {isLoading
            ? template
              ? "Saving..."
              : "Creating..."
            : template
            ? "Save Template"
            : "Create Template"}
        </Button>
      </div>
    </div>
  );
}
