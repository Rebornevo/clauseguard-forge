import api, { route } from '@forge/api';
import { DuplicateVendorMatch, PolicyDocMatch } from '../types';

export async function findDuplicateVendorTickets(
  currentIssueKey: string,
  projectKey: string,
  vendorName: string,
): Promise<DuplicateVendorMatch[]> {
  const safeName = vendorName.replace(/["\\]/g, '').trim();
  if (!safeName) return [];

  const jql = `project = "${projectKey}" AND key != "${currentIssueKey}" AND summary ~ "${safeName}" ORDER BY updated DESC`;
  try {
    const res = await api
      .asApp()
      .requestJira(route`/rest/api/3/search/jql?jql=${jql}&maxResults=4&fields=summary,status`);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      issues?: Array<{ key: string; fields?: { summary?: string; status?: { name?: string } } }>;
    };
    return (data.issues || []).map((i) => ({
      key: i.key,
      summary: i.fields?.summary || '',
      status: i.fields?.status?.name || 'Open',
      url: `/browse/${i.key}`,
    }));
  } catch {
    return [];
  }
}

export async function findProcurementPlaybooks(vendorName: string): Promise<PolicyDocMatch[]> {
  const safeName = vendorName.replace(/["\\]/g, '').trim();
  const cql = safeName
    ? `type = page AND (title ~ "procurement" OR title ~ "vendor" OR title ~ "legal" OR text ~ "${safeName}")`
    : `type = page AND (title ~ "procurement" OR title ~ "vendor" OR title ~ "legal")`;

  try {
    const res = await api
      .asApp()
      .requestConfluence(route`/wiki/rest/api/content/search?cql=${cql}&limit=4`);
    if (!res.ok) return [];
    const data = (await res.json()) as {
      results?: Array<{ id: string; title?: string; excerpt?: string; _links?: { webui?: string } }>;
    };
    return (data.results || []).map((p) => ({
      id: p.id,
      title: p.title || 'Policy Document',
      excerpt: (p.excerpt || '').replace(/<[^>]+>/g, '').slice(0, 160),
      url: p._links?.webui ? `/wiki${p._links.webui}` : '',
    }));
  } catch {
    return [];
  }
}
