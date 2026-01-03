"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import type { FieldSchemaItem } from "@/lib/types";

interface StageFieldsFormProps {
  stageId: string;
  fieldSchema: FieldSchemaItem[];
  fieldValues: Record<string, string | boolean>;
}

export function StageFieldsForm({
  stageId,
  fieldSchema,
  fieldValues: initialValues,
}: StageFieldsFormProps) {
  const router = useRouter();
  const [values, setValues] = useState<Record<string, string | boolean>>(initialValues);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const handleChange = (key: string, value: string | boolean) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    const supabase = createClient();

    const { error } = await supabase
      .from("project_stages")
      .update({ field_values: values })
      .eq("id", stageId);

    if (error) {
      toast.error("Failed to save fields");
    } else {
      toast.success("Fields saved");
      setHasChanges(false);
      router.refresh();
    }

    setIsSaving(false);
  };

  if (fieldSchema.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-2">
        No structured fields defined for this stage.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {fieldSchema.map((field) => (
        <div key={field.key} className="space-y-2">
          <Label htmlFor={field.key}>
            {field.label}
            {field.required && <span className="text-destructive ml-1">*</span>}
          </Label>
          {field.type === "text" && (
            <Input
              id={field.key}
              value={(values[field.key] as string) ?? ""}
              onChange={(e) => handleChange(field.key, e.target.value)}
              placeholder={`Enter ${field.label.toLowerCase()}...`}
            />
          )}
          {field.type === "textarea" && (
            <Textarea
              id={field.key}
              value={(values[field.key] as string) ?? ""}
              onChange={(e) => handleChange(field.key, e.target.value)}
              placeholder={`Enter ${field.label.toLowerCase()}...`}
              rows={4}
            />
          )}
          {field.type === "checkbox" && (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id={field.key}
                checked={(values[field.key] as boolean) ?? false}
                onChange={(e) => handleChange(field.key, e.target.checked)}
                className="h-4 w-4 rounded border-gray-300"
              />
              <Label htmlFor={field.key} className="font-normal">
                {field.label}
              </Label>
            </div>
          )}
          {field.type === "date" && (
            <Input
              id={field.key}
              type="date"
              value={(values[field.key] as string) ?? ""}
              onChange={(e) => handleChange(field.key, e.target.value)}
            />
          )}
        </div>
      ))}

      {hasChanges && (
        <div className="flex justify-end pt-2">
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Fields"}
          </Button>
        </div>
      )}
    </div>
  );
}
