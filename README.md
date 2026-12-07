# OAuth Readiness

A focused product slice for the Composio Associate Product Manager – Integrations take-home. Developers can review prepared OAuth setup guides or generate a first-pass draft for an unfamiliar app.

**Live demo:** <https://composio-oauth-readiness.vercel.app/>

## Run locally

Requires Node.js 20.19+ or 22.12+ (Vite 8 requirement).

```sh
npm install
cp .env.example .env
```

Add an OpenRouter API key to `.env` to enable model-generated drafts. `OPENROUTER_MODEL` is a comma-separated list tried in order; the default is `nvidia/nemotron-3.5-lightning:free,openrouter/free`, so a rate-limited or unavailable free model falls back to OpenRouter's free router. Requests ask for JSON-object output and disable hidden reasoning (set `OPENROUTER_REASONING=true` to re-enable it); with reasoning on, the same free model took 36–100 seconds per guide instead of 15–25. Output that still fails to parse is retried on the next model. The key stays server-side. `OPENROUTER_ENABLE_WEB_TOOLS` defaults to `false` to avoid separate OpenRouter search charges. When a user submits an official HTTPS website URL, the server fetches that public page (following up to three HTTPS redirects, reading at most 3 MB of HTML) and up to three relevant linked pages on the same domain, preferring links about OAuth, scopes, or app review, then sends their excerpts to the model to draft a guide with citations. The model call is cut off after `RESEARCH_BUDGET_MS` (default 110 seconds, inside the hosted function's 120-second limit), so a slow free model returns a clear retry message instead of a silent failure. The app does not save the fetched page text. A name-only request remains an explicitly unverified draft. The server does not search the wider web in either mode unless the separately priced OpenRouter tools are enabled.

```sh
npm run dev
```

Open <http://localhost:5173>. The Vite frontend proxies `/api` requests to the local Node service on port 8787. To build the production frontend bundle, run `npm run build`.

## Demo walkthrough

1. Start from **Find your app** on the home page. It takes you to the guide-library search bar. Search for a prepared app, open its guide, and review the setup path, effort estimate, approval wait, evidence, and remaining questions.
2. For an app that is not in the library, either type its name into that same search bar and choose the generate option, or select **Explore an app** in the top-right navigation. For a guide grounded in current documentation, paste the app’s official developer or docs URL (for example, `https://developer.example.com`). The app reads that page and up to three relevant links on the same site. If you only enter a name, it creates an unverified draft; use a regular search engine yourself to find the official URL, then paste it here.
3. A URL-based guide cites the pages actually fetched, but the app does not independently confirm that the site is official or search other domains. Review the cited pages and any uncertainty before relying on provider-specific details. Live web-search tools remain off by default because they may incur separate charges.
4. Use **Copy guide link**. Generated guides are embedded in the URL, so the link opens the same guide without a database or server-side file storage. Avoid sharing sensitive text in guide inputs because the URL contains the generated guide.

The Miro example also records an important fit check: Miro’s REST API does not support comments. Its separate MCP comment tools require an Enterprise plan and OAuth 2.1 through the MCP client; see the [evidence review](work/EVIDENCE_REVIEW.md).

## Deploy on Vercel at no hosting cost

The project is configured for Vercel with a static Vite frontend and one Express-backed function for `/api/*`. Vercel’s Hobby plan includes functions within its free usage limits. No database or custom domain is needed. Use the standard `*.vercel.app` address. Add `OPENROUTER_API_KEY` as a Vercel environment variable; never put the key in frontend code or commit `.env`. The live demo is deployed separately from this source repository.

Vercel usage can be subject to plan limits. OpenRouter’s `openrouter/free` model has quotas and may be unavailable, and its hosted web search has separate per-search pricing. The project defaults to no web tools to avoid accidental search charges. Even a free model/API key is still a credential that must be kept private.

## What it includes

- React 19, Vite 8, Tailwind CSS 4, and locally owned shadcn/ui-style components.
- Prepared guides for Google Drive, Slack, Atlassian, Linear, Notion, and Zoom with setup estimates, approval caveats, blockers, handoffs, and source links. The last three began as agent drafts and were desk-checked into the library (see below).
- Search that opens prepared guides or starts generation for unfamiliar app names and supplied developer URLs.
- Direct, bounded fetch of a submitted public HTTPS site and up to three same-domain documentation links; page excerpts are sent to OpenRouter for drafting but not saved by the app.
- A versioned research prompt that anchors drafts to the agent-builder connection job and marks unknowns.
- A server-side OpenRouter integration with input validation, request timeout, and a basic in-memory request limit.
- URL-carried generated guides for share links without a database. Prepared guides use stable catalog IDs.

## Names resolve through a built-in directory

Typing an app name no longer has to produce an unsourced draft. The server ships a built-in directory (`data/app-directory.json`) of 109 well-known apps that offer OAuth to third-party apps (Google Workspace, Slack, Notion, Linear, Atlassian, GitHub, HubSpot, Zoom, Microsoft 365, Stripe Connect, Shopify and others), each mapped to its official OAuth or authentication documentation page (every URL was checked to return a public HTML page) and, where one exists, its Composio toolkit page. A name that matches an entry (by name, slug or alias; exact first, then unambiguous prefix or contains) is researched exactly like a pasted URL: the server fetches that page plus up to three same-site links, the guide cites them, and the guide records the resolution ("Resolved 'Linear' to linear.app from the built-in directory of 109 apps"). The directory is a curated static list, not a web search: unknown or ambiguous names (for example "google") still fall back to an explicitly unverified draft, and some major providers are absent because their documentation sites cannot be read without a browser (Salesforce, QuickBooks, Airtable, Xero) or serve non-HTML content to non-browser clients (Meta's Facebook, Instagram and Threads docs). Entries can go stale when providers move pages, so cited URLs should still be checked before relying on them.

## From agent draft to library

Prepared guides and generated guides are two ends of one loop. When a developer asks for an app we have not prepared, the research flow reads the official developer site and drafts a guide marked as an AI first pass with sources and open questions. We then desk-check that draft against the cited pages and the surrounding ones the bounded fetch could not reach (distribution, review, admin-approval rules, and Composio's managed-auth listing), correct or remove anything the docs do not support, add provider-stated review timing only where a page states it, and promote the result into the prepared library with a note that it was agent-generated and human-corrected. Linear, Notion, and Zoom entered the library this way; the [evidence review](work/EVIDENCE_REVIEW.md) records what the agent got right, what we changed, and what is still unverified for each, and those findings fed the v4 prompt so later drafts never leave effort, per-step time, or completion checks blank.

## Why this product fits Composio

Composio’s [Quickstart](https://docs.composio.dev/docs/quickstart) shows the developer journey this guide supports: an agent uses Composio tools in a user session, and a user authorizes the account the agent needs. Composio’s [managed OAuth directory](https://docs.composio.dev/toolkits/managed-auth) matters because some toolkits already have a Composio-managed provider app. The product therefore asks developers to check managed auth first and only investigate creating their own OAuth app when their toolkit, branding, scopes, or quota needs call for it.

## Limitations

- Name-only generation does not perform live web search; names outside the built-in 109-app directory remain an unverified draft. URL-based generation reads only the submitted site and a few relevant same-domain links; it cannot resolve an app name or discover sources across the wider web on its own.
- Enabling OpenRouter web search/fetch may incur separate charges. Model free status does not mean every tool is free.
- OpenRouter free-model availability and request quotas can change. No paid use is required by this repository; check account usage before experimenting.
- No OAuth app was registered and no provider approval was submitted.
- The library is six verified guides, not the full 100-app directory. Provider rules and effort estimates vary by use case; confirm current official documentation before launch.
- Guide share URLs include the complete generated guide. Long guides create long URLs, and any user-entered integration purpose included in a guide is visible to anyone with that link.

## Reference documents

- [Product plan](work/PRODUCT_PLAN.md)
- [Technical architecture](work/TECHNICAL_ARCHITECTURE.md)
- [Research prompt](server/prompts/oauth-guide.md)
- [Evidence review](work/EVIDENCE_REVIEW.md)
- [Real setup attempt: timing sheet](work/SETUP_ATTEMPT.md), the console walk-through used to replace desk estimates with measured time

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
