# ClauseGuard — Vendor Risk, Contract & Compliance Gate for Jira, Rovo & MCP

Built for **Atlassian Codegeist 2026** (**Apps for Business Teams** + *Best Rovo Agents* + *Best Atlassian MCP App*).

## Try It Out (Atlassian Forge Installation)
- [Install ClauseGuard on Jira (Atlassian Forge Shareable Link)](https://developer.atlassian.com/console/install/2498b278-cb25-4e84-9937-394729abd4d7?signature=AYABeFIneG%2B%2BjCtmZOXXvjRNiMMAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBxCX%2BARvEI9pHEclwbUZO6gAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDIjRgsLVxyQ1NAYd4AIBEIA7t1lNejnz11WhunQhPB3Efm7vSQ%2FecfmkiIyG48i6xlx8B76vjDGXdgDBGx%2BBqKKnGo0oCYBSSd64GwQAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgE44aarHlSg%2BjlA6NqBsEvnAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMA7jpeQwOIk4%2F3JEHAgEQgDscSOqfww3VE84dnKBDo5a7bb5M7yYLDaI8ZIy0xA0F7AuCAU7QEN%2FCP6xs%2BOliI%2B09vsnph9PQasab%2FgAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEATcRlVaEjMxhE88CKA%2FzigcAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAxqrdn2qmWrw9RsvTYCARCAO4fa5fYj%2FmKgxQyq6b%2FJyVoe5TPLL1m7kIHZdaHQlS8vGfe0KYTkW%2FVoPYbmg9DmwWaEgY6s1Nosya2dAgAAAAAMAAAQAAAAAAAAAAAAAAAAAKOOajqukKTZwHVYBa%2FhrC%2F%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKpRg96koAD%2B3okB8aWOFz8Cd%2FIaPBBmcry9QscjVqEvC7INmGUVvLgOj9hP%2BoJLQo%2F56qEaqJaxflUCnft1dxbLSk%3D&product=jira)

## What It Does
Helps Finance, Legal, and Procurement teams approve vendor purchases faster inside Jira:
- **Deterministic Clause & Spend Engine (`policyEngine.ts`):** Detects annual USD spend, routes required approvers (`Budget Owner`, `Legal Counsel`, `CFO`), flags auto-renewal traps, uncapped liability, and missing SOC 2 / DPA addendums.
- **Duplicate Vendor Check (`vendorContext.ts`):** Searches Jira for existing/active vendor tickets.
- **Confluence Policy Matching:** Surfaces internal procurement/legal playbooks via CQL.
- **Rovo Agent + MCP (`rovo:agent`, `action`, `rovo:mcp`):** Lets business colleagues ask approval questions or draft vendor redline emails in one click.
