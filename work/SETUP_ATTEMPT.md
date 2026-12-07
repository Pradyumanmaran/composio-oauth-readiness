# Real setup attempt: timing sheet

The take-home asks us to "attempt as much of the setup process as practical" and to be clear about what was tested. This sheet records one real provider-console attempt so the guide's effort estimate rests on measured time, not only documentation. Use a throwaway workspace or a personal Google account. No credentials go into this repository.

## Attempt 1: Slack app, unlisted distribution (recommended, ~30 minutes)

Start a stopwatch at step 1. Record the time at each checkpoint and take one screenshot per step (crop out tokens and client secrets).

| # | Step | Where | Done when | Time |
|---|------|-------|-----------|------|
| 1 | Create app "From scratch" | https://api.slack.com/apps → Create New App | App appears in Your Apps | |
| 2 | Add a redirect URL | OAuth & Permissions → Redirect URLs | Saved; URL must be HTTPS | |
| 3 | Add bot scopes for the job (e.g. `chat:write`, `channels:read`) | OAuth & Permissions → Scopes | Scopes listed | |
| 4 | Install to the dev workspace | Install App → Allow | Bot token issued (do not save it anywhere shared) | |
| 5 | Was admin approval required? | Install screen | Note yes/no and whether an approver existed | |
| 6 | Enable public (unlisted) distribution | Manage Distribution → Distribute App | Checklist: remove hard-coded info, redirect URL set, no slash commands using localhost | |
| 7 | Run the OAuth flow from a second workspace via the Add-to-Slack link | Manage Distribution → sharable URL | Second workspace shows the app installed | |
| 8 | Delete the app | Basic Information → Delete App | App gone | |

Record: total active minutes, which step took longest, what the docs did not say, and whether anything blocked you. Compare with the Slack guide's active-effort range and update `data/guides.json` ("tested" field) and `work/EVIDENCE_REVIEW.md` with what you measured.

## Attempt 2: Google OAuth consent screen in Testing (~30–45 minutes)

| # | Step | Where | Done when | Time |
|---|------|-------|-----------|------|
| 1 | Create a project | https://console.cloud.google.com → New project | Project selector shows it | |
| 2 | Enable the Google Drive API | APIs & Services → Library | API shows Enabled | |
| 3 | Configure consent screen, audience External | Google Auth Platform → Branding/Audience | Publishing status: Testing | |
| 4 | Add 1–2 test users | Audience → Test users | Listed | |
| 5 | Create an OAuth client (Web application) with a redirect URI | Clients → Create client | Client ID shown (do not copy the secret anywhere shared) | |
| 6 | Run the consent flow as a test user with a `drive.file` scope | Any OAuth playground or Composio custom-auth config | Consent screen shows the "unverified app" treatment or not; note the exact wording | |
| 7 | Try the flow as a non-test user | Incognito window | Note the "app is being tested" block | |
| 8 | Open Verification Center and read what publishing would require | Google Auth Platform → Verification Center | Note required items (homepage, privacy policy, scope justification, video) | |

Record the same fields as above. The key questions the guide should answer from this attempt: how long until a test user can connect, exactly what blocks a non-test user, and what is actually required before "Publish app".

## What to write back into the guide

- Replace "desk-checked" with "attempted on <date>; active time <N> minutes" in the guide's evidence line.
- Add any blocker you hit to the guide's "When you get stuck" list, with the fix that worked.
- Keep anything you did not reach (for example, submitting for verification) in "Still unclear".
