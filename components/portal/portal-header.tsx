import Link from "next/link";

interface PortalHeaderProps {
  businessName: string | null;
  accessCode: string;
}

export function PortalHeader({ businessName, accessCode }: PortalHeaderProps) {
  return (
    <header className="border-b bg-white">
      <div className="max-w-5xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <Link href={`/portal/${accessCode}`}>
            <h1 className="text-xl font-semibold text-slate-900">
              {businessName || "Client Portal"}
            </h1>
          </Link>
          <nav className="flex gap-6">
            <Link
              href={`/portal/${accessCode}`}
              className="text-sm text-slate-600 hover:text-slate-900"
            >
              Overview
            </Link>
            <Link
              href={`/portal/${accessCode}/files`}
              className="text-sm text-slate-600 hover:text-slate-900"
            >
              Files
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
