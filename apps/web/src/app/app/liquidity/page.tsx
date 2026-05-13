import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataSourceBadge } from "@/components/data-source-badge";
import { PlusCircle, MinusCircle, ArrowRight } from "lucide-react";

export default function LiquidityHubPage() {
  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400/90">Liquidez</p>
        <h1 className="text-2xl font-semibold text-slate-50">Centro de liquidez</h1>
        <p className="max-w-2xl text-sm text-slate-400">
          Proveé liquidez a los pools ReserveX desde tu wallet. Las operaciones son on-chain e irreversibles una vez confirmadas.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <DataSourceBadge kind="onchain" title="addLiquidity / removeLiquidity en contrato pool" />
          <DataSourceBadge kind="static-doc" title="Proporción sugerida según reservas; revisá price impact en el pool" />
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="border-white/10 bg-slate-900/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PlusCircle className="h-4 w-4 text-cyan-400" />
              Agregar liquidez
            </CardTitle>
            <CardDescription>Deposita pares de tokens y recibís shares LP.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/app/liquidity/add">
              <Button className="rounded-xl bg-cyan-600 hover:bg-cyan-500">
                Continuar <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
        <Card className="border-white/10 bg-slate-900/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <MinusCircle className="h-4 w-4 text-violet-400" />
              Retirar liquidez
            </CardTitle>
            <CardDescription>Quemá shares LP y recuperá tokens subyacentes.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/app/liquidity/remove">
              <Button variant="outline" className="rounded-xl border-white/15">
                Continuar <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <p className="text-xs text-slate-500">
        Posiciones y balances: <Link href="/app/lp-cockpit" className="text-cyan-300 hover:underline">LP Cockpit</Link>.
      </p>
    </div>
  );
}
