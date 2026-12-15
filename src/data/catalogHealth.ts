/** Browser-safe contract for a locally generated catalog-health report. */
export type CatalogHealthCategory = 'orphan' | 'gap' | 'staleness' | 'prompt-drift';
export type CatalogHealthSeverity = 'error' | 'warning' | 'info';

export type CatalogHealthRecordKind =
  | 'song'
  | 'cutaway'
  | 'gallery'
  | 'character'
  | 'scene'
  | 'cartoon'
  | 'sequence'
  | 'episode'
  | 'timeline-scene';

export interface CatalogHealthRecordRef {
  kind: CatalogHealthRecordKind;
  id: string;
  href?: string;
}

export interface CatalogHealthFinding {
  /** Stable identifier based on the finding kind and its source location. */
  id: string;
  category: CatalogHealthCategory;
  severity: CatalogHealthSeverity;
  title: string;
  message: string;
  evidence: string[];
  uncertainty?: string;
  path?: string;
  record?: CatalogHealthRecordRef;
}

export interface CatalogHealthReport {
  schemaVersion: 1;
  generatedAt: string;
  asOfDate: string;
  summary: {
    total: number;
    byCategory: Record<CatalogHealthCategory, number>;
    bySeverity: Record<CatalogHealthSeverity, number>;
  };
  methodology: string[];
  findings: CatalogHealthFinding[];
}
