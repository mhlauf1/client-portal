"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";

interface StageNotesEditorProps {
  stageId: string;
  notes: string | null;
}

export function StageNotesEditor({ stageId, notes: initialNotes }: StageNotesEditorProps) {
  const router = useRouter();
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const handleChange = (value: string) => {
    setNotes(value);
    setHasChanges(value !== (initialNotes ?? ""));
  };

  const handleSave = async () => {
    setIsSaving(true);
    const supabase = createClient();

    const { error } = await supabase
      .from("project_stages")
      .update({ notes: notes.trim() || null })
      .eq("id", stageId);

    if (error) {
      toast.error("Failed to save notes");
    } else {
      toast.success("Notes saved");
      setHasChanges(false);
      router.refresh();
    }

    setIsSaving(false);
  };

  return (
    <div className="space-y-3">
      <Textarea
        value={notes}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Add notes for this stage... internal thoughts, client feedback, reminders, etc."
        rows={6}
        className="resize-none"
      />

      {hasChanges && (
        <div className="flex justify-end">
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Notes"}
          </Button>
        </div>
      )}
    </div>
  );
}
