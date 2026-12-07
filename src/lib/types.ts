export type Source = { id: string; title: string; url: string; publisher: string; evidence?: string };
export type Step = { title: string; detail: string; time?: string; owner?: "agent" | "developer" | "shared"; sourceIds?: string[]; doneWhen?: string };
export type Blocker = { symptom: string; nextAction: string; sourceIds?: string[] };
export type DirectoryEntry = { name: string; slug: string; docsUrl: string };
export type ResolvedFrom = { name: string; docsUrl: string; composioToolkit: string | null; directorySize: number };
export type Guide = {
  id: string; name?: string; appName?: string; short?: string; mark?: string; color?: string; category?: string; level?: string; tone?: string;
  description?: string; summary?: string; active?: string; activeEffort?: string; wait?: string; approvalWait?: string; effort?: string; difficulty?: string;
  managed?: string; managedAuth?: string; tested?: string; steps: Step[] | string[][]; blockers: (Blocker | string)[]; sources: Source[] | string[][];
  prerequisites?: string[]; uncertainties?: string[]; evidenceStatus?: string; createdAt?: string; canonicalUrl?: string; oauthSupport?: string;
  effortBasis?: string; submittedInput?: string; identityNote?: string; research?: { model: string; promptVersion: string; provider: string };
  resolvedFrom?: ResolvedFrom;
};
