"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Plus, Layers, Star } from "lucide-react";
import { toast } from "sonner";
import type { StageTemplateWithStages } from "@/lib/types";

interface AddProjectDialogProps {
  clientId: string;
}

export function AddProjectDialog({ clientId }: AddProjectDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [templates, setTemplates] = useState<StageTemplateWithStages[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("none");
  const [loadingTemplates, setLoadingTemplates] = useState(false);

  useEffect(() => {
    if (open) {
      loadTemplates();
    }
  }, [open]);

  const loadTemplates = async () => {
    setLoadingTemplates(true);
    const supabase = createClient();

    const { data } = await supabase
      .from("stage_templates")
      .select("*, stages:stage_template_stages(*)")
      .order("is_default", { ascending: false })
      .order("name");

    const typedTemplates = (data ?? []) as StageTemplateWithStages[];
    setTemplates(typedTemplates);

    // Auto-select default template
    const defaultTemplate = typedTemplates.find((t) => t.is_default);
    if (defaultTemplate) {
      setSelectedTemplateId(defaultTemplate.id);
    }

    setLoadingTemplates(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const supabase = createClient();

    // Create the project
    const { data: project, error } = await supabase
      .from("projects")
      .insert({
        client_id: clientId,
        name,
        description: description || null,
        due_date: dueDate || null,
      })
      .select()
      .single();

    if (error || !project) {
      toast.error("Failed to create project: " + error?.message);
      setLoading(false);
      return;
    }

    // Apply template if selected
    if (selectedTemplateId && selectedTemplateId !== "none") {
      const { error: templateError } = await supabase.rpc(
        "apply_template_to_project",
        {
          p_project_id: project.id,
          p_template_id: selectedTemplateId,
        }
      );

      if (templateError) {
        toast.error("Project created but failed to apply template");
      }
    }

    toast.success("Project created successfully");
    setOpen(false);
    setName("");
    setDescription("");
    setDueDate("");
    setSelectedTemplateId("none");
    setLoading(false);
    router.refresh();
  };

  const selectedTemplate = templates.find((t) => t.id === selectedTemplateId);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Project
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create New Project</DialogTitle>
          <DialogDescription>
            Add a new project for this client to track.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name *</Label>
              <Input
                id="name"
                placeholder="Website Redesign"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the project..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={loading}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="template">Stage Template</Label>
              <Select
                value={selectedTemplateId}
                onValueChange={setSelectedTemplateId}
                disabled={loading || loadingTemplates}
              >
                <SelectTrigger id="template">
                  <SelectValue placeholder="Select a template..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-muted-foreground" />
                      <span>No template</span>
                    </div>
                  </SelectItem>
                  {templates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      <div className="flex items-center gap-2">
                        <Layers className="h-4 w-4" />
                        <span>{template.name}</span>
                        {template.is_default && (
                          <Star className="h-3 w-3 fill-current text-amber-500" />
                        )}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedTemplate && (
                <div className="mt-2 p-3 bg-slate-50 rounded-md">
                  <p className="text-xs text-muted-foreground mb-2">
                    {selectedTemplate.description || "No description"}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {[...(selectedTemplate.stages || [])]
                      .sort((a, b) => a.position - b.position)
                      .map((stage, index) => (
                        <Badge key={stage.id} variant="outline" className="text-xs">
                          {index + 1}. {stage.name}
                        </Badge>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create Project"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
