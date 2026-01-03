"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, ExternalLink, FolderKanban } from "lucide-react";
import { toast } from "sonner";
import type { Client } from "@/lib/types";

interface ClientCardProps {
  client: Client & { project_count?: number };
}

export function ClientCard({ client }: ClientCardProps) {
  const portalUrl = `${window.location.origin}/portal/${client.access_code}`;

  const copyPortalLink = async () => {
    await navigator.clipboard.writeText(portalUrl);
    toast.success("Portal link copied to clipboard");
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between pb-2">
        <div className="space-y-1">
          <CardTitle className="text-lg">
            <Link
              href={`/clients/${client.id}`}
              className="hover:text-blue-600 transition-colors"
            >
              {client.name}
            </Link>
          </CardTitle>
          {client.company && (
            <p className="text-sm text-muted-foreground">{client.company}</p>
          )}
        </div>
        <Badge variant="secondary" className="flex items-center gap-1">
          <FolderKanban className="h-3 w-3" />
          {client.project_count ?? 0} projects
        </Badge>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          {client.email && (
            <p className="text-sm text-muted-foreground">{client.email}</p>
          )}
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={copyPortalLink}
              className="flex items-center gap-1"
            >
              <Copy className="h-3 w-3" />
              Copy Link
            </Button>
            <Link href={`/portal/${client.access_code}`} target="_blank">
              <Button variant="ghost" size="sm">
                <ExternalLink className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
