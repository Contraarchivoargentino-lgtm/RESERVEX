/**
 * Tipos de fuente para etiquetado honesto en UI (no implica veracidad on-chain por sí solos).
 */
export type DataSourceKind =
  | "onchain"
  | "indexer"
  | "api"
  | "static-doc"
  | "estimated"
  | "documented"
  | "unavailable"
  | "future";

export type SourceHealth = "ok" | "warn" | "fail";

export type LabeledSource = {
  kind: DataSourceKind;
  health?: SourceHealth;
  detail?: string;
};
