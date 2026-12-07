# Technical architecture

## Deployment shape

```text
Browser (React/Vite static site)
  ├─ reads the prepared guide catalog from the API
  ├─ requests an unfamiliar-app draft
  └─ shares a generated guide by carrying its JSON in the URL fragment
       ↓ same-origin /api/*
Vercel Function (Express)
  ├─ validates input and limits request frequency per warm instance
  ├─ reads the fixed guide catalog and research prompt
  └─ calls OpenRouter with a server-side environment key
```

The static React app and API deploy together to Vercel. The API is intentionally thin: it protects the provider key, validates generated JSON, and serves the prepared guide data. There is no database, paid storage product, or custom domain.

## No-cost behavior

`OPENROUTER_ENABLE_WEB_TOOLS` defaults to `false`. OpenRouter’s free model router can still be used to draft a guide, but its hosted search service can be charged separately. In the default setting, the server sends no search/fetch tools, strips model-provided source claims, and marks the guide as unverified. Enable those tools only after checking pricing and choosing to accept any charge. That opt-in mode is necessary for genuinely live, source-backed research; the zero-cost mode is an honest unsourced draft and does not fully demonstrate that part of the assignment.

The model key is supplied as `OPENROUTER_API_KEY` in local `.env` or Vercel environment settings. It is never included in the frontend bundle, guide URL, or repository. Free models remain subject to quotas and changing availability.

## Share links without storage

Prepared-guide links use a stable guide ID and the catalog endpoint. Generated-guide links encode the generated guide JSON in the URL fragment. Fragments are opened by the browser and are not sent in HTTP requests. This makes the link portable without a database or persistent server filesystem. The tradeoff is a longer URL, and the full generated guide is visible to anyone who receives that link; the user must not put secrets or private data in the optional purpose field.

Vercel Function filesystems are read-only except for temporary per-instance storage, so the API does not write generated results to disk. The `includeFiles` setting packages the catalog and prompt with the function.

## Current components

- `src/App.tsx`: library, research form, guide detail, progress, and share-link behavior.
- `src/lib/api.ts`: same-origin API calls.
- `server/index.js`: Express routes, validation, model request, and response cleanup.
- `server/prompts/oauth-guide.md`: versioned product and evidence instructions.
- `data/guides.json`: prepared guide catalog.
- `api/[...path].js`: Vercel Function entry point for the Express app.
- `vercel.json`: Vite build output, function file inclusion, and runtime limit.

## Routes

| Route | Purpose |
|---|---|
| `GET /api/apps?q=...` | Search prepared guides. |
| `GET /api/guides/:id` | Return a prepared guide. |
| `GET /api/health` | Report API and key configuration status without returning the key. |
| `POST /api/research` | Generate a cautious first-pass guide; web tools require explicit opt-in. |

## Known limitations

- Request limiting uses in-memory state and is best-effort across serverless instances.
- The zero-cost default has no live web verification. Claims and timing in generated drafts should be checked against current official sources.
- OpenRouter free-model quotas and provider availability can change. Search/fetch may add separate costs.
- URL-carried guides can create long URLs; there is no revocation or central update once a link is shared.
- Submitted-site research follows at most three HTTPS redirects, re-checking each hop against the same public-address rules, and reads at most 3 MB per page. Same-site links are ranked so OAuth, scope, and app-review pages are fetched before general documentation.
- The hosted function is limited to 120 seconds and the model call is aborted at `RESEARCH_BUDGET_MS` (default 110 seconds) to return a retry message. Free-model latency varies widely (observed 6–90 seconds), so excerpts are kept short (6,000 characters for the submitted page, 3,500 for each linked page) and a retry may still be needed.
