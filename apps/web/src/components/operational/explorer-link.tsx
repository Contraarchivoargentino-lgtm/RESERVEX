"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

function explorerBase(): string | null {
  const u =
    process.env.NEXT_PUBLIC_EXPLORER_URL?.trim() ||
    process.env.NEXT_PUBLIC_ETHERSCAN_URL?.trim() ||
    process.env.NEXT_PUBLIC_BASESCAN_URL?.trim() ||
    "";
  return u || null;
}

export function ExplorerLink({
  address,
  className,
  children,
}: {
  address: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const base = explorerBase();
  if (!base) {
    return <span className={cn("text-rx-muted", className)}>{children ?? address}</span>;
  }
  const href = `${base.replace(/\/$/, "")}/address/${address}`;
  return (
    <Link
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("inline-flex items-center gap-1 text-rx-accent hover:underline", className)}
    >
      {children ?? address.slice(0, 10) + "…"}
      <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
    </Link>
  );
}
