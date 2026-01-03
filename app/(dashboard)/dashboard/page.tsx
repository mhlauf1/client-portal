import { createServerClient } from "@/lib/supabase/server";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function DashboardPage() {
  const supabase = await createServerClient();

  // Get current user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // Fetch stats
  const [clientsResult, projectsResult, updatesResult] = await Promise.all([
    supabase.from("clients").select("id", { count: "exact" }),
    supabase.from("projects").select("id, status, client_id, created_at"),
    supabase.from("updates").select("id, created_at").order("created_at", { ascending: false }).limit(10),
  ]);

  const totalClients = clientsResult.count ?? 0;
  const projects = projectsResult.data ?? [];
  const activeProjects = projects.filter((p) => p.status === "in_progress" || p.status === "review").length;

  // Completed this month
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const completedThisMonth = projects.filter(
    (p) => p.status === "completed" && new Date(p.created_at) >= startOfMonth
  ).length;

  const recentUpdates = updatesResult.data?.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here&apos;s your overview.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/clients">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Client
            </Button>
          </Link>
        </div>
      </div>

      <StatsCards
        totalClients={totalClients}
        activeProjects={activeProjects}
        completedThisMonth={completedThisMonth}
        pendingUpdates={recentUpdates}
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks to get started</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/clients" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="h-4 w-4 mr-2" />
                Add a new client
              </Button>
            </Link>
            <Link href="/projects" className="block">
              <Button variant="outline" className="w-full justify-start">
                <Plus className="h-4 w-4 mr-2" />
                Create a project
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>Latest updates across your projects</CardDescription>
          </CardHeader>
          <CardContent>
            {recentUpdates === 0 ? (
              <p className="text-sm text-muted-foreground">
                No recent activity. Start by adding a client and creating a project.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                You have {recentUpdates} recent update{recentUpdates !== 1 ? "s" : ""}.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
