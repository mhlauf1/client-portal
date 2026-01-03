"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Upload,
  X,
  FileIcon,
  Loader2,
  Download,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { nanoid } from "nanoid";
import type { StageFile } from "@/lib/types";

interface StageFilesProps {
  stageId: string;
  projectId: string;
  files: StageFile[];
}

export function StageFiles({ stageId, projectId, files }: StageFilesProps) {
  const router = useRouter();
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    setSelectedFiles((prev) => [...prev, ...droppedFiles]);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selected = Array.from(e.target.files);
      setSelectedFiles((prev) => [...prev, ...selected]);
    }
  };

  const removeSelectedFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "—";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const uploadFiles = async () => {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    const supabase = createClient();

    try {
      for (const file of selectedFiles) {
        if (file.size > 10 * 1024 * 1024) {
          toast.error(`${file.name} is too large. Max size is 10MB.`);
          continue;
        }

        const fileExt = file.name.split(".").pop();
        const storagePath = `${projectId}/stages/${stageId}/${nanoid()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from("project-files")
          .upload(storagePath, file);

        if (uploadError) {
          toast.error(`Failed to upload ${file.name}: ${uploadError.message}`);
          continue;
        }

        const { error: insertError } = await supabase.from("stage_files").insert({
          stage_id: stageId,
          name: file.name,
          storage_path: storagePath,
          file_type: file.type,
          file_size: file.size,
          uploaded_by: "freelancer",
        });

        if (insertError) {
          toast.error(`Failed to save ${file.name}: ${insertError.message}`);
          continue;
        }
      }

      toast.success("Files uploaded successfully");
      setSelectedFiles([]);
      router.refresh();
    } finally {
      setUploading(false);
    }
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

  const handleDelete = async (file: StageFile) => {
    if (!confirm(`Delete "${file.name}"?`)) return;

    setDeletingId(file.id);
    const supabase = createClient();

    const { error: storageError } = await supabase.storage
      .from("project-files")
      .remove([file.storage_path]);

    if (storageError) {
      toast.error("Failed to delete file from storage");
      setDeletingId(null);
      return;
    }

    const { error: dbError } = await supabase
      .from("stage_files")
      .delete()
      .eq("id", file.id);

    if (dbError) {
      toast.error("Failed to delete file record");
    } else {
      toast.success("File deleted");
      router.refresh();
    }

    setDeletingId(null);
  };

  return (
    <div className="space-y-4">
      <Card
        className={`border-2 border-dashed transition-colors ${
          isDragging ? "border-blue-500 bg-blue-50" : "border-muted"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="flex flex-col items-center justify-center py-6">
          <Upload className="h-6 w-6 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground mb-2">
            Drag and drop files, or click to select
          </p>
          <input
            type="file"
            multiple
            onChange={handleFileSelect}
            className="hidden"
            id={`stage-file-upload-${stageId}`}
          />
          <label htmlFor={`stage-file-upload-${stageId}`}>
            <Button variant="outline" size="sm" asChild>
              <span>Select Files</span>
            </Button>
          </label>
          <p className="text-xs text-muted-foreground mt-2">Max 10MB per file</p>
        </CardContent>
      </Card>

      {selectedFiles.length > 0 && (
        <div className="space-y-2">
          {selectedFiles.map((file, index) => (
            <div
              key={`${file.name}-${index}`}
              className="flex items-center gap-3 p-2 bg-muted rounded-md"
            >
              <FileIcon className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatFileSize(file.size)}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-6 w-6"
                onClick={() => removeSelectedFile(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}

          <Button onClick={uploadFiles} disabled={uploading} className="w-full">
            {uploading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Upload {selectedFiles.length} file{selectedFiles.length !== 1 ? "s" : ""}
              </>
            )}
          </Button>
        </div>
      )}

      {files.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>File</TableHead>
              <TableHead>Size</TableHead>
              <TableHead>Uploaded</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {files.map((file) => (
              <TableRow key={file.id}>
                <TableCell className="font-medium">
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
                  <div className="flex justify-end gap-1">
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
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => handleDelete(file)}
                      disabled={deletingId === file.id}
                    >
                      {deletingId === file.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {files.length === 0 && selectedFiles.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4">
          No files uploaded to this stage yet.
        </p>
      )}
    </div>
  );
}
