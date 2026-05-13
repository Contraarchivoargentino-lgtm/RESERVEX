"use client";

import Link from "next/link";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { Loader2, Link2, Unplug, Zap } from "lucide-react";
import { useAccount, useChainId, useSwitchChain } from "wagmi";
import { Button, buttonVariants } from "@/components/ui/button";
import { getReservexCdkPublicConfig, walletConnectProjectIdConfigured } from "@/lib/cdk-public";
import { cn } from "@/lib/utils";

function sanitizeRpc(url: string) {
  try {
    const u = new URL(url);
    return `${u.protocol}//${u.host}`;
  } catch {
    return url.length > 48 ? `${url.slice(0, 28)}…` : url;
  }
}

export function LandingWeb3Bar({ className }: { className?: string }) {
  const cdk = getReservexCdkPublicConfig();
  const wcOk = walletConnectProjectIdConfigured();
  const { isConnected } = useAccount();
  const chainId = useChainId();
  const { switchChain, isPending, error } = useSwitchChain();

  const onReservexL2 = Boolean(cdk && isConnected && chainId === cdk.chainId);
  const showSwitch = Boolean(cdk && isConnected && !onReservexL2);

  return (
    <div
      className={cn(
        "glass-card relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-br from-cyan-500/10 via-transparent to-violet-500/10 px-4 py-4 shadow-[0_0_40px_-12px_rgba(34,211,238,0.35)] sm:px-6 sm:py-5",
        className,
      )}
    >
      <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-10 h-40 w-40 rounded-full bg-violet-500/15 blur-3xl" />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-cyan-200">
              <Zap className="h-3 w-3" /> Web3
            </span>
            {cdk ? (
              <span className="text-xs text-rx-muted">
                L2 ReserveX (CDK) · chainId <span className="rx-figure text-rx-ink">{cdk.chainId}</span>
              </span>
            ) : (
              <span className="text-xs text-amber-200/90">
                Sin CDK en env: definí <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_RESERVEX_CDK_RPC_URL</code> +{" "}
                <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID</code>
              </span>
            )}
          </div>
          {!wcOk ? (
            <p className="text-[11px] leading-snug text-amber-200/85">
              WalletConnect: agregá un <code className="rounded bg-black/30 px-1">NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID</code> válido en{" "}
              <code className="rounded bg-black/30 px-1">.env.local</code> para que la conexión sea estable.
            </p>
          ) : null}
          {isConnected ? (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-medium ring-1",
                  onReservexL2
                    ? "bg-emerald-500/15 text-emerald-100 ring-emerald-400/35"
                    : "bg-white/5 text-rx-muted ring-white/10",
                )}
              >
                {onReservexL2 ? <Link2 className="h-3.5 w-3.5" /> : <Unplug className="h-3.5 w-3.5 opacity-70" />}
                {onReservexL2
                  ? "Conectado a ReserveX L2"
                  : `Red actual: chainId ${chainId}${cdk ? " — no es la L2 ReserveX" : ""}`}
              </span>
              {cdk ? (
                <span className="text-rx-muted">
                  RPC (público): <span className="rx-figure text-rx-ink/90">{sanitizeRpc(cdk.rpcUrl)}</span>
                </span>
              ) : null}
            </div>
          ) : (
            <p className="text-xs text-rx-muted">Conectá la wallet para comprobar la red y, si corresponde, cambiar a ReserveX L2.</p>
          )}
          {error ? <p className="text-[11px] text-red-300/90">Cambio de red: {error.message}</p> : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          {showSwitch && cdk ? (
            <Button
              type="button"
              size="lg"
              className="gap-2 border border-cyan-400/40 bg-cyan-500/20 text-cyan-50 hover:bg-cyan-500/30"
              disabled={isPending}
              onClick={() => switchChain({ chainId: cdk.chainId })}
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Zap className="h-4 w-4" />}
              Ir a ReserveX L2
            </Button>
          ) : null}
          <ConnectButton showBalance={false} chainStatus="icon" />
          <Link
            href="/app/dashboard"
            className={cn(
              buttonVariants({ variant: "outline", size: "lg" }),
              "border-white/15 bg-black/20 text-rx-ink hover:bg-white/5",
            )}
          >
            Abrir app
          </Link>
        </div>
      </div>
    </div>
  );
}
