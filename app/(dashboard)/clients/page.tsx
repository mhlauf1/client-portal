import { createServerClient } from "@/lib/supabase/server";
import { ClientCard } from "@/components/dashboard/client-card";
import { AddClientDialog } from "@/components/dashboard/add-client-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";

export default async function ClientsPage() {
  const supabase = await createServerClient();

  const { data: clients } = await supabase
    .from("clients")
    .select("*, projects(id)")
    .order("created_at", { ascending: false });

  const clientsWithCount = clients?.map((client) => ({
    ...client,
    project_count: client.projects?.length ?? 0,
  })) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Clients</h1>
          <p className="text-muted-foreground">
            Manage your clients and their portal access.
          </p>
        </div>
        <AddClientDialog />
      </div>

      {clientsWithCount.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-1">No clients yet</h3>
            <p className="text-muted-foreground text-center mb-4">
              Add your first client to get started with the portal.
            </p>
            <AddClientDialog />
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {clientsWithCount.map((client) => (
            <ClientCard key={client.id} client={client} />
          ))}
        </div>
      )}
    </div>
  );
}
