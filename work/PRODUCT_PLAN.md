# Product plan: OAuth Readiness

## User problem
Before an agent builder commits to an integration, they need to know whether a provider OAuth app is needed, what setup involves, how long human/provider steps may take, and what to do when blocked. With Composio, first check whether managed OAuth already covers the toolkit: managed auth means no customer-owned provider app, though teams may still choose custom credentials for their own branding, scopes, or quota.

## Focused slice
A single-page, shareable guide library for Google Drive, Slack, and Atlassian. These show distinct setup patterns: Google consent-screen states and verification; Slack app configuration/distribution and scope choices; Atlassian 3LO callback, API permissions, private-by-default sharing, and approval path. Search and select guides, inspect steps, effort, wait-risk, blockers, evidence, and agent/human boundaries. A live form creates an unfamiliar-app first-pass guide and share link; it will clearly label generic steps and unknown provider-specific rules.

## Product decisions
- Start with the decision gate: check Composio managed OAuth before registering an app.
- Separate active work estimate from calendar wait. Avoid implying provider review SLAs.
- Show source-backed facts and evidence confidence beside the relevant steps.
- Agent can research public docs, draft configuration/checklists, and flag mismatches. A person owns provider account access, legal/brand claims, sensitive credential entry, and review submission.
- Unknown apps produce a useful investigation checklist, not fabricated provider policy.

## Evidence gathered
- Composio managed OAuth and custom app tradeoffs: https://docs.composio.dev/toolkits/managed-auth and https://docs.composio.dev/docs/authentication/custom-app-vs-managed-app
- Google OAuth publishing states and testing restrictions: https://developers.google.com/identity/protocols/oauth2/production-readiness/overview
- Atlassian 3LO setup, callback URI match, API permissions, and state: https://developer.atlassian.com/cloud/jira/service-desk/oauth-2-authorization-code-grants-3lo-for-apps/
- Atlassian sharing and integration review: https://developer.atlassian.com/platform/marketplace/knowledge-base/listing-a-third-party-integration-on-the-atlassian-marketplace/
- Slack scopes and distribution: https://api.slack.com/custom-integrations and https://api.slack.com/help/articles/115003461503-Understand-app-permissions-. Slack Marketplace submissions may have separate eligibility/review requirements; do not imply Marketplace review is required for every OAuth install.

## Build sequence
1. Implement the polished responsive guide library and guide detail view.
2. Add a guided unknown-app generation flow with visible uncertainty and shareable URL state.
3. Add concise README with run instructions, decisions, limits, and evidence links.
4. Review the generated experience and verify all navigation and copyable links.

## Limits
This first slice uses a local evidence-backed guide set and a client-side generation demo. It does not perform autonomous browsing or provider setup, and it does not claim to replace live provider documentation. Production live research would need an agent service with retrieval, citations, and freshness checks.
