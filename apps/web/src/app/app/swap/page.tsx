"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAccount } from "wagmi";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useSettingsStore } from "@/lib/store/settings-store";
import { useReserveXQuote } from "@/hooks/use-reservex-quote";
import { useReserveXSwap, type ReserveXWritePhase } from "@/hooks/use-reservex-swap";
import { useMockTokenMint } from "@/hooks/use-mock-token-mint";
import { isOnchainDataMode } from "@/lib/data-source";
import { hasGeneratedDeployment } from "@/lib/reservex-deployment";
import { useActiveReserveXDeployment } from "@/hooks/use-active-reservex-deployment";
import { NetworkMismatchWarning } from "@/components/network-mismatch-warning";
import { DeploymentMismatchWarning } from "@/components/deployment-mismatch-warning";
import { TransactionRiskSummary } from "@/components/transaction-risk-summary";
import { VerifiedDeploymentBadge } from "@/components/verified-deployment-badge";
import { SwapImpactSimulator } from "@/components/swap-impact-simulator";
import { DataSourceBadge } from "@/components/data-source-badge";
import { Loader2 } from "lucide-react";
import { UserRejectedRequestError } from "viem";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { analyticsKeys, poolKeys, poolsApiKeys } from "@/lib/query/query-keys";

type TxPhase = ReserveXWritePhase;

const TX_LABELS: Record<TxPhase, string> = {
  idle: "Listo",
  preparing: "Preparando",
  "waiting-signature": "Firmá en la wallet",
  pending: "En la red…",
  confirmed: "Confirmado",
  failed: "Error",
};

export default function SwapPage() {
  const qc = useQueryClient();
  const { address, isConnected } = useAccount();
  const deployment = useActiveReserveXDeployment();
  const slippageBps = useSettingsStore((s) => s.slippageBps);
  const symbols = useMemo(() => Object.keys(deployment.tokens), [deployment.tokens]);
  const [deploymentReady, setDeploymentReady] = useState(true);
  const [from, setFrom] = useState("mUSDC");
  const [to, setTo] = useState("mUSDT");
  const [amount, setAmount] = useState("10000");
  const debouncedAmount = useDebouncedValue(amount, 400);
  const [phase, setPhase] = useState<TxPhase>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const sameToken = from === to;
  const quote = useReserveXQuote(from, to, debouncedAmount, slippageBps);
  const quoteStale =
    quote.canUseContracts &&
    !sameToken &&
    amount.trim() !== debouncedAmount.trim() &&
    debouncedAmount.trim() !== "" &&
    Number.isFinite(Number.parseFloat(debouncedAmount.replace(",", "."))) &&
    Number.parseFloat(debouncedAmount.replace(",", ".")) > 0;
  const reserveXSwap = useReserveXSwap();
  const mint = useMockTokenMint();
  const hideMint = isOnchainDataMode();
  const hasRouter = hasGeneratedDeployment(deployment);

  const riskLines = useMemo(() => {
    const lines: string[] = ["Las operaciones on-chain son irreversibles; revisá red y montos antes de firmar."];
    lines.push(`Slippage configurado globalmente: ${slippageBps / 100}%.`);
    if (quote.canUseContracts) {
      lines.push("Se usará ReserveXRouter; los tokens salen de tu wallet hacia los pools del protocolo.");
    }
    return lines;
  }, [slippageBps, quote.canUseContracts]);

  useEffect(() => {
    if (Object.keys(deployment.tokens).length > 0 && !isOnchainDataMode()) {
      setDeploymentReady(true);
      return;
    }
    setDeploymentReady(false);
    fetch("/api/deployment")
      .then((r) => r.json())
      .then((j) => {
        if (j.tokens && typeof j.tokens === "object") {
          const ks = Object.keys(j.tokens);
          if (ks.length) {
            setFrom((f) => (ks.includes(f) ? f : ks[0]!));
            setTo((t) => (ks.includes(t) ? t : ks.length > 1 ? ks[1]! : ks[0]!));
          }
        }
        setDeploymentReady(true);
      })
      .catch(() => setDeploymentReady(true));
  }, [deployment.tokens]);

  const subtitle = !hasRouter
    ? "Configurá las direcciones del protocolo (env o deploy local) y conectá la wallet en la red correcta."
    : quote.canUseContracts
      ? "Cotización ejecutada contra ReserveXRouter en la cadena seleccionada."
      : sameToken
        ? "Elegí dos tokens distintos para obtener una cotización."
        : "Completá monto y tokens; la cotización aparece cuando hay liquidez en la ruta.";

  const swapDisabled =
    reserveXSwap.isPending ||
    !quote.canUseContracts ||
    sameToken ||
    quote.isLoading ||
    !deploymentReady ||
    quote.minimumReceivedAtomic === "0" ||
    quoteStale;

  const onSwap = async () => {
    setMessage(null);
    try {
      if (!isConnected) {
        setPhase("failed");
        setMessage("Conectá la wallet en la red donde están desplegados los contratos.");
        return;
      }
      if (!quote.canUseContracts) {
        setPhase("failed");
        setMessage(
          "Faltan contratos o tokens en configuración. Revisá NEXT_PUBLIC_RESERVEX_* y NEXT_PUBLIC_TOKEN_* o ejecutá deploy local.",
        );
        return;
      }
      await reserveXSwap.swap({
        fromSymbol: from,
        toSymbol: to,
        amountHuman: amount,
        minAmountOut: BigInt(quote.minimumReceivedAtomic),
        onPhase: setPhase,
      });
      setMessage("Swap confirmado.");
      void qc.invalidateQueries({ queryKey: poolKeys.health() });
      void qc.invalidateQueries({ queryKey: analyticsKeys.snapshot() });
      void qc.invalidateQueries({ queryKey: poolsApiKeys.bootstrap() });
    } catch (error) {
      setPhase("failed");
      if (error instanceof UserRejectedRequestError) {
        setMessage("Transacción rechazada en la wallet.");
        return;
      }
      setMessage(error instanceof Error ? error.message : "Falló la transacción.");
    }
  };

  const onMint = async () => {
    setMessage(null);
    try {
      await mint.mint(from, amount);
      setMessage(`Mint local confirmado para ${from}.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo mintear.");
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div className="space-y-1">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-400/90">Trading</p>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Intercambiar</h1>
        <p className="text-sm leading-relaxed text-slate-400">{subtitle}</p>
      </div>

      <div className="space-y-2">
        <NetworkMismatchWarning />
        <DeploymentMismatchWarning />
      </div>

      <Card className="border-white/10 bg-slate-900/35 shadow-xl shadow-cyan-950/10">
        <CardHeader className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle className="text-lg">Operación</CardTitle>
            {hasRouter ? <VerifiedDeploymentBadge chainId={Number(deployment.chainId)} /> : null}
          </div>
          <CardDescription>Slippage global: {slippageBps / 100}% — ajustable en Ajustes</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500">Vendés</label>
              <select
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 py-2.5 text-sm text-slate-100 outline-none ring-cyan-500/30 focus:ring-2"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              >
                {symbols.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500">Comprás</label>
              <select
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-slate-950/50 px-3 py-2.5 text-sm text-slate-100 outline-none ring-cyan-500/30 focus:ring-2"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              >
                {symbols.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {sameToken && (
            <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 px-3 py-2 text-xs text-amber-100/90">
              Los dos tokens no pueden ser el mismo par para un swap.
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-slate-500">Monto (formato humano según decimales del token)</label>
            <Input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              inputMode="decimal"
              className="mt-1.5 rounded-xl border-white/10 bg-slate-950/50"
            />
          </div>

          <div className="relative space-y-2 rounded-xl border border-white/8 bg-slate-950/40 p-4 text-sm text-slate-200">
            {quote.isLoading && (
              <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-slate-950/60 backdrop-blur-[2px]">
                <Loader2 className="h-6 w-6 animate-spin text-cyan-400" />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/8 pb-2 text-xs text-slate-500">
              <div className="flex flex-wrap items-center gap-2">
                <DataSourceBadge kind={quote.canUseContracts ? "onchain" : "unavailable"} title="Cotización vía router o fallback demo" />
                <span>{quote.canUseContracts ? "Quote on-chain (router)" : "Sin ruta ejecutable en cadena"}</span>
                {quoteStale ? (
                  <span className="rounded-md border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-amber-100/90">
                    Cotización puede estar desactualizada (soltá el teclado un instante)
                  </span>
                ) : null}
              </div>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Ruta</span>
              <span className="font-medium">{quote.pathSymbols.join(" → ")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Recibís (estimado)</span>
              <span>{quote.expectedOutHuman ?? (quote.expectedOutAtomic !== "0" ? quote.expectedOutAtomic : "—")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Mínimo (slippage)</span>
              <span>{quote.minimumReceivedHuman ?? (quote.minimumReceivedAtomic !== "0" ? quote.minimumReceivedAtomic : "—")}</span>
            </div>
            <div className="flex justify-between border-t border-white/5 pt-2 text-xs">
              <span className="text-slate-500">Impacto precio</span>
              <span>{quote.mockQuote?.priceImpactBps ?? (quote.canUseContracts ? "chain" : "—")} bps</span>
            </div>
          </div>

          <SwapImpactSimulator
            slippageBps={slippageBps}
            mockQuote={quote.mockQuote}
            onChainQuoted={quote.canUseContracts && !sameToken && quote.expectedOutAtomic !== "0"}
          />

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
            <span>
              Wallet:{" "}
              <span className="font-mono text-slate-400">{address ? `${address.slice(0, 6)}…${address.slice(-4)}` : "no conectada"}</span>
            </span>
            <span>
              Estado: <span className="text-cyan-300/90">{TX_LABELS[phase]}</span>
            </span>
          </div>

          {message && (
            <div className="rounded-xl border border-white/10 bg-slate-900/60 px-3 py-2 text-xs text-slate-300">{message}</div>
          )}

          <TransactionRiskSummary lines={riskLines} />

          <div className={`grid gap-2 ${hideMint ? "" : "sm:grid-cols-2"}`}>
            {!hideMint && (
              <Button variant="outline" onClick={onMint} disabled={!isConnected || mint.isPending} className="rounded-xl">
                Obtener tokens de prueba
              </Button>
            )}
            <Button
              onClick={onSwap}
              disabled={swapDisabled}
              className={`rounded-xl font-semibold ${hideMint ? "w-full bg-cyan-600 hover:bg-cyan-500" : "bg-cyan-600 hover:bg-cyan-500"}`}
            >
              {reserveXSwap.isPending ? "Procesando…" : "Intercambiar"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
