import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FolderKanban, CheckCircle, Clock } from "lucide-react";

interface StatsCardsProps {
  totalClients: number;
  activeProjects: number;
  completedThisMonth: number;
  pendingUpdates: number;
}

export function StatsCards({
  totalClients,
  activeProjects,
  completedThisMonth,
  pendingUpdates,
}: StatsCardsProps) {
  const stats = [
    {
      title: "Total Clients",
      value: totalClients,
      icon: Users,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Active Projects",
      value: activeProjects,
      icon: FolderKanban,
      color: "text-amber-600",
      bgColor: "bg-amber-100",
    },
    {
      title: "Completed This Month",
      value: completedThisMonth,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Recent Updates",
      value: pendingUpdates,
      icon: Clock,
      color: "text-slate-600",
      bgColor: "bg-slate-100",
    },
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-full ${stat.bgColor}`}>
                <Icon className={`h-4 w-4 ${stat.color}`} />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
