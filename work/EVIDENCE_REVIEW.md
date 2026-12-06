# Evidence review: prepared OAuth guides

This review records a small desk-check sample for the take-home. We compared guide claims with current official documentation and updated the guide where the source or wording needed it. We did not register provider apps, authorize real users, or submit apps for approval.

| App | Claim checked | Official source | What we learned and changed | What remains unverified |
| --- | --- | --- | --- | --- |
| Google Drive | Testing and public verification depend on audience and scopes. | [Google OAuth app state overview](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview) | Confirmed that External apps in Testing are limited to explicitly listed test users (up to 100), while Internal apps are limited to the Workspace organization. Kept the guide’s audience-specific decision and test-user step. | We did not configure a Google Cloud project or inspect a specific app’s scopes, so we cannot say which verification steps or review duration a real integration will face. |
| Slack | OAuth installation, pilot distribution, and Marketplace review are different decisions. | [Slack app lifecycle and distribution](https://docs.slack.dev/app-management/distribution/) | The guide linked to an old `api.slack.com` page that now redirects to legacy documentation. Replaced it with Slack’s current distribution guide. Clarified that unlisted OAuth distribution can support a pilot, while Slack says apps intended for commercial distribution should be submitted and approved for Marketplace listing. | We did not create a Slack app, check Marketplace eligibility for a particular product, or measure review time. A customer workspace admin may also require installation approval. |
| Atlassian | Whether a developer should create an OAuth app for a user integration. | [Atlassian OAuth 2.0 (3LO) guide](https://developer.atlassian.com/cloud/jira/service-desk/oauth-2-authorization-code-grants-3lo-for-apps/) | The current guidance recommends one distributable 3LO integration app and says not to ask customers to create individual 3LO apps or provide API tokens. Updated the first setup step to make that ownership model explicit. | We did not create an app in Developer Console. Sharing and review steps depend on the app’s audience and account configuration; the cited guidance does not promise a review duration. |

## Composio decision checked

Composio’s [managed OAuth directory](https://docs.composio.dev/toolkits/managed-auth) says Composio provides the OAuth app for supported toolkit methods, so a developer does not need to register one or supply client credentials in those cases. Users still authorize their own accounts through a Connect Link. A custom OAuth app may be needed for unsupported toolkits or chosen for custom branding, scopes, or quota. This is why every guide starts by checking managed auth for the exact toolkit and auth method.

## Limits of this review

- This is a documentation desk check, not a completed provider-console setup or approval test.
- Active-time figures are planning estimates, not provider-published guarantees.
- Approval eligibility and timing can depend on scopes, audience, workspace policies, and the exact app configuration. Where the provider does not specify timing, the guide says so instead of inventing one.
- Generated unfamiliar-app guides remain first-pass research and need the same human source review before implementation.

## Live unfamiliar-app sample: Miro

We ran the live research flow once for Miro (`https://developers.miro.com`) using OpenRouter's free model route. The first-pass guide returned five sources and three uncertainty notes. We then checked its OAuth flow, scopes, app-publishing guidance, Composio toolkit listing, and REST API capability table against official documentation.

- **What the agent got right:** Miro has an OAuth 2.0 authorization-code flow; Composio lists a managed OAuth option; Marketplace review is a separate path with adoption prerequisites and a stated 8–12 week review window.
- **What we corrected:** The generated guide inferred that `boards:write` meant comments could be created as board items. Miro's REST API table marks comment operations unsupported. The saved guide now says not to promise OAuth/REST comment support. Miro documents comment actions through its MCP Server, but says that route requires an Enterprise plan and OAuth 2.1 handled by the MCP client; the guide now calls out that requirement.
- **What remains uncertain:** We did not verify whether Composio's current Miro toolkit exposes the needed comment action, whether the target users have Enterprise access, or test an MCP client setup. We did not create a Miro app or authorize a user. Those remain explicit follow-up checks.
- **Small reliability cleanup:** The generated toolkit count (85) disagreed with the current Composio page (89), illustrating why volatile counts do not belong in the user-facing guide; we removed the count.

Sources: [Miro OAuth](https://developers.miro.com/docs/getting-started-with-oauth), [Miro scopes](https://developers.miro.com/reference/scopes), [Miro REST API operations](https://developers.miro.com/docs/miro-rest-api-introduction), [Miro MCP vs REST](https://developers.miro.com/docs/mcp-server-vs-rest-api), [Miro app publishing](https://developers.miro.com/docs/publish-your-app), [Composio Miro toolkit](https://docs.composio.dev/toolkits/miro.md).
