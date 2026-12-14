import Resolver from '@forge/resolver';
import {
  getPolicyConfig,
  postRedlineComment,
  reviewVendorIssue,
  savePolicyConfig,
} from '../services/orchestrator';
import { PolicyConfig } from '../types';

const resolver = new Resolver();

resolver.define('reviewIssue', async (req) => {
  const issueKey = String(req.payload?.issueKey || req.context?.extension?.issue?.key || '');
  const forceRefresh = Boolean(req.payload?.forceRefresh);
  if (!issueKey) throw new Error('Missing issueKey');
  return reviewVendorIssue(issueKey, forceRefresh);
});

resolver.define('getPolicyConfig', async () => getPolicyConfig());

resolver.define('savePolicyConfig', async (req) =>
  savePolicyConfig(req.payload as Partial<PolicyConfig>),
);

resolver.define('postRedline', async (req) => {
  const issueKey = String(req.payload?.issueKey || req.context?.extension?.issue?.key || '');
  const items = Array.isArray(req.payload?.redlineItems) ? req.payload.redlineItems.map(String) : [];
  if (!issueKey) throw new Error('Missing issueKey');
  return postRedlineComment(issueKey, items);
});

export const handler = resolver.getDefinitions();

export async function onIssueCreated(event: { issue?: { key?: string } }): Promise<void> {
  const issueKey = event?.issue?.key;
  if (!issueKey) return;
  await reviewVendorIssue(issueKey, true);
}
