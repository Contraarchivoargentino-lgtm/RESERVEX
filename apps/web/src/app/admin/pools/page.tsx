import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

const ROWS = [
  { pair: "mUSDC/mUSDT", category: "Stable Core", fee: "10 bps", tvl: "$8.2M", state: "activo" },
  { pair: "mUSDC/mDAI", category: "Stable Core", fee: "10 bps", tvl: "$5.1M", state: "activo" },
  { pair: "mUSDT/mDAI", category: "Ecosystem", fee: "15 bps", tvl: "$1.9M", state: "activo" },
  { pair: "mWETH/mUSDC", category: "Blue Chip", fee: "15 bps", tvl: "$7.9M", state: "activo" },
];

export default function AdminPoolsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-rx-ink">Gestión de pools</h1>
          <p className="text-sm text-rx-muted">Pausar, fees por categoría y curación (MVP mock + acciones futuras on-chain).</p>
        </div>
        <Link href="/app/pools" className="text-sm text-rx-accent hover:underline">
          Ver vista usuario →
        </Link>
      </div>
      <Card className="border-rx-line bg-rx-surface/50">
        <CardHeader>
          <CardTitle className="text-base">Inventario</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs uppercase text-rx-accent">
              <tr>
                <th className="py-2">Par</th>
                <th className="py-2">Categoría</th>
                <th className="py-2">Fee</th>
                <th className="py-2">TVL (mock)</th>
                <th className="py-2">Estado</th>
              </tr>
            </thead>
            <tbody className="text-rx-muted">
              {ROWS.map((r) => (
                <tr key={r.pair} className="border-t border-rx-line">
                  <td className="py-2 font-mono text-rx-ink">{r.pair}</td>
                  <td className="py-2">{r.category}</td>
                  <td className="py-2">{r.fee}</td>
                  <td className="py-2">{r.tvl}</td>
                  <td className="py-2">{r.state}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
