import { ClauseFinding, PolicyConfig } from '../types';

export const DEFAULT_POLICY_CONFIG: PolicyConfig = {
  cfoThresholdUsd: 10000,
  legalThresholdUsd: 5000,
  requireSoc2: true,
  requireDpa: true,
  blockAutoRenewal: true,
};

/**
 * Extracts the largest USD/dollar amount mentioned in ticket summary/description.
 */
export function extractSpendUsd(text: string): number | null {
  const matches = [...text.matchAll(/\$\s*([0-9][0-9,]*(?:\.[0-9]+)?)\s*([kKmM])?/g)];
  if (matches.length === 0) return null;

  let maxVal = 0;
  for (const m of matches) {
    const raw = Number(m[1].replace(/,/g, ''));
    if (!Number.isFinite(raw)) continue;
    const suffix = (m[2] || '').toLowerCase();
    const mult = suffix === 'm' ? 1_000_000 : suffix === 'k' ? 1_000 : 1;
    maxVal = Math.max(maxVal, raw * mult);
  }
  return maxVal > 0 ? Math.round(maxVal) : null;
}

/**
 * Extracts a likely vendor/company name from a ticket summary.
 */
export function extractVendorName(summary: string): string {
  const cleaned = summary
    .replace(/^(vendor|procurement|contract|legal|purchase|approve|renew|renewal)\s*[:-]?\s*/i, '')
    .trim();
  const words = cleaned.split(/\s+/).filter((w) => w.length > 1);
  return words.slice(0, 2).join(' ') || 'Vendor';
}

/**
 * Deterministic contract clause, spend-tier, and compliance checks (zero AI required).
 */
export function evaluateVendorPolicy(
  summary: string,
  description: string,
  config: PolicyConfig,
): {
  vendorName: string;
  detectedSpendUsd: number | null;
  findings: ClauseFinding[];
  requiredApprovers: string[];
  readinessScore: number;
} {
  const text = `${summary}\n${description}`;
  const lower = text.toLowerCase();
  const vendorName = extractVendorName(summary);
  const detectedSpendUsd = extractSpendUsd(text);
  const findings: ClauseFinding[] = [];
  const requiredApprovers = ['Budget Owner'];

  if (detectedSpendUsd === null) {
    findings.push({
      code: 'MISSING_SPEND',
      severity: 'MEDIUM',
      title: 'Annual contract value not stated',
      detail: 'No USD contract value was found in the ticket.',
      redlineAction: 'Confirm annual spend and billing frequency (monthly vs annual).',
    });
  } else {
    if (detectedSpendUsd >= config.legalThresholdUsd) {
      requiredApprovers.push('Legal Counsel');
    }
    if (detectedSpendUsd >= config.cfoThresholdUsd) {
      requiredApprovers.push('CFO / Finance Lead');
    }
  }

  if (config.blockAutoRenewal && /auto[- ]?renew|evergreen/i.test(lower)) {
    const hasOptOut = /opt[- ]?out|written notice|cancel any time|no auto[- ]?renew/i.test(lower);
    if (!hasOptOut) {
      findings.push({
        code: 'AUTO_RENEWAL_TRAP',
        severity: 'HIGH',
        title: 'Auto-renewal / evergreen clause detected',
        detail: 'Contract mentions auto-renewal without an explicit flexible opt-out clause.',
        redlineAction: 'Request removal of auto-renewal or add 15-day written opt-out.',
      });
    }
  }

  if (/unlimited liability|uncapped liability|no liability cap/i.test(lower)) {
    findings.push({
      code: 'UNCAPPED_LIABILITY',
      severity: 'HIGH',
      title: 'Uncapped liability risk',
      detail: 'Text references unlimited or uncapped liability exposure.',
      redlineAction: 'Cap mutual liability at 12 months of fees paid.',
    });
  }

  if (config.requireSoc2 && !/\b(soc\s*2|iso\s*27001|security report)\b/i.test(lower)) {
    findings.push({
      code: 'MISSING_SOC2',
      severity: 'MEDIUM',
      title: 'Missing SOC 2 / ISO 27001 attestation',
      detail: 'No security compliance certification referenced in the request.',
      redlineAction: 'Request current SOC 2 Type II or ISO 27001 certificate.',
    });
  }

  if (config.requireDpa && !/\b(dpa|data processing|gdpr|privacy addendum)\b/i.test(lower)) {
    findings.push({
      code: 'MISSING_DPA',
      severity: 'MEDIUM',
      title: 'Missing DPA / GDPR addendum',
      detail: 'No Data Processing Agreement (DPA) or privacy terms attached.',
      redlineAction: 'Attach standard company DPA before signature.',
    });
  }

  let penalty = 0;
  for (const f of findings) {
    penalty += f.severity === 'HIGH' ? 30 : f.severity === 'MEDIUM' ? 15 : 5;
  }
  const readinessScore = Math.max(5, 100 - penalty);

  return {
    vendorName,
    detectedSpendUsd,
    findings,
    requiredApprovers: [...new Set(requiredApprovers)],
    readinessScore,
  };
}
