# Product plan: OAuth Readiness

## User problem
Before an agent builder commits to an integration, they need to know whether a provider OAuth app is needed, what setup involves, how long human/provider steps may take, and what to do when blocked. With Composio, first check whether managed OAuth already covers the toolkit: managed auth means no customer-owned provider app, though teams may still choose custom credentials for their own branding, scopes, or quota.

## Focused slice
A React single-page, shareable guide library for Google Drive, Slack, and Atlassian. These show distinct setup patterns: Google consent-screen states and verification; Slack app configuration/distribution and scope choices; Atlassian 3LO callback, API permissions, private-by-default sharing, and approval path. Search and select guides, inspect steps, effort, wait-risk, blockers, evidence, and agent/human boundaries. For unfamiliar apps, a Node API uses OpenRouter and a versioned research prompt to create a first-pass guide. Live search/fetch tools are off by default because they may incur separate charges; the default zero-cost configuration marks model-only drafts as unverified. The intake captures intended API use and audience to tailor guidance.

## Product decisions
- Start with the decision gate: check Composio managed OAuth before registering an app.
- Separate active work estimate from calendar wait. Avoid implying provider review SLAs.
- Show source-backed facts and evidence confidence beside the relevant steps.
- Make each step easier to execute by pairing it with an observable completion check and nearby source links.
- Agent can research public docs, draft configuration/checklists, and flag mismatches. A person owns provider account access, legal/brand claims, sensitive credential entry, and review submission.
- Unknown apps produce a useful investigation checklist, not fabricated provider policy.

## Evidence gathered
- Composio managed OAuth and custom app tradeoffs: https://docs.composio.dev/toolkits/managed-auth and https://docs.composio.dev/docs/authentication/custom-app-vs-managed-app
- Google OAuth publishing states and testing restrictions: https://developers.google.com/identity/protocols/oauth2/production-readiness/overview
- Atlassian 3LO setup, callback URI match, API permissions, and state: https://developer.atlassian.com/cloud/jira/service-desk/oauth-2-authorization-code-grants-3lo-for-apps/
- Atlassian sharing and integration review: https://developer.atlassian.com/platform/marketplace/knowledge-base/listing-a-third-party-integration-on-the-atlassian-marketplace/
- Slack scopes and distribution: https://docs.slack.dev/app-management/distribution/ and https://api.slack.com/help/articles/115003461503-Understand-app-permissions-. Slack Marketplace submissions may have separate eligibility/review requirements; do not imply Marketplace review is required for every OAuth install.

## Build status
- React/Vite frontend with Tailwind 4 and local shadcn/ui components.
- Node API serves the prepared guide catalog and calls OpenRouter Responses API. Web search/fetch tools require explicit opt-in.
- The OpenRouter API key stays server-side and is never returned to the browser.
- Versioned research instructions are in `server/prompts/oauth-guide.md`; generated guides include sources, research metadata, completion checks, and uncertainty.
- Generated results are embedded in shareable URL fragments, so no database is needed.
- README documents local setup, either server-side provider key, and limitations.

## Limits
The zero-cost default generates an unsourced draft with an OpenRouter key; live research tools may be enabled only after checking their pricing. Generated guides are first-pass drafts that require source review. No provider setup or approval submission is performed.
