# ClauseGuard — Vendor Risk, Contract & Compliance Gate for Jira, Rovo & MCP

Built for **Atlassian Codegeist 2026** (**Apps for Business Teams** + *Best Rovo Agents* + *Best Atlassian MCP App*).

## What It Does
Helps Finance, Legal, and Procurement teams approve vendor purchases faster inside Jira:
- **Deterministic Clause & Spend Engine (`policyEngine.ts`):** Detects annual USD spend, routes required approvers (`Budget Owner`, `Legal Counsel`, `CFO`), flags auto-renewal traps, uncapped liability, and missing SOC 2 / DPA addendums.
- **Duplicate Vendor Check (`vendorContext.ts`):** Searches Jira for existing/active vendor tickets.
- **Confluence Policy Matching:** Surfaces internal procurement/legal playbooks via CQL.
- **Rovo Agent + MCP (`rovo:agent`, `action`, `rovo:mcp`):** Lets business colleagues ask approval questions or draft vendor redline emails in one click.
