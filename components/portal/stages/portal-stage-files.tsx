"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, FileIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import type { StageFile } from "@/lib/types";

interface PortalStageFilesProps {
  files: StageFile[];
}

export function PortalStageFiles({ files }: PortalStageFilesProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDownload = async (file: StageFile) => {
    setDownloadingId(file.id);
    const supabase = createClient();

    const { data, error } = await supabase.storage
      .from("project-files")
      .createSignedUrl(file.storage_path, 60);

    if (error || !data?.signedUrl) {
      toast.error("Failed to download file");
      setDownloadingId(null);
      return;
    }

    const link = document.createElement("a");
    link.href = data.signedUrl;
    link.download = file.name;
    link.click();

    setDownloadingId(null);
  };

  if (files.length === 0) {
    return (
      <p className="text-sm text-muted-foreground text-center py-4">
        No files available.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>File</TableHead>
          <TableHead>Size</TableHead>
          <TableHead>Uploaded</TableHead>
          <TableHead className="text-right">Download</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {files.map((file) => (
          <TableRow key={file.id}>
            <TableCell>
              <div className="flex items-center gap-2">
                <FileIcon className="h-4 w-4 text-muted-foreground" />
                <span className="truncate max-w-[200px]">{file.name}</span>
              </div>
            </TableCell>
            <TableCell>{formatFileSize(file.file_size)}</TableCell>
            <TableCell>
              {new Date(file.created_at).toLocaleDateString()}
            </TableCell>
            <TableCell className="text-right">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => handleDownload(file)}
                disabled={downloadingId === file.id}
              >
                {downloadingId === file.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
