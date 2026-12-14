import { describe, expect, it } from 'vitest';
import {
  DEFAULT_POLICY_CONFIG,
  evaluateVendorPolicy,
  extractSpendUsd,
  extractVendorName,
} from '../src/services/policyEngine';

describe('policyEngine', () => {
  it('extracts USD spend including k/m suffixes', () => {
    expect(extractSpendUsd('Annual license is $18,500 per year')).toBe(18500);
    expect(extractSpendUsd('Quote for $25k')).toBe(25000);
    expect(extractSpendUsd('No price listed')).toBeNull();
  });

  it('extracts vendor name cleanly from procurement summary', () => {
    expect(extractVendorName('Vendor: Acme Analytics annual renewal')).toBe('Acme Analytics');
  });

  it('flags auto-renewal, uncapped liability, missing SOC2/DPA, and routes CFO', () => {
    const res = evaluateVendorPolicy(
      'Vendor: Acme Cloud',
      'Quote is $15,000/yr with auto-renew and unlimited liability.',
      DEFAULT_POLICY_CONFIG,
    );
    expect(res.detectedSpendUsd).toBe(15000);
    expect(res.requiredApprovers).toEqual(['Budget Owner', 'Legal Counsel', 'CFO / Finance Lead']);
    const codes = res.findings.map((f) => f.code);
    expect(codes).toContain('AUTO_RENEWAL_TRAP');
    expect(codes).toContain('UNCAPPED_LIABILITY');
    expect(codes).toContain('MISSING_SOC2');
    expect(codes).toContain('MISSING_DPA');
    expect(res.readinessScore).toBeLessThan(50);
  });

  it('passes clean compliant low-spend vendor request', () => {
    const res = evaluateVendorPolicy(
      'Purchase: Loom Team',
      'Annual cost $1,200. Includes SOC 2 Type II, GDPR DPA, and no auto-renewal.',
      DEFAULT_POLICY_CONFIG,
    );
    expect(res.findings).toEqual([]);
    expect(res.readinessScore).toBe(100);
    expect(res.requiredApprovers).toEqual(['Budget Owner']);
  });
});
