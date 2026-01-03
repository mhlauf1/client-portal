import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Circle, PlayCircle, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { PortalStageFiles } from "./portal-stage-files";
import type { ProjectStageWithFiles, StageStatus } from "@/lib/types";

interface PortalStageContentProps {
  stage: ProjectStageWithFiles;
}

const statusConfig: Record<StageStatus, { label: string; className: string; icon: typeof Circle }> = {
  pending: {
    label: "Pending",
    className: "bg-slate-100 text-slate-700",
    icon: Circle,
  },
  in_progress: {
    label: "In Progress",
    className: "bg-blue-100 text-blue-700",
    icon: PlayCircle,
  },
  completed: {
    label: "Completed",
    className: "bg-green-100 text-green-700",
    icon: CheckCircle2,
  },
};

export function PortalStageContent({ stage }: PortalStageContentProps) {
  const config = statusConfig[stage.status];
  const StatusIcon = config.icon;

  // Filter fields that have values
  const filledFields = stage.field_schema.filter(
    (field) => stage.field_values[field.key]
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle>{stage.name}</CardTitle>
            {stage.description && (
              <p className="text-sm text-muted-foreground mt-1">
                {stage.description}
              </p>
            )}
          </div>
          <Badge className={config.className}>
            <StatusIcon className="h-3 w-3 mr-1" />
            {config.label}
          </Badge>
        </CardHeader>

        {(filledFields.length > 0 || stage.notes) && (
          <CardContent className="space-y-6">
            {filledFields.length > 0 && (
              <div className="space-y-4">
                {filledFields.map((field) => {
                  const value = stage.field_values[field.key];
                  return (
                    <div key={field.key}>
                      <h4 className="text-sm font-medium text-muted-foreground mb-1">
                        {field.label}
                      </h4>
                      {field.type === "checkbox" ? (
                        <p className="text-sm">{value ? "Yes" : "No"}</p>
                      ) : (
                        <p className="text-sm whitespace-pre-wrap">{value as string}</p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {stage.notes && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1 flex items-center gap-1">
                  <FileText className="h-4 w-4" />
                  Notes
                </h4>
                <p className="text-sm whitespace-pre-wrap">{stage.notes}</p>
              </div>
            )}
          </CardContent>
        )}

        {filledFields.length === 0 && !stage.notes && (
          <CardContent>
            <p className="text-sm text-muted-foreground text-center py-4">
              No details available for this stage yet.
            </p>
          </CardContent>
        )}
      </Card>

      {stage.files.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Stage Files</CardTitle>
          </CardHeader>
          <CardContent>
            <PortalStageFiles files={stage.files} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
