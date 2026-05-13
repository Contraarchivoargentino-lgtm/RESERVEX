import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { listApiKeys } from "@/app/api/_lib/api-keys";

export default async function EnterpriseKeysPage() {
  const keys = await listApiKeys();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Claves API</h1>
        <p className="text-sm text-rx-muted">
          Persistencia en PostgreSQL (<code className="rounded bg-rx-canvas px-1">DATABASE_URL</code>) o en{" "}
          <code className="rounded bg-rx-canvas px-1">web/var/api-keys.json</code> si no hay base.
        </p>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Activas</CardTitle>
          <CardDescription>
            Usá el header <code className="text-xs">Authorization: Bearer {'<key>'}</code> o{" "}
            <code className="text-xs">x-api-key</code> en rutas que lo soporten. En producción podés exigir clave con{" "}
            <code className="text-xs">RESERVEX_API_ENFORCE_KEYS=1</code>.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 font-mono text-xs">
          {keys.length === 0 ? (
            <p className="text-rx-muted">Sin claves. Creá una desde el panel admin.</p>
          ) : (
            keys.map((k) => (
              <div key={k.id} className="rounded-lg border border-rx-line bg-rx-canvas/60 p-3 text-rx-ink">
                <div className="flex flex-wrap justify-between gap-2">
                  <span>{k.id}</span>
                  <span className="text-rx-muted">{k.plan}</span>
                </div>
                <div className="mt-2 break-all opacity-80">{k.keyPreview}</div>
              </div>
            ))
          )}
          <Link
            href="/admin/api"
            target="_blank"
            rel="noopener noreferrer"
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Gestionar en Admin
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
