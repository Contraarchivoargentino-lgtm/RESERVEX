import type { Metadata } from "next";
import { ChainAreaShell } from "@/components/chain/chain-area-shell";

export const metadata: Metadata = {
  title: "ReserveX Chain — operaciones",
  description: "RPC, contratos y deployment ReserveX Chain (devnet/CDK).",
};

export default function ChainLayout({ children }: { children: React.ReactNode }) {
  return <ChainAreaShell>{children}</ChainAreaShell>;
}
