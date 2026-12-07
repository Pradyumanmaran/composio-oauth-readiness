import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronDown, Clock3, Copy, ExternalLink, FileSearch2, LoaderCircle, Search, ShieldCheck, Sparkles, Workflow, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getGuide, getGuides, researchApp, searchDirectory } from "@/lib/api";
import type { DirectoryEntry, Guide, Source, Step } from "@/lib/types";

const appMeta: Record<string, { mark: string; color: string }> = {
  "google-drive": { mark: "G", color: "google" }, slack: { mark: "#", color: "slack" }, atlassian: { mark: "◈", color: "atlassian" },
};
const quickAppSuggestions = [
  { name: "Firebase", website: "https://firebase.google.com" },
  { name: "Linear", website: "https://linear.app" },
  { name: "Notion", website: "https://www.notion.so" },
  { name: "Airtable", website: "https://airtable.com" },
  { name: "Slack", website: "https://slack.com" },
  { name: "Google Drive", website: "https://drive.google.com" },
  { name: "Atlassian", website: "https://developer.atlassian.com" },
];
const appName = (g: Guide) => g.name || g.appName || "OAuth guide";
function sourceList(g: Guide): Source[] {
  return g.sources.map((s, i) => Array.isArray(s) ? ({ id: `source-${i + 1}`, title: s[0], url: s[1], publisher: new URL(s[1]).hostname, evidence: s[2] }) : s);
}
function stepsList(g: Guide): Step[] { return g.steps.map((s) => Array.isArray(s) ? ({ title: s[0], detail: s[1], time: s[2], owner: "shared", doneWhen: s[4], sourceIds: (Array.isArray(s[5]) ? s[5] : []) as string[] }) : s); }
function blockersList(g: Guide): { symptom: string; nextAction: string }[] {
  return g.blockers.map((b) => typeof b === "string" ? ({ symptom: b.split("?")[0] + "?", nextAction: b.includes("?") ? b.slice(b.indexOf("?") + 1).trim() : "Check the provider documentation for this case." }) : b);
}
function hostOf(url: string) { try { return new URL(url).hostname; } catch { return url; } }
function guideDescription(g: Guide) { return g.description || g.summary || "A first-pass guide based on the sources listed below."; }
function encodeGuide(guide: Guide) { return btoa(unescape(encodeURIComponent(JSON.stringify(guide)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function decodeGuide(value: string): Guide | null {
  try { const normalized = value.replace(/-/g, "+").replace(/_/g, "/"); return JSON.parse(decodeURIComponent(escape(atob(normalized + "=".repeat((4 - normalized.length % 4) % 4))))); }
  catch { return null; }
}
function shareUrl(guide: Guide) { const u = new URL(location.href); u.hash = guide.research ? `generated/${encodeGuide(guide)}` : `guide/${guide.id}`; return u.href; }

export default function App() {
  const [guides, setGuides] = useState<Guide[]>([]);
  const [query, setQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [librarySearching, setLibrarySearching] = useState(false);
  const [guide, setGuide] = useState<Guide | null>(null);
  const [view, setView] = useState<"library" | "research">("library");
  const [researchInput, setResearchInput] = useState("");
  const [purpose, setPurpose] = useState("");
  const [audience, setAudience] = useState("unsure");
  const [searching, setSearching] = useState(false);
  const [researchError, setResearchError] = useState("");
  const [researchStartedAt, setResearchStartedAt] = useState<number | null>(null);
  const [effortOnly, setEffortOnly] = useState(false);

  const load = useCallback(async () => {
    try { setGuides(await getGuides()); } catch { setGuides([]); }
  }, []);
  const openHash = useCallback(async () => {
    const match = location.hash.slice(1).match(/^(guide|generated)\/(.+)$/);
    if (!match) { setGuide(null); if (location.hash === "#generate") setView("research"); else setView("library"); return; }
    try {
      const result = match[1] === "generated" ? decodeGuide(match[2]) : await getGuide(match[2]);
      if (!result) throw new Error("This guide link is incomplete or invalid. Ask its owner to copy a fresh link.");
      setGuide(result); setView("library");
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not open this guide"); setGuide(null); setView("library"); }
  }, []);

  useEffect(() => { void load(); void openHash(); window.addEventListener("hashchange", openHash); return () => window.removeEventListener("hashchange", openHash); }, [load, openHash]);
  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLibrarySearching(true);
      void getGuides(query).then((result) => { if (active) setGuides(result); }).catch(() => { /* Keep the current catalog visible when the API is unavailable. */ }).finally(() => { if (active) setLibrarySearching(false); });
    }, 160);
    return () => { active = false; clearTimeout(timer); };
  }, [query]);

  const visibleGuides = useMemo(() => effortOnly ? guides.filter((g) => (g.tone || g.difficulty) === "low") : guides, [guides, effortOnly]);
  const beginResearch = (value = "") => { setGuide(null); setResearchInput(value); setResearchError(""); setView("research"); location.hash = "generate"; setTimeout(() => document.querySelector<HTMLInputElement>("#research-app")?.focus(), 0); };
  const startResearch = async (value = researchInput) => {
    const app = value.trim();
    if (!app) { setResearchError("Enter an app name or official developer website."); return; }
    setResearchInput(app); setResearchError(""); setResearchStartedAt(Date.now()); setSearching(true);
    try {
      const result = await researchApp(app, purpose, audience);
      setGuide(result); setView("library"); location.hash = `generated/${encodeGuide(result)}`;
    } catch (e) { setResearchError(e instanceof Error ? e.message : "Research could not be completed. Try again."); }
    finally { setSearching(false); }
  };
  const goLibrary = () => { setGuide(null); setView("library"); location.hash = "library"; window.scrollTo({ top: 0, behavior: "smooth" }); };
  const openPreparedGuide = (g: Guide) => { setGuide(g); setView("library"); setSearchFocused(false); location.hash = `guide/${g.id}`; window.scrollTo({ top: 0, behavior: "smooth" }); };
  const copyGuide = async (g: Guide) => { try { await navigator.clipboard.writeText(shareUrl(g)); toast.success("Share link copied"); } catch { toast.message(shareUrl(g)); } };

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#library"><span className="brandmark"><Workflow size={17} /></span><span>composio<span className="brand-light">/readiness</span></span></a>
      <nav><button onClick={goLibrary}>Guides</button><a href="#how-it-works" onClick={() => { setGuide(null); setView("library"); }}>How it works</a></nav>
      <Button variant="outline" size="sm" onClick={() => beginResearch()}>Explore an app <ArrowUpRight size={15} /></Button>
    </header>

    {guide ? <GuideDetail guide={guide} onBack={goLibrary} onShare={() => void copyGuide(guide)} /> : view === "research" ? <ResearchView input={researchInput} setInput={setResearchInput} guides={guides} onOpenGuide={openPreparedGuide} purpose={purpose} setPurpose={setPurpose} audience={audience} setAudience={setAudience} searching={searching} startedAt={researchStartedAt} error={researchError} onSubmit={(value) => void startResearch(value)} onBack={goLibrary} /> : <>
      <main>
        <section className="hero" id="library">
          <div className="hero-copy"><div className="eyebrow"><span className="pulse" /> OAUTH SETUP, MADE CLEAR</div>
            <h1>Know what it takes<br />before you <em>connect.</em></h1>
            <p>Practical, evidence-backed guides to getting an app OAuth-ready. See the work, the wait, and where a human needs to step in.</p>
            <div className="hero-actions"><Button size="lg" onClick={() => document.querySelector("#guides")?.scrollIntoView({ behavior: "smooth" })}>Find your app <ArrowDown size={16} /></Button><span className="micro-note">Start with the fastest path: check managed OAuth first.</span></div>
          </div>
          <div className="hero-visual" aria-label="Your integration connects apps through OAuth"><div className="orbit orbit-a"/><div className="orbit orbit-b"/><div className="hero-center"><Workflow size={28}/><span>YOUR INTEGRATION</span></div><div className="orbit-node node-google"><b>G</b><small>Google</small></div><div className="orbit-node node-slack"><b>#</b><small>Slack</small></div><div className="orbit-node node-jira"><b>◈</b><small>Atlassian</small></div><div className="orbit-node node-composio"><b>◉</b><small>Composio</small></div><div className="orbit-label label-top">PROVIDER APP</div><div className="orbit-label label-bottom">USER CONSENT</div></div>
        </section>

        <section className="managed-banner"><span className="managed-icon"><Sparkles size={18}/></span><div><strong>Do you need your own OAuth app?</strong><p>Composio may already manage one for your toolkit. Check before you start building.</p></div><a href="https://docs.composio.dev/toolkits/managed-auth" target="_blank" rel="noreferrer">Check managed auth <ArrowUpRight size={14}/></a></section>
        <section className="demo-path" aria-label="Suggested demo path"><div><div className="eyebrow muted">TRY THE EXPERIENCE</div><strong>Start with a checked guide, then draft one for an app we haven’t prepared.</strong><p>Compare the setup steps, time, approval wait, and evidence. Draft generation can take about 30–90 seconds.</p></div><div className="demo-actions"><Button variant="outline" onClick={() => { const sample = guides.find((g) => g.id === "slack") || guides[0]; if (sample) openPreparedGuide(sample); }}>1. Open a prepared guide <ArrowRight size={14}/></Button><Button onClick={() => beginResearch()}>2. Draft for another app <Sparkles size={14}/></Button></div></section>

        <section className="library-section" id="guides">
          <div className="section-heading"><div><div className="eyebrow muted">THE GUIDE LIBRARY <span className="count-pill">{String(guides.length).padStart(2, "0")}</span></div><h2>Pick up where you are.</h2></div><div className="library-meta"><span className="live-dot"/> {guides.length} prepared guides · source checked</div></div>
          <div className="search-row"><div className="search-autocomplete"><label className="searchbox"><Search size={18}/><input aria-label="Search apps" role="combobox" aria-autocomplete="list" aria-expanded={searchFocused && Boolean(query.trim())} aria-controls="app-search-suggestions" value={query} onFocus={() => setSearchFocused(true)} onBlur={() => setTimeout(() => setSearchFocused(false), 140)} onKeyDown={(e) => { if (e.key === "Escape") setSearchFocused(false); if (e.key === "Enter" && query.trim()) { e.preventDefault(); if (visibleGuides.length) openPreparedGuide(visibleGuides[0]); else { setSearchFocused(false); beginResearch(query); } } }} onChange={(e) => setQuery(e.target.value)} placeholder="Search apps or setup tasks…"/><kbd>/</kbd></label>{searchFocused && query.trim() && <div className="search-suggestions" id="app-search-suggestions" role="listbox" aria-label="App suggestions">{librarySearching && <div className="suggestion-status"><LoaderCircle size={14} className="spin"/> Looking through prepared guides…</div>}{visibleGuides.slice(0, 5).map((g) => <button key={g.id} role="option" aria-selected="false" className="suggestion-item" onMouseDown={(e) => e.preventDefault()} onClick={() => openPreparedGuide(g)}><span className="suggestion-mark">{g.mark || appName(g).slice(0, 1)}</span><span><b>{appName(g)}</b><small>{g.category || "Prepared guide"} · {g.active || g.activeEffort || "Effort estimate available"}</small></span><ArrowUpRight size={14}/></button>)}{!librarySearching && !visibleGuides.length && <div className="suggestion-status">No prepared guide matches “{query}”.</div>}<button className="suggestion-research" onMouseDown={(e) => e.preventDefault()} onClick={() => { setSearchFocused(false); beginResearch(query.trim()); }}><Sparkles size={15}/><span>Generate a sourced guide for <b>{query.trim()}</b></span><ArrowRight size={14}/></button></div>}</div><Button variant="outline" className="filter-button" onClick={() => setEffortOnly((v) => !v)}>{effortOnly ? "Lower effort only" : "All setup levels"}<ChevronDown size={15}/></Button></div>
          <div className="guide-grid">
            {visibleGuides.map((g) => <GuideCard key={g.id} guide={g} onClick={() => openPreparedGuide(g)} />)}
            {!visibleGuides.length && <Card className="empty-card"><div className="empty-icon"><FileSearch2 size={20}/></div><h3>{query ? `No prepared guide for “${query}”` : "No guides match this filter"}</h3><p>Generate an unverified first-pass draft, then check it against official documentation.</p>{query && <Button onClick={() => beginResearch(query)}>Generate a draft for {query} <ArrowRight size={15}/></Button>}</Card>}
          </div>
          <div className="not-here"><span className="not-here-mark"><Sparkles size={17}/></span><div><strong>Not seeing your app?</strong><p>Generate a first-pass guide, then verify its advice against official provider documentation.</p></div><Button variant="outline" onClick={() => beginResearch(query)}>Generate a draft <ArrowUpRight size={15}/></Button></div>
        </section>

        <section className="how-section" id="how-it-works"><div className="eyebrow muted">A QUICK MODEL</div><h2>Three parties. One clear path.</h2><div className="how-grid"><article><div className="how-num">01</div><h3>Your integration</h3><p>Decide which user actions you need. Keep requested permissions as narrow as the job allows.</p></article><article><div className="how-num">02</div><h3>Provider’s OAuth app</h3><p>This app defines the consent screen, callback, scopes, and sometimes a review or verification process.</p></article><article><div className="how-num">03</div><h3>Your user connects</h3><p>With Composio, the user authorizes through a Connect Link. Composio handles token storage and refresh.</p></article></div></section>
      </main>
      <Footer />
    </>}
  </div>;
}

function GuideCard({ guide, onClick }: { guide: Guide; onClick: () => void }) {
  const meta = appMeta[guide.id] || { mark: (guide.name || guide.appName || "?").slice(0, 1).toUpperCase(), color: "generated" };
  const level = guide.level || `${(guide.difficulty || "unknown").replace(/^./, (c) => c.toUpperCase())} effort`;
  const active = guide.active || guide.activeEffort || "Planning range unknown";
  return <button className="guide-card" onClick={onClick}><div className="card-top"><span className={`app-mark ${guide.color || meta.color}`}>{guide.mark || meta.mark}</span><span className={`tag ${guide.tone || guide.difficulty || "medium"}`}>{level}</span></div><div className="card-name">{appName(guide)}<ArrowUpRight className="card-arrow" size={17}/></div><div className="category">{guide.category || "Developer tools"}</div><p>{guideDescription(guide)}</p><div className="card-bottom"><span><Clock3 size={14}/> {active} active</span><span>View guide <b>→</b></span></div></button>;
}

function GuideDetail({ guide: g, onBack, onShare }: { guide: Guide; onBack: () => void; onShare: () => void }) {
  const sources = sourceList(g), steps = stepsList(g), blockers = blockersList(g), generated = Boolean(g.research);
  const oauthNotApplicable = g.oauthSupport === "not_applicable";
  const firstBlocker = blockers[0];
  const evidenceLabel = generated ? (g.evidenceStatus === "insufficient" ? "EVIDENCE LIMITED" : g.evidenceStatus === "reviewed_first_pass" ? "HUMAN-REVIEWED FIRST PASS" : "AI FIRST PASS") : "SOURCE CHECKED";
  return <main className="detail-wrap">
    <div className="detail-header"><Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft size={15}/> All guides</Button><div className="detail-actions"><span className={generated ? "saved-label uncertain" : "saved-label"}><Sparkles size={14}/> {generated ? "Generated guide" : "Reviewed guide"}</span><Button variant="outline" size="sm" onClick={onShare}><Copy size={14}/> Copy guide link</Button></div></div>
    <div className="detail-title"><span className={`app-mark large ${appMeta[g.id]?.color || "generated"}`}>{appMeta[g.id]?.mark || appName(g).slice(0, 1)}</span><div><div className="eyebrow muted">{(g.category || "DEVELOPER TOOLS").toUpperCase()} · SETUP GUIDE</div><h2>{appName(g)}</h2></div></div>
    <p className="detail-lede">{guideDescription(g)}</p>
    {g.identityNote && <div className="notice"><FileSearch2 size={16}/><span><b>Check the app identity before following these steps.</b><br/>{g.identityNote} Confirm that the official domain below matches the product you mean.</span></div>}
    <section className={`readiness-panel${oauthNotApplicable ? " api-key-path" : ""}`} aria-label="Readiness and next action">
      <div className="readiness-copy"><span className="readiness-label"><span/> {oauthNotApplicable ? "AUTH PATH CHECK" : "YOUR FIRST MOVE"}</span>
        <h3>{oauthNotApplicable ? "OAuth is not the documented path for this toolkit." : (steps[0]?.title || "Review the setup steps")}</h3>
        <p>{oauthNotApplicable ? (g.managedAuth || "Confirm the listed authentication method and that this toolkit supports your intended actions.") : (steps[0]?.detail || "Start with the first step below to confirm this guide fits your integration.")}</p>
        {firstBlocker && <div className="watch-for"><b>Watch for</b><span>{firstBlocker.symptom}</span></div>}
      </div>
      {steps[0] && <button type="button" className="readiness-action" onClick={() => document.getElementById("guide-step-0")?.scrollIntoView({ behavior: "smooth", block: "start" })}>{oauthNotApplicable ? "Check toolkit fit" : "Start step 1"}<ArrowRight size={15}/></button>}
    </section>
    <div className="metrics"><div><small>PLANNING TIME</small><b>{g.active || g.activeEffort || "Unknown"}</b><span>{g.effortBasis || "Active setup estimate; confirm for your use case."}</span></div><div><small>PROVIDER WAIT</small><b>{g.wait || g.approvalWait || "Not stated"}</b><span>Calendar wait shown separately; no SLA assumed.</span></div><div><small>DIFFICULTY</small><b>{g.effort || (g.difficulty ? g.difficulty[0].toUpperCase() + g.difficulty.slice(1) : "Unknown")}</b><span>May change with audience, scopes, and app fit.</span></div><div><small>WHO DOES WHAT</small><b>Agent: research + draft</b><span>You: provider access, configuration & sign-off</span></div></div>
    <div className="managed-callout"><span><Sparkles size={18}/></span><div><b>{oauthNotApplicable ? "Before you start: confirm toolkit fit" : "Before you start: check managed OAuth"}</b><p>{g.managed || g.managedAuth || "Check Composio's managed auth directory for this exact app and toolkit."}</p><a href={oauthNotApplicable && sources[0]?.url ? sources[0].url : "https://docs.composio.dev/toolkits/managed-auth"} target="_blank" rel="noreferrer">{oauthNotApplicable ? `Open ${sources[0]?.publisher || "official"} toolkit listing` : "Open Composio’s current directory"} <ArrowUpRight size={13}/></a></div></div>
    {g.prerequisites?.length ? <div className="prereq-strip"><b>Before you begin</b><div>{g.prerequisites.map((p) => <span key={p}><Check size={13}/>{p}</span>)}</div></div> : null}
    <div className="guide-body"><div className="steps-column"><div className="body-heading"><div><div className="eyebrow muted">YOUR SETUP PATH</div><h3>Make progress in order.</h3></div><span className="status-pill">{steps.length} steps</span></div>{steps.map((s, i) => <article className="step" id={i === 0 ? "guide-step-0" : undefined} key={`${s.title}-${i}`}><div className="step-number">{String(i + 1).padStart(2, "0")}</div><div className="step-content"><div className="step-title-row"><h4>{s.title}</h4>{s.time && <span>{s.time}</span>}</div><p>{s.detail}</p>{s.doneWhen && <div className="done-when"><Check size={14}/><span><b>Done when</b> {s.doneWhen}</span></div>}<div className="handoff"><Sparkles size={13}/>{s.owner === "agent" ? "Agent can research and prepare this step." : s.owner === "developer" ? "You need to complete this in your provider account." : "Agent can guide you; you own provider access and final decisions."}</div>{s.sourceIds?.length ? <div className="inline-citations">Check this step: {s.sourceIds.map((id) => sources.find((source) => source.id === id)).filter((source): source is Source => Boolean(source)).map((source) => <a key={source.id} href={source.url} target="_blank" rel="noreferrer">{source.title} <ExternalLink size={11}/></a>)}</div> : <p className="inline-citations">No source linked to this step yet; verify it in the official docs below.</p>}</div></article>)}</div>
      <aside className="blockers"><div className="eyebrow muted">WHEN YOU GET STUCK</div><h3>Try this next.</h3>{blockers.length ? blockers.map((b, i) => <details key={`${b.symptom}-${i}`} open={i === 0}><summary>{b.symptom}</summary><p>{b.nextAction}</p></details>) : <p className="quiet">No provider-specific blocker was verified. Check the official docs listed below.</p>}<div className="estimate-note"><b>About these estimates</b><p>Active effort is a planning range, not a provider promise. Calendar wait is shown separately because reviews and admin approvals vary.</p></div></aside></div>
    <div className="evidence"><div><div className="eyebrow muted">EVIDENCE & LIMITS</div><h3>What supports this guide</h3><p>{g.tested || (sources.length ? "AI research first pass. Check each linked official source before building; provider-console setup was not performed." : "No reliable source links were returned, so provider-specific claims are not verified.")}</p>{g.resolvedFrom && <p className="inline-citations">Resolved “{g.submittedInput || g.resolvedFrom.name}” to <a href={g.resolvedFrom.docsUrl} target="_blank" rel="noreferrer">{hostOf(g.resolvedFrom.docsUrl)} <ExternalLink size={11}/></a> from the built-in directory of {g.resolvedFrom.directorySize} apps.{g.resolvedFrom.composioToolkit && <> Composio toolkit: <a href={g.resolvedFrom.composioToolkit} target="_blank" rel="noreferrer">docs.composio.dev <ExternalLink size={11}/></a></>}</p>}<div className="source-list">{sources.map((s) => <a key={s.id} href={s.url} target="_blank" rel="noreferrer"><span><b>{s.title}</b><small>{s.publisher}{s.evidence ? ` · ${s.evidence}` : ""}</small></span><ExternalLink size={14}/></a>)}</div></div><div className="confidence-card"><span className={generated ? "verified-chip uncertain" : "verified-chip"}><span/> {evidenceLabel}</span><p>{generated ? `Researched ${g.createdAt ? new Date(g.createdAt).toLocaleDateString() : "just now"}${g.research?.model ? ` · ${g.research.model}` : ""}. Generated guides are a first pass and may contain gaps.` : g.tested || "Desk review of public provider and Composio documentation."}</p>{g.uncertainties?.length ? <div className="uncertainties"><b>Still unclear</b>{g.uncertainties.map((u) => <p key={u}>• {u}</p>)}</div> : null}<Button variant="outline" className="share-bottom" onClick={onShare}>Share this guide <ArrowUpRight size={14}/></Button></div></div>
    <Footer />
  </main>;
}

function friendlyResearchError(message: string) {
  const normalized = message.toLowerCase();
  if (/429|rate limit|quota|free-model|credits/.test(normalized)) return "The free model service has reached a temporary request limit. Wait a little and retry, or continue with a prepared guide.";
  if (/504|too long|timed out|timeout/.test(normalized)) return "The research took longer than the service allows. Try again, or enter the app’s official developer website to narrow the search.";
  if (/not configured|api key|401|403/.test(normalized)) return "Live research is unavailable because the server could not use its research service. Saved guides are still available.";
  if (/failed to fetch|network|connection refused/.test(normalized)) return "The guide service could not be reached. Check that the app is running, then retry. Prepared guides remain available.";
  return "The guide could not be created this time. Check the app name or official website and retry; prepared guides remain available.";
}

function ResearchView({ input, setInput, guides, onOpenGuide, purpose, setPurpose, audience, setAudience, searching, startedAt, error, onSubmit, onBack }: { input: string; setInput: (v: string) => void; guides: Guide[]; onOpenGuide: (guide: Guide) => void; purpose: string; setPurpose: (v: string) => void; audience: string; setAudience: (v: string) => void; searching: boolean; startedAt: number | null; error: string; onSubmit: (value?: string) => void; onBack: () => void }) {
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [directoryMatches, setDirectoryMatches] = useState<DirectoryEntry[]>([]);
  const matchingGuides = input.trim() ? guides.filter((g) => `${appName(g)} ${g.category || ""} ${guideDescription(g)}`.toLowerCase().includes(input.trim().toLowerCase())).slice(0, 5) : [];
  const isWebsiteInput = /^(https?:\/\/)?(www\.)?[a-z\d-]+(?:\.[a-z\d-]+)+(?:[:/]|$)/i.test(input.trim());
  // Names are looked up in the server's built-in directory of well-known apps (debounced); a match means the guide is researched from that app's official docs.
  useEffect(() => {
    const query = input.trim();
    if (!query || isWebsiteInput) { setDirectoryMatches([]); return; }
    let active = true;
    const timer = window.setTimeout(() => { void searchDirectory(query).then((result) => { if (active) setDirectoryMatches(result.slice(0, 8)); }).catch(() => { if (active) setDirectoryMatches([]); }); }, 250);
    return () => { active = false; window.clearTimeout(timer); };
  }, [input, isWebsiteInput]);
  const normalizedInput = input.trim().toLowerCase();
  const directoryHit = directoryMatches.find((entry) => entry.name.toLowerCase() === normalizedInput || entry.slug === normalizedInput) || (directoryMatches.length === 1 ? directoryMatches[0] : undefined);
  const matchingQuickApps = input.trim() ? quickAppSuggestions.filter((item) => `${item.name} ${item.website}`.toLowerCase().includes(normalizedInput) && !matchingGuides.some((g) => appName(g).toLowerCase() === item.name.toLowerCase()) && !directoryMatches.some((entry) => entry.name.toLowerCase() === item.name.toLowerCase())).slice(0, 4) : [];
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  useEffect(() => {
    if (!searching || !startedAt) { setElapsedSeconds(0); return; }
    const tick = () => setElapsedSeconds(Math.floor((Date.now() - startedAt) / 1000));
    tick(); const timer = window.setInterval(tick, 300);
    return () => window.clearInterval(timer);
  }, [searching, startedAt]);
  const estimatedProgress = Math.min(90, 8 + Math.floor((elapsedSeconds / 90) * 82));
  const typicalSecondsLeft = Math.max(0, 90 - elapsedSeconds);
  return <main className="research-page"><Button variant="ghost" size="sm" onClick={onBack}><ArrowLeft size={15}/> Back to guides</Button><div className="research-layout"><div className="research-intro"><div className="eyebrow muted"><Sparkles size={14}/> GUIDE DRAFTING <span className="beta-pill">PREVIEW</span></div><h1>Make a guide<br/>for any app.</h1><p>Type a well-known app’s name or paste its official developer website. The app reads the official documentation site and uses its pages as evidence.</p><div className="agent-promise"><span><ShieldCheck size={17}/></span><div><b>Sources and unknowns stay visible</b><small>Names in the built-in directory are researched from their official docs; a URL reads that site; an unknown name makes an unverified draft.</small></div></div></div><Card className="research-card">
    <label htmlFor="research-app">APP NAME OR OFFICIAL WEBSITE</label><div className="research-lookup"><div className="research-input"><Search size={17}/><input id="research-app" role="combobox" aria-autocomplete="list" aria-expanded={suggestionsOpen && Boolean(input.trim()) && !searching} aria-controls="research-app-suggestions" value={input} onFocus={() => setSuggestionsOpen(true)} onBlur={() => setTimeout(() => setSuggestionsOpen(false), 140)} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && !searching && onSubmit()} placeholder="e.g. Linear, Notion, or a developer docs URL" disabled={searching}/>{input && !searching && <button aria-label="Clear" onClick={() => setInput("")}><X size={15}/></button>}</div>{suggestionsOpen && input.trim() && !searching && <div className="search-suggestions research-suggestions" id="research-app-suggestions" role="listbox" aria-label="App suggestions">{matchingGuides.map((g) => <button key={g.id} role="option" aria-selected="false" className="suggestion-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { setSuggestionsOpen(false); onOpenGuide(g); }}><span className="suggestion-mark">{g.mark || appName(g).slice(0, 1)}</span><span><b>{appName(g)}</b><small>{g.category || "Prepared guide"} · {g.active || g.activeEffort || "Effort estimate available"}</small></span><ArrowUpRight size={14}/></button>)}{directoryMatches.filter((entry) => !matchingGuides.some((g) => appName(g).toLowerCase() === entry.name.toLowerCase())).map((entry) => <button key={entry.slug} role="option" aria-selected="false" className="suggestion-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { setSuggestionsOpen(false); setInput(entry.name); onSubmit(entry.name); }}><span className="suggestion-mark">{entry.name.slice(0, 1)}</span><span><b>{entry.name}</b><small>Official docs: {hostOf(entry.docsUrl)} · Research from these pages</small></span><ArrowRight size={14}/></button>)}{matchingQuickApps.map((match) => <button key={`${match.name}-${match.website}`} role="option" aria-selected="false" className="suggestion-item" onMouseDown={(e) => e.preventDefault()} onClick={() => { setSuggestionsOpen(false); onSubmit(match.website); }}><span className="suggestion-mark"><Search size={14}/></span><span><b>{match.name}</b><small>{match.website} · Read this site’s docs</small></span><ArrowRight size={14}/></button>)}{!matchingGuides.length && !matchingQuickApps.length && !directoryMatches.length && <div className="suggestion-status">{isWebsiteInput ? "This site will be read and its pages cited." : "Not in the built-in directory of well-known apps. Paste the app’s official developer docs URL for a sourced guide; a name alone makes an unverified draft."}</div>}<button className="suggestion-research" onMouseDown={(e) => e.preventDefault()} onClick={() => { setSuggestionsOpen(false); onSubmit(); }}><Sparkles size={15}/><span>{isWebsiteInput ? "Read this website and generate a sourced guide" : directoryHit ? <>Research <b>{directoryHit.name}</b> from {hostOf(directoryHit.docsUrl)}</> : <>Generate an unverified draft for <b>{input.trim()}</b></>}</span><ArrowRight size={14}/></button></div>}</div>
    <label className="field-label" htmlFor="research-purpose">WHAT WILL YOUR INTEGRATION DO? <span>Optional</span></label><input className="plain-field" id="research-purpose" value={purpose} onChange={(e) => setPurpose(e.target.value)} placeholder="e.g. Read issues and create comments" disabled={searching}/>
    <label className="field-label" htmlFor="research-audience">WHO WILL CONNECT THEIR ACCOUNT?</label><select className="plain-field" id="research-audience" value={audience} onChange={(e) => setAudience(e.target.value)} disabled={searching}><option value="unsure">Not decided yet</option><option value="internal">Only people in my organization</option><option value="public">Customers or public users</option></select>
    <Button className="research-submit" size="lg" onClick={() => onSubmit()} disabled={searching}>{searching ? <><LoaderCircle size={17} className="spin"/> {isWebsiteInput || directoryHit ? "Reading official docs and creating guide…" : "Generating first-pass guide…"}</> : <>{isWebsiteInput ? "Read website and generate guide" : directoryHit ? `Research ${directoryHit.name} from official docs` : "Generate guide"} <ArrowRight size={16}/></>}</Button>{error && <div className="error-box"><b>Guide generation didn’t finish.</b><p>{friendlyResearchError(error)}</p><div><Button variant="outline" size="sm" onClick={() => onSubmit()} disabled={searching}>Retry</Button><Button variant="ghost" size="sm" onClick={onBack}>Use prepared guides</Button></div></div>}{searching ? <div className="research-progress"><div className="progress-label"><b><span>Estimated progress</span><strong>{estimatedProgress}%</strong></b><span>{elapsedSeconds < 90 ? `Usually 30–90 seconds · about ${typicalSecondsLeft}s remaining` : "Taking longer than usual; waiting for the provider"}</span></div><div className="progress-track" role="progressbar" aria-label="Estimated progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={estimatedProgress} aria-valuetext={`Estimated ${estimatedProgress} percent; ${elapsedSeconds} seconds elapsed`}><span style={{ width: `${estimatedProgress}%` }}/></div><div className="progress-title"><LoaderCircle size={15} className="spin"/> {isWebsiteInput ? "Reading pages on your supplied site and drafting from them" : directoryHit ? `Reading ${hostOf(directoryHit.docsUrl)} (from the built-in directory) and drafting from those pages` : "Checking the built-in directory; unknown names become an unverified draft (no live web search in zero-cost mode)"} <span>{elapsedSeconds}s elapsed</span></div><p>This percentage is a time-based estimate, not a report from the provider. It pauses at 90% until the guide is returned.</p></div> : <p className="form-footnote">{isWebsiteInput ? "Fetched page excerpts are sent to OpenRouter to create the guide; this app does not save them. Check the cited pages because the website is not independently verified." : "Names in the built-in directory of well-known apps are researched from their official OAuth docs and cite those pages. Unknown names create an unverified draft because no web-search service is enabled; paste the official developer docs URL instead."}</p>}
    <div className="research-what"><div><span>01</span><p><b>Resolve the right app</b><small>Well-known names map to their official OAuth docs; or paste a developer URL.</small></p></div><div><span>02</span><p><b>Read official sources</b><small>OAuth setup, scope, sharing, and review docs.</small></p></div><div><span>03</span><p><b>Get a shareable guide</b><small>Steps, effort, wait, blockers, and evidence.</small></p></div></div></Card></div></main>;
}
function Footer() { return <footer><a className="brand" href="#library"><span className="brandmark"><Workflow size={16}/></span><span>composio<span className="brand-light">/readiness</span></span></a><span>Guidance you can act on. Evidence you can check.</span><a href="https://docs.composio.dev/docs/authentication/custom-app-vs-managed-app" target="_blank" rel="noreferrer">Managed vs. custom auth <ArrowUpRight size={13}/></a></footer>; }
