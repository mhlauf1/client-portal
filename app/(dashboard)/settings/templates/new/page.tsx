import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { TemplateEditor } from "@/components/dashboard/templates/template-editor";

export default function NewTemplatePage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/settings/templates">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-semibold">Create Template</h1>
          <p className="text-muted-foreground text-sm">
            Define a new workflow template for your projects
          </p>
        </div>
      </div>

      <TemplateEditor />
    </div>
  );
}
