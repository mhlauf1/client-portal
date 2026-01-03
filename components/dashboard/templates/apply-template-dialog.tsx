"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Layers, Star, CheckCircle2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { StageTemplateWithStages } from "@/lib/types";

interface ApplyTemplateDialogProps {
  projectId: string;
  children: React.ReactNode;
}

export function ApplyTemplateDialog({
  projectId,
  children,
}: ApplyTemplateDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [templates, setTemplates] = useState<StageTemplateWithStages[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isApplying, setIsApplying] = useState(false);

  useEffect(() => {
    if (open) {
      loadTemplates();
    }
  }, [open]);

  const loadTemplates = async () => {
    setIsLoading(true);
    const supabase = createClient();

    const { data } = await supabase
      .from("stage_templates")
      .select("*, stages:stage_template_stages(*)")
      .order("is_default", { ascending: false })
      .order("name");

    setTemplates((data ?? []) as StageTemplateWithStages[]);

    // Auto-select default template
    const defaultTemplate = data?.find((t) => t.is_default);
    if (defaultTemplate) {
      setSelectedId(defaultTemplate.id);
    }

    setIsLoading(false);
  };

  const handleApply = async () => {
    if (!selectedId) return;

    setIsApplying(true);
    const supabase = createClient();

    // Call the apply_template_to_project function
    const { error } = await supabase.rpc("apply_template_to_project", {
      p_project_id: projectId,
      p_template_id: selectedId,
    });

    if (error) {
      toast.error("Failed to apply template");
      setIsApplying(false);
      return;
    }

    toast.success("Template applied!");
    setOpen(false);
    router.refresh();
    setIsApplying(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Apply Stage Template</DialogTitle>
          <DialogDescription>
            Select a template to structure this project into stages.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="py-8 text-center text-muted-foreground">
            Loading templates...
          </div>
        ) : templates.length === 0 ? (
          <div className="py-8 text-center">
            <Layers className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground">No templates found.</p>
            <p className="text-sm text-muted-foreground">
              Create one in Settings &gt; Templates
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {templates.map((template) => {
              const sortedStages = [...(template.stages || [])].sort(
                (a, b) => a.position - b.position
              );
              const isSelected = selectedId === template.id;

              return (
                <button
                  key={template.id}
                  onClick={() => setSelectedId(template.id)}
                  className={`w-full p-4 rounded-lg border text-left transition-colors ${
                    isSelected
                      ? "border-blue-500 bg-blue-50"
                      : "border-border hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{template.name}</span>
                      {template.is_default && (
                        <Badge variant="secondary" className="text-xs">
                          <Star className="h-3 w-3 mr-1 fill-current" />
                          Default
                        </Badge>
                      )}
                    </div>
                    {isSelected && (
                      <CheckCircle2 className="h-5 w-5 text-blue-500" />
                    )}
                  </div>
                  {template.description && (
                    <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                      {template.description}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1">
                    {sortedStages.map((stage, index) => (
                      <Badge key={stage.id} variant="outline" className="text-xs">
                        {index + 1}. {stage.name}
                      </Badge>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={handleApply}
            disabled={!selectedId || isApplying}
          >
            {isApplying ? "Applying..." : "Apply Template"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
