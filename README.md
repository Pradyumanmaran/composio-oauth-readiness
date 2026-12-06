# OAuth Readiness

A focused product slice for the Composio Associate Product Manager – Integrations take-home. Developers can review prepared OAuth setup guides or generate a first-pass draft for an unfamiliar app.

**Live demo:** <https://composio-oauth-readiness.vercel.app/>

## Run locally

Requires Node.js 20.19+ or 22.12+ (Vite 8 requirement).

```sh
npm install
cp .env.example .env
```

Add an OpenRouter API key to `.env` to enable model-generated drafts. The default model is `openrouter/free`. The key stays server-side. `OPENROUTER_ENABLE_WEB_TOOLS` defaults to `false`: OpenRouter web search may have a separate per-search charge, so the safe default avoids that cost. In this mode, unfamiliar-app drafts are explicitly marked unverified and do not claim live web research. Do not enable web tools unless you have confirmed their pricing and chosen to accept it.

```sh
npm run dev
```

Open <http://localhost:5173>. The Vite frontend proxies `/api` requests to the local Node service on port 8787. To build the production frontend bundle, run `npm run build`.

## Demo walkthrough

1. Start from **Find your app** on the home page. It takes you to the guide-library search bar. Search for a prepared app, open its guide, and review the setup path, effort estimate, approval wait, evidence, and remaining questions.
2. For an app that is not in the library, either type its name into that same search bar and choose the generate option, or select **Explore an app** in the top-right navigation. Enter the app name or official developer website and generate a guide draft.
3. In the zero-cost default, the draft does not search the live web and is marked unverified. Check provider-specific claims against the app’s official developer docs before relying on them. Live search/fetch tools are off by default because they may incur separate charges.
4. Use **Copy guide link**. Generated guides are embedded in the URL, so the link opens the same guide without a database or server-side file storage. Avoid sharing sensitive text in guide inputs because the URL contains the generated guide.

The Miro example also records an important fit check: Miro’s REST API does not support comments. Its separate MCP comment tools require an Enterprise plan and OAuth 2.1 through the MCP client; see the [evidence review](work/EVIDENCE_REVIEW.md).

## Deploy on Vercel at no hosting cost

The project is configured for Vercel with a static Vite frontend and one Express-backed function for `/api/*`. Vercel’s Hobby plan includes functions within its free usage limits. No database or custom domain is needed. Use the standard `*.vercel.app` address. Add `OPENROUTER_API_KEY` as a Vercel environment variable; never put the key in frontend code or commit `.env`. The live demo is deployed separately from this source repository.

Vercel usage can be subject to plan limits. OpenRouter’s `openrouter/free` model has quotas and may be unavailable, and its hosted web search has separate per-search pricing. The project defaults to no web tools to avoid accidental search charges. Even a free model/API key is still a credential that must be kept private.

## What it includes

- React 19, Vite 8, Tailwind CSS 4, and locally owned shadcn/ui-style components.
- Prepared Google Drive, Slack, and Atlassian guides with setup estimates, approval caveats, blockers, handoffs, and source links.
- Search that opens prepared guides or starts generation for unfamiliar app names.
- A versioned research prompt that anchors drafts to the agent-builder connection job and marks unknowns.
- A server-side OpenRouter integration with input validation, request timeout, and a basic in-memory request limit.
- URL-carried generated guides for share links without a database. Prepared guides use stable catalog IDs.

## Why this product fits Composio

Composio’s [Quickstart](https://docs.composio.dev/docs/quickstart) shows the developer journey this guide supports: an agent uses Composio tools in a user session, and a user authorizes the account the agent needs. Composio’s [managed OAuth directory](https://docs.composio.dev/toolkits/managed-auth) matters because some toolkits already have a Composio-managed provider app. The product therefore asks developers to check managed auth first and only investigate creating their own OAuth app when their toolkit, branding, scopes, or quota needs call for it.

## Limitations

- Zero-cost mode does not perform live web search. Generated guides are unsourced drafts until official sources are checked; the UI must show that limitation.
- Enabling OpenRouter web search/fetch may incur separate charges. Model free status does not mean every tool is free.
- OpenRouter free-model availability and request quotas can change. No paid use is required by this repository; check account usage before experimenting.
- No OAuth app was registered and no provider approval was submitted.
- The library is a small sample, not the full 100-app directory. Provider rules and effort estimates vary by use case; confirm current official documentation before launch.
- Guide share URLs include the complete generated guide. Long guides create long URLs, and any user-entered integration purpose included in a guide is visible to anyone with that link.

## Reference documents

- [Product plan](work/PRODUCT_PLAN.md)
- [Technical architecture](work/TECHNICAL_ARCHITECTURE.md)
- [Research prompt](server/prompts/oauth-guide.md)
- [Evidence review](work/EVIDENCE_REVIEW.md)

## Sources reviewed

- [Composio managed OAuth apps](https://docs.composio.dev/toolkits/managed-auth)
- [Composio Quickstart](https://docs.composio.dev/docs/quickstart)
- [Composio authentication and custom apps](https://docs.composio.dev/docs/authentication/custom-app-vs-managed-app)
- [Google OAuth app state overview](https://developers.google.com/identity/protocols/oauth2/production-readiness/overview)
- [Slack app distribution](https://docs.slack.dev/app-management/distribution/)
- [Atlassian OAuth 2.0 (3LO)](https://developer.atlassian.com/cloud/jira/service-desk/oauth-2-authorization-code-grants-3lo-for-apps/)
- [OpenRouter free models and request limits](https://openrouter.ai/collections/free-models/)
- [OpenRouter web search tools and pricing](https://openrouter.ai/tool/web-search/)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)
