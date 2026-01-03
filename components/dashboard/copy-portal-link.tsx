"use client";

import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface CopyPortalLinkProps {
  accessCode: string;
}

export function CopyPortalLink({ accessCode }: CopyPortalLinkProps) {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    const portalUrl = `${window.location.origin}/portal/${accessCode}`;
    await navigator.clipboard.writeText(portalUrl);
    setCopied(true);
    toast.success("Portal link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button variant="outline" onClick={copyLink}>
      {copied ? (
        <Check className="h-4 w-4 mr-2" />
      ) : (
        <Copy className="h-4 w-4 mr-2" />
      )}
      {copied ? "Copied!" : "Copy Portal Link"}
    </Button>
  );
}
