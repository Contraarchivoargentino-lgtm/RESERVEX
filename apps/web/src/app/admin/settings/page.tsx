import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function AdminSettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="text-2xl font-semibold text-rx-ink">Sistema</h1>
        <p className="text-sm text-rx-muted">Variables de entorno, RPC y feature flags (MVP).</p>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Variables relevantes</CardTitle>
          <CardDescription>No se muestran secretos en UI; revisá `web/env.example`.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 font-mono text-xs text-rx-muted">
          <div>RESERVEX_ADMIN_PASSWORD</div>
          <div>NEXT_PUBLIC_RESERVEX_DATA_SOURCE</div>
          <div>RESERVEX_RPC_URL / RESERVEX_CHAIN_ID</div>
        </CardContent>
      </Card>
    </div>
  );
}
