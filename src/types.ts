export interface PolicyConfig {
  cfoThresholdUsd: number;
  legalThresholdUsd: number;
  requireSoc2: boolean;
  requireDpa: boolean;
  blockAutoRenewal: boolean;
}

export type RiskSeverity = 'HIGH' | 'MEDIUM' | 'LOW';

export interface ClauseFinding {
  code: string;
  severity: RiskSeverity;
  title: string;
  detail: string;
  redlineAction: string;
}

export interface DuplicateVendorMatch {
  key: string;
  summary: string;
  status: string;
  url: string;
}

export interface PolicyDocMatch {
  id: string;
  title: string;
  excerpt: string;
  url: string;
}

export type ApprovalVerdict = 'APPROVE' | 'ESCALATE' | 'HOLD';

export interface VendorReviewResult {
  issueKey: string;
  analyzedAt: string;
  vendorName: string;
  detectedSpendUsd: number | null;
  verdict: ApprovalVerdict;
  readinessScore: number;
  requiredApprovers: string[];
  findings: ClauseFinding[];
  duplicateVendors: DuplicateVendorMatch[];
  policyDocs: PolicyDocMatch[];
  redlineItems: string[];
  cached: boolean;
}
