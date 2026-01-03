"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Eye, EyeOff } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { StageStatusBadge } from "./stage-status-badge";
import { StageFieldsForm } from "./stage-fields-form";
import { StageNotesEditor } from "./stage-notes-editor";
import { StageFiles } from "./stage-files";
import type { ProjectStageWithFiles, StageStatus } from "@/lib/types";

interface StageContentProps {
  stage: ProjectStageWithFiles;
  projectId: string;
}

export function StageContent({ stage, projectId }: StageContentProps) {
  const router = useRouter();
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusChange = async (newStatus: StageStatus) => {
    setIsUpdating(true);
    const supabase = createClient();

    const { error } = await supabase
      .from("project_stages")
      .update({ status: newStatus })
      .eq("id", stage.id);

    if (error) {
      toast.error("Failed to update status");
    } else {
      toast.success("Status updated");
      router.refresh();
    }

    setIsUpdating(false);
  };

  const handleVisibilityToggle = async () => {
    setIsUpdating(true);
    const supabase = createClient();

    const { error } = await supabase
      .from("project_stages")
      .update({ visible_to_client: !stage.visible_to_client })
      .eq("id", stage.id);

    if (error) {
      toast.error("Failed to update visibility");
    } else {
      toast.success(
        stage.visible_to_client
          ? "Stage hidden from client"
          : "Stage visible to client"
      );
      router.refresh();
    }

    setIsUpdating(false);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>{stage.name}</CardTitle>
              {stage.description && (
                <p className="text-sm text-muted-foreground mt-1">
                  {stage.description}
                </p>
              )}
            </div>
            <Select
              value={stage.status}
              onValueChange={(value: StageStatus) => handleStatusChange(value)}
              disabled={isUpdating}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">
                  <div className="flex items-center gap-2">
                    <StageStatusBadge status="pending" showIcon={false} />
                  </div>
                </SelectItem>
                <SelectItem value="in_progress">
                  <div className="flex items-center gap-2">
                    <StageStatusBadge status="in_progress" showIcon={false} />
                  </div>
                </SelectItem>
                <SelectItem value="completed">
                  <div className="flex items-center gap-2">
                    <StageStatusBadge status="completed" showIcon={false} />
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </CardHeader>
          <CardContent>
            <StageFieldsForm
              stageId={stage.id}
              fieldSchema={stage.field_schema}
              fieldValues={stage.field_values}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <StageNotesEditor stageId={stage.id} notes={stage.notes} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Stage Files</CardTitle>
          </CardHeader>
          <CardContent>
            <StageFiles
              stageId={stage.id}
              projectId={projectId}
              files={stage.files}
            />
          </CardContent>
        </Card>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Stage Info</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Status</p>
              <div className="mt-1">
                <StageStatusBadge status={stage.status} />
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Fields Defined</p>
              <p className="text-2xl font-bold">{stage.field_schema.length}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Files Attached</p>
              <p className="text-2xl font-bold">{stage.files.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Client Visibility</CardTitle>
          </CardHeader>
          <CardContent>
            <Button
              variant={stage.visible_to_client ? "default" : "outline"}
              className="w-full"
              onClick={handleVisibilityToggle}
              disabled={isUpdating}
            >
              {stage.visible_to_client ? (
                <>
                  <Eye className="h-4 w-4 mr-2" />
                  Visible to Client
                </>
              ) : (
                <>
                  <EyeOff className="h-4 w-4 mr-2" />
                  Hidden from Client
                </>
              )}
            </Button>
            <p className="text-xs text-muted-foreground mt-2">
              {stage.visible_to_client
                ? "Client can see this stage in their portal"
                : "This stage is only visible to you"}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
