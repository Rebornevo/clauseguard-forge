# Codegeist 2026 — Devpost Submission Guide (`ClauseGuard`)

## 1. Basic Details
- **Project Name:** `ClauseGuard — Vendor Risk & Compliance Gate`
- **Tagline (Elevator Pitch):** `Deterministic contract clause checks, spend-tier routing, duplicate vendor detection, and Rovo/MCP redlining directly inside Jira.`
- **Category:** `Apps for Business Teams`
- **Bonus Tracks:**
  - `Best Rovo Agents` (`rovo:agent` + `action`)
  - `Best Atlassian MCP App` (`rovo:mcp`)
- **Built With:** `atlassian-forge`, `jira`, `confluence`, `rovo`, `mcp`, `typescript`, `react`, `vitest`
- **Repository URL:** `https://github.com/Rebornevo/clauseguard-forge`

## 2. How to Get the Shareable Installation Link (For Judges)
1. Open `https://developer.atlassian.com/console/myapps/`
2. Select **`ClauseGuard Vendor Risk Gate`**
3. Go to **Distribution** -> click **Edit** -> set status to **Sharing** -> copy the **Shareable Installation Link** and paste it into Devpost's "Try it out" / Testing instructions!

## 3. Devpost "About the Project" Copy-Paste

### Inspiration
Finance, legal, and procurement teams manage hundreds of SaaS purchase and contract renewal requests inside Jira. Yet every approval still requires manually reading long descriptions for auto-renewal traps, uncapped liability, missing SOC 2 / GDPR DPA proof, checking whether another team already bought the same vendor, and hunting through Confluence for spend-approval thresholds.

### What it does
**ClauseGuard** runs natively on **Atlassian Forge** (`Runs on Atlassian` eligible, zero external servers) and turns every Jira procurement or legal ticket into an instant, auditable risk gate:
- **Deterministic Clause & Spend Engine:** Extracts annual USD contract spend, routes required approvers (`Budget Owner`, `Legal Counsel >= $5,000`, `CFO / Finance Lead >= $10,000`), and flags `AUTO_RENEWAL_TRAP`, `UNCAPPED_LIABILITY`, `MISSING_SOC2`, and `MISSING_DPA` with an objective `0–100` Readiness Score and `APPROVE` / `ESCALATE` / `HOLD` verdict.
- **Duplicate Vendor Detection:** Queries Jira via JQL to surface existing or prior contracts for the same vendor.
- **Confluence Policy Playbooks:** Searches Confluence via CQL for internal procurement/legal policies.
- **One-Click Redline Checklist:** Posts a structured compliance checklist directly to the Jira ticket.
- **Rovo Agent & Atlassian MCP (`rovo:agent` + `rovo:mcp`):** Lets business teams ask *"Should we approve or escalate this vendor request?"* or *"Draft a redline reply asking the vendor for missing docs"* — and exposes the same deterministic tools to external MCP clients.

### How we built it
- **Platform:** Atlassian Forge (`nodejs22.x`), Forge UI Kit 2 (`@forge/react`), `@forge/api`, `@forge/kvs` (Storage), and `@forge/resolver`.
- **Architecture:** A shared orchestrator (`src/services/orchestrator.ts`) powers the Jira Issue Panel (`jira:issuePanel`), issue-created trigger (`trigger`), Rovo Agent (`rovo:agent` + `action`), and MCP server (`rovo:mcp`).
- **Verification:** Strict TypeScript (`tsc --noEmit`) and Vitest unit tests (`tests/policyEngine.test.ts`).

### Challenges we ran into
- Ensuring `rovo:mcp` and `rovo:agent` manifest constraints pass `forge lint` cleanly (e.g., `tools` mapping and character limits) while keeping all policy checks 100% deterministic so verdicts never hallucinate.

### Accomplishments that we're proud of
- Zero external infrastructure (`Runs on Atlassian` eligible) — everything executes inside Forge with Forge KVS caching.
- Same deterministic engine powers Jira UI, automatic issue triggers, Rovo Agent, and MCP tools.

### What's next for ClauseGuard
- Custom per-project spend & compliance rules UI, PDF attachment parsing via Forge media APIs, and publishing to the Atlassian Marketplace.

## 4. 2-Minute Demo Video Script (Screen Recording)
1. **0:00 – 0:25 (The Problem):** Show Jira ticket `KAN-2` (`Vendor: Acme Cloud Analytics Annual Contract` — `$15,000/yr`, `auto-renew`, `unlimited liability`). Explain how legal/finance usually misses hidden clauses or duplicate purchases.
2. **0:25 – 1:05 (Live ClauseGuard Panel on `KAN-2`):** Open **ClauseGuard Vendor & Risk Gate** on `KAN-2`: highlight **`HOLD`** verdict, `Readiness` score, `Approvers: Budget Owner, Legal Counsel, CFO / Finance Lead`, `AUTO_RENEWAL_TRAP`, `UNCAPPED_LIABILITY`, `MISSING_SOC2`, `MISSING_DPA`, duplicate **`KAN-1`**, and the live **Confluence Policy Playbook**. Click **`Post redline checklist`** and show the comment posted on `KAN-2`!
3. **1:05 – 1:35 (Clean Ticket `KAN-3`):** Open `KAN-3` (`Purchase: Loom Team License` — `$1,200/yr`, SOC 2 + DPA attached, no auto-renewal) -> show **`APPROVE`** and **`Readiness 100/100`**.
4. **1:35 – 2:00 (Rovo Agent + MCP + Closing):** Open **Ask AI / Rovo** -> select **`ClauseGuard Risk Agent`** -> ask *"Check KAN-2 and draft a vendor redline email"* -> show the instant structured response!
