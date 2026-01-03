import { Badge } from "@/components/ui/badge";
import { Circle, PlayCircle, CheckCircle2 } from "lucide-react";
import type { StageStatus } from "@/lib/types";

interface StageStatusBadgeProps {
  status: StageStatus;
  showIcon?: boolean;
}

const statusConfig: Record<StageStatus, { label: string; className: string; icon: typeof Circle }> = {
  pending: {
    label: "Pending",
    className: "bg-slate-100 text-slate-700 border-slate-200",
    icon: Circle,
  },
  in_progress: {
    label: "In Progress",
    className: "bg-blue-100 text-blue-700 border-blue-200",
    icon: PlayCircle,
  },
  completed: {
    label: "Completed",
    className: "bg-green-100 text-green-700 border-green-200",
    icon: CheckCircle2,
  },
};

export function StageStatusBadge({ status, showIcon = true }: StageStatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={config.className}>
      {showIcon && <Icon className="h-3 w-3 mr-1" />}
      {config.label}
    </Badge>
  );
}
