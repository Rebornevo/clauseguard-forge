import { reviewVendorIssue } from '../services/orchestrator';

interface ActionPayload {
  issueKey?: string;
}

export async function reviewVendorRequest(payload: ActionPayload) {
  const issueKey = String(payload?.issueKey || '').trim();
  if (!issueKey) return { error: 'issueKey is required' };
  const review = await reviewVendorIssue(issueKey, false);
  return {
    issueKey: review.issueKey,
    vendorName: review.vendorName,
    detectedSpendUsd: review.detectedSpendUsd,
    verdict: review.verdict,
    readinessScore: review.readinessScore,
    requiredApprovers: review.requiredApprovers,
    findings: review.findings,
    duplicateVendors: review.duplicateVendors,
    policyDocs: review.policyDocs,
  };
}

export async function draftVendorRedline(payload: ActionPayload) {
  const issueKey = String(payload?.issueKey || '').trim();
  if (!issueKey) return { error: 'issueKey is required' };
  const review = await reviewVendorIssue(issueKey, false);
  if (review.redlineItems.length === 0) {
    return {
      issueKey,
      draft: `Vendor ${review.vendorName} satisfies all compliance & clause checks.`,
      redlineItems: [],
    };
  }
  const draft = [
    `Hi — before we finalize ${review.vendorName} (${issueKey}), please confirm the following items:`,
    ...review.redlineItems.map((r) => `- ${r}`),
  ].join('\n');
  return { issueKey, draft, redlineItems: review.redlineItems };
}
