"use client";

import { Badge } from "@/components/ui/badge";

export function PoolPauseBadge({ paused }: { paused: boolean }) {
  return <Badge variant={paused ? "riskX" : "secondary"}>{paused ? "Pausado" : "Operativo"}</Badge>;
}
