import api, { route } from '@forge/api';
import { kvs } from '@forge/kvs';
import { ApprovalVerdict, PolicyConfig, VendorReviewResult } from '../types';
import { DEFAULT_POLICY_CONFIG, evaluateVendorPolicy } from './policyEngine';
import { findDuplicateVendorTickets, findProcurementPlaybooks } from './vendorContext';

const POLICY_CONFIG_KEY = 'clauseguard:policy-config';
const CACHE_TTL_MS = 10 * 60 * 1000;

export async function getPolicyConfig(): Promise<PolicyConfig> {
  const saved = (await kvs.get(POLICY_CONFIG_KEY)) as Partial<PolicyConfig> | undefined;
  return {
    cfoThresholdUsd: saved?.cfoThresholdUsd ?? DEFAULT_POLICY_CONFIG.cfoThresholdUsd,
    legalThresholdUsd: saved?.legalThresholdUsd ?? DEFAULT_POLICY_CONFIG.legalThresholdUsd,
    requireSoc2: saved?.requireSoc2 ?? DEFAULT_POLICY_CONFIG.requireSoc2,
    requireDpa: saved?.requireDpa ?? DEFAULT_POLICY_CONFIG.requireDpa,
    blockAutoRenewal: saved?.blockAutoRenewal ?? DEFAULT_POLICY_CONFIG.blockAutoRenewal,
  };
}

export async function savePolicyConfig(cfg: Partial<PolicyConfig>): Promise<PolicyConfig> {
  const current = await getPolicyConfig();
  const next: PolicyConfig = {
    cfoThresholdUsd: Number(cfg.cfoThresholdUsd) || current.cfoThresholdUsd,
    legalThresholdUsd: Number(cfg.legalThresholdUsd) || current.legalThresholdUsd,
    requireSoc2: cfg.requireSoc2 ?? current.requireSoc2,
    requireDpa: cfg.requireDpa ?? current.requireDpa,
    blockAutoRenewal: cfg.blockAutoRenewal ?? current.blockAutoRenewal,
  };
  await kvs.set(POLICY_CONFIG_KEY, next);
  return next;
}

export async function reviewVendorIssue(
  issueKey: string,
  forceRefresh = false,
): Promise<VendorReviewResult> {
  const cacheKey = `clauseguard:review:${issueKey}`;
  if (!forceRefresh) {
    const cached = (await kvs.get(cacheKey)) as VendorReviewResult | undefined;
    if (cached && Date.now() - Date.parse(cached.analyzedAt) < CACHE_TTL_MS) {
      return { ...cached, cached: true };
    }
  }

  const [issueRes, policyConfig] = await Promise.all([
    api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,description,project`),
    getPolicyConfig(),
  ]);
  if (!issueRes.ok) {
    throw new Error(`Failed to fetch Jira issue ${issueKey}: ${issueRes.status}`);
  }
  const data = (await issueRes.json()) as {
    key: string;
    fields?: { summary?: string; description?: unknown; project?: { key: string } };
  };

  const summary = data.fields?.summary || '';
  const description =
    typeof data.fields?.description === 'string'
      ? data.fields.description
      : JSON.stringify(data.fields?.description || '');
  const projectKey = data.fields?.project?.key || issueKey.split('-')[0];

  const evaluated = evaluateVendorPolicy(summary, description, policyConfig);
  const [duplicateVendors, policyDocs] = await Promise.all([
    findDuplicateVendorTickets(issueKey, projectKey, evaluated.vendorName),
    findProcurementPlaybooks(evaluated.vendorName),
  ]);

  const hasHigh = evaluated.findings.some((f) => f.severity === 'HIGH');
  let verdict: ApprovalVerdict = 'APPROVE';
  if (hasHigh || evaluated.readinessScore < 55) {
    verdict = 'HOLD';
  } else if (
    evaluated.findings.length > 0 ||
    evaluated.requiredApprovers.length > 1 ||
    duplicateVendors.length > 0
  ) {
    verdict = 'ESCALATE';
  }

  const result: VendorReviewResult = {
    issueKey: data.key || issueKey,
    analyzedAt: new Date().toISOString(),
    vendorName: evaluated.vendorName,
    detectedSpendUsd: evaluated.detectedSpendUsd,
    verdict,
    readinessScore: evaluated.readinessScore,
    requiredApprovers: evaluated.requiredApprovers,
    findings: evaluated.findings,
    duplicateVendors,
    policyDocs,
    redlineItems: evaluated.findings.map((f) => f.redlineAction),
    cached: false,
  };

  await kvs.set(cacheKey, result);
  return result;
}

export async function postRedlineComment(
  issueKey: string,
  redlineItems: string[],
): Promise<{ posted: boolean }> {
  if (redlineItems.length === 0) return { posted: false };
  const bodyText =
    `ClauseGuard Compliance & Redline Checklist:\n\n` +
    redlineItems.map((item) => `• ${item}`).join('\n');

  const res = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        body: {
          type: 'doc',
          version: 1,
          content: [{ type: 'paragraph', content: [{ type: 'text', text: bodyText }] }],
        },
      }),
    });
  return { posted: res.ok };
}
