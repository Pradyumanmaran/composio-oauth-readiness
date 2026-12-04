# OAuth Readiness

A focused product prototype for the Composio Associate Product Manager – Integrations take-home. It helps an agent builder decide whether they need their own provider OAuth app, understand the setup path, estimate active effort separately from uncertain review waits, and find the next step when blocked.

## Run locally

No package install or credentials are needed. From this directory, run:

```sh
python3 -m http.server 5173
```

Then open <http://localhost:5173>.

## What’s included

- A searchable guide library for Google Drive, Slack, and Atlassian.
- An early decision gate linking to Composio’s managed OAuth directory.
- Per-guide effort ranges, provider-wait caveats, setup steps, agent/human handoffs, blocker suggestions, and direct evidence links.
- A local first-pass generation demo for unfamiliar app names or URLs. Its result can be shared in the URL. It does not browse the submitted URL or contact the provider; unknown provider policies and waits are explicitly left unverified.
- Responsive layout and source-reviewed facts. No provider account setup or submission was performed.

## Key decisions

1. Check Composio managed OAuth before asking someone to register an app. Managed auth can remove the need for a customer-owned provider app; custom credentials may still be useful for branding, scopes, or quota.
2. Separate estimated active work from calendar wait. Provider verification and workspace approvals vary, so the guide avoids false precision.
3. Put evidence and limits alongside each guide. The published documentation was desk-checked, but no provider-console setup was attempted.
4. Keep agent boundaries clear. The prototype demonstrates unknown-app guide creation and sharing, but real-time external investigation would need a connected browsing/retrieval agent and provenance capture. It does not pretend the local template has verified provider details.

## Sources reviewed

- [Composio managed OAuth apps](https://docs.composio.dev/toolkits/managed-auth)
- [Composio authentication flow and token handling](https://docs.composio.dev/docs/authentication)
- [Composio managed vs. custom auth](https://docs.composio.dev/docs/authentication/custom-app-vs-managed-app)
- [Google OAuth app state overview](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview)
- [Google OAuth verification troubleshooting](https://developers.google.com/people/v1/troubleshoot-authentication-authorization)
- [Slack app distribution](https://api.slack.com/custom-integrations)
- [Slack app permissions](https://api.slack.com/help/articles/115003461503-Understand-app-permissions-)
- [Slack workspace app approval settings](https://api.slack.com/help/articles/360001670528-Security-recommendations-for-approving-apps)
- [Atlassian OAuth 2.0 (3LO)](https://developer.atlassian.com/cloud/jira/service-desk/oauth-2-authorization-code-grants-3lo-for-apps/)
- [Atlassian third-party integration review](https://developer.atlassian.com/platform/marketplace/knowledge-base/listing-a-third-party-integration-on-the-atlassian-marketplace/)

## Limits

This is a static front-end prototype, not a production service or a complete 100-app directory. Guide effort ranges are planning estimates. Provider rules change; confirm current documentation for the exact API, audience, scopes, and distribution model. The generation flow does not make network requests, perform provider setup, handle credentials, or submit approvals. Google Drive is a distinct toolkit, while the cited Google verification guidance is a general Google OAuth platform guide; requirements depend on selected Google APIs/scopes.
