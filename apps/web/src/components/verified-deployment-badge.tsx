type Props = {
  chainId: number;
  /** Hash corto del commit o etiqueta de release usada para generar ABIs/deployments */
  buildRef?: string;
};

/** Indica que el frontend está usando snapshots generados desde `deployments/*.json` del repo. */
export function VerifiedDeploymentBadge({ chainId, buildRef }: Props) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-700/40 bg-emerald-950/30 px-2 py-0.5 text-[11px] text-emerald-100/90">
      Deployment snapshot · chain {chainId}
      {buildRef ? <span className="text-emerald-200/70">· {buildRef}</span> : null}
    </span>
  );
}
