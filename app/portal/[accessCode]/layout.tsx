import { notFound } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { PortalHeader } from "@/components/portal/portal-header";

type Params = Promise<{ accessCode: string }>;

export default async function PortalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Params;
}) {
  const { accessCode } = await params;
  const supabase = await createServerClient();

  // Fetch client by access code
  const { data: client } = await supabase
    .from("clients")
    .select("*, profiles(business_name)")
    .eq("access_code", accessCode)
    .single();

  if (!client) {
    notFound();
  }

  const businessName = (client.profiles as { business_name: string | null } | null)?.business_name ?? null;

  return (
    <div className="min-h-screen bg-slate-50">
      <PortalHeader businessName={businessName} accessCode={accessCode} />
      <main className="max-w-5xl mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  );
}
